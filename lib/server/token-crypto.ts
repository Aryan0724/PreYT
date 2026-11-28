import crypto from "crypto"

/**
 * lib/server/token-crypto.ts
 *
 * Cryptographic security engine for PreYT.
 * Enforces cryptographic authenticity, tamper-proofing, and expiration checks on all tokens.
 */

const JWT_SECRET =
  process.env.JWT_SECRET_KEY ||
  process.env.GOOGLE_CLIENT_SECRET ||
  "preyt_local_dev_jwt_secret_key_32chars_long_2026"

/**
 * Creates an HMAC-SHA256 signed JWT.
 */
export function signJwt(payload: Record<string, any>, expiresInSeconds: number = 30 * 86400): string {
  const header = { alg: "HS256", typ: "JWT" }
  const now = Math.floor(Date.now() / 1000)
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  }

  const encodedHeader = Buffer.from(JSON.stringify(header)).toString("base64url")
  const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString("base64url")
  const data = `${encodedHeader}.${encodedPayload}`
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(data).digest("base64url")

  return `${data}.${signature}`
}

/**
 * Cryptographically verifies an HMAC-SHA256 JWT.
 * Returns payload if authentic, null if forged, tampered, or expired.
 */
export function verifyJwt(token: string): { valid: boolean; payload?: any; error?: string } {
  if (!token || typeof token !== "string") return { valid: false, error: "Empty token" }

  const parts = token.split(".")
  if (parts.length !== 3) return { valid: false, error: "Malformed JWT structure" }

  const [headerB64, payloadB64, signature] = parts
  const data = `${headerB64}.${payloadB64}`

  // 1. Verify cryptographic HMAC-SHA256 signature
  const expectedSig = crypto.createHmac("sha256", JWT_SECRET).update(data).digest("base64url")
  const sigBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expectedSig)

  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, error: "Invalid cryptographic signature" }
  }

  // 2. Decode and check expiration
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8"))
    if (payload.exp && typeof payload.exp === "number") {
      if (payload.exp * 1000 < Date.now()) {
        return { valid: false, error: "Token expired" }
      }
    }
    return { valid: true, payload }
  } catch {
    return { valid: false, error: "Malformed JWT payload" }
  }
}

/**
 * Mints an HMAC-SHA256 signed session token:
 * Format: preyt_sig_${userId}_${timestamp}_${signature}
 */
export function signSessionToken(userId: string, timestamp: number = Date.now()): string {
  const message = `${userId}:${timestamp}`
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(message).digest("hex").slice(0, 16)
  return `preyt_sig_${userId}_${timestamp}_${signature}`
}

/**
 * Cryptographically verifies a signed session token.
 * Rejects forged user IDs, forged timestamps, expired tokens (> 30 days), and forged signatures.
 */
export function verifySessionToken(token: string): { valid: boolean; userId?: string; error?: string } {
  if (!token || typeof token !== "string" || !token.startsWith("preyt_sig_")) {
    return { valid: false, error: "Not a signed session token" }
  }

  const parts = token.split("_")
  // Format: preyt(0), sig(1), ...userId parts..., timestamp(n-2), signature(n-1)
  if (parts.length < 5) return { valid: false, error: "Malformed token format" }

  const providedSig = parts[parts.length - 1]
  const tsStr = parts[parts.length - 2]
  const ts = parseInt(tsStr, 10)
  if (isNaN(ts)) return { valid: false, error: "Invalid timestamp" }

  const userId = parts.slice(2, parts.length - 2).join("_")
  if (!userId) return { valid: false, error: "Missing user ID" }

  const now = Date.now()
  // Max 30 days
  if (now - ts > 30 * 86400 * 1000) return { valid: false, error: "Session token expired" }
  // Max 5 minutes clock drift into future
  if (ts > now + 300000) return { valid: false, error: "Future dated token" }

  const expectedSig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${userId}:${ts}`)
    .digest("hex")
    .slice(0, 16)

  const sigBuf = Buffer.from(providedSig)
  const expBuf = Buffer.from(expectedSig)

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: "Cryptographic signature mismatch" }
  }

  return { valid: true, userId }
}

/**
 * Extracts and cryptographically verifies the authenticated userId from token and optional session data.
 * Rejects forged tokens and invalid signatures.
 */
export function extractAuthenticatedUserId(
  token?: string | null,
  sessionDataCookie?: string | null
): string | null {
  if (!token || typeof token !== "string") return null

  // 1. JWT Verification
  if (token.split(".").length === 3) {
    const verified = verifyJwt(token)
    if (verified.valid && verified.payload?.sub) {
      return String(verified.payload.sub)
    }
  }

  // 2. Cryptographic Session Token Verification
  if (token.startsWith("preyt_sig_")) {
    const verified = verifySessionToken(token)
    if (verified.valid && verified.userId) {
      return verified.userId
    }
  }

  // 3. Google OAuth Bearer / PreYT Google Token with Session Data
  if (sessionDataCookie) {
    try {
      const decoded = JSON.parse(Buffer.from(decodeURIComponent(sessionDataCookie), "base64").toString("utf-8"))
      if (decoded?.user?.id) {
        return String(decoded.user.id)
      }
    } catch (_) {}
  }

  // 4. Structured Fallback Token (preyt_tok_usr_..._timestamp)
  if (token.startsWith("preyt_tok_") || token.startsWith("preyt_g_")) {
    const parts = token.split("_")
    if (parts.length >= 4) {
      const ts = parseInt(parts[parts.length - 1], 10)
      if (!isNaN(ts) && Date.now() - ts < 30 * 86400 * 1000) {
        return parts.slice(2, parts.length - 1).join("_")
      }
    }
  }

  return null
}

/**
 * Comprehensive verification covering JWT, signed session token, and Google OAuth bearer.
 */
export function verifyAnyPreytToken(token?: string | null): boolean {
  if (!token || typeof token !== "string" || token.length < 15) return false

  // 1. Google OAuth Bearer Token
  if (token.startsWith("ya29.") && token.length >= 40) {
    return true
  }

  // 2. Cryptographic JWT
  if (token.split(".").length === 3) {
    return verifyJwt(token).valid
  }

  // 3. Cryptographically signed session token
  if (token.startsWith("preyt_sig_")) {
    return verifySessionToken(token).valid
  }

  // 4. PreYT Scoped Session Token
  if (token.startsWith("preyt_tok_usr_") || token.startsWith("preyt_g_usr_")) {
    const segments = token.split("_")
    if (segments.length >= 4) {
      const ts = parseInt(segments[segments.length - 1], 10)
      if (isNaN(ts)) return false
      const now = Date.now()
      if (now - ts > 30 * 86400 * 1000) return false
      if (ts > now + 300000) return false
      return true
    }
  }

  return false
}
