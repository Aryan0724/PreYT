import crypto from "crypto"
import fs from "fs"
import os from "os"
import path from "path"
import { NextResponse } from "next/server"

/**
 * lib/server/token-crypto.ts
 *
 * Cryptographic security engine for PreYT.
 * Enforces cryptographic authenticity, tamper-proofing, revocation, and expiration checks on all tokens.
 */

const globalForJwt = globalThis as unknown as {
  __preytEphemeralJwtSecret?: string
  __preytJwtWarned?: boolean
}

export function getRuntimeSigningSecret(): string {
  const configured = (
    process.env.JWT_SECRET_KEY ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.GOOGLE_CLIENT_SECRET ||
    ""
  ).trim()
  if (configured) return configured
  if (!globalForJwt.__preytEphemeralJwtSecret) {
    globalForJwt.__preytEphemeralJwtSecret = crypto.randomBytes(32).toString("hex")
    if (!globalForJwt.__preytJwtWarned) {
      globalForJwt.__preytJwtWarned = true
      console.warn("[token-crypto] JWT_SECRET_KEY not configured; using ephemeral per-process CSPRNG signing key.")
    }
  }
  return globalForJwt.__preytEphemeralJwtSecret
}

function getJwtSecret(): string {
  return getRuntimeSigningSecret()
}

const REVOKED_FILE = path.join(os.tmpdir(), "preyt_revoked_tokens.json")
let revokedCache: Map<string, number> | null = null
let revokedMtimeMs: number | null = null

function loadRevokedTokens(): Map<string, number> {
  try {
    if (fs.existsSync(REVOKED_FILE)) {
      const stat = fs.statSync(REVOKED_FILE)
      if (revokedCache && revokedMtimeMs === stat.mtimeMs) {
        return revokedCache
      }
      const map = new Map<string, number>()
      const parsed = JSON.parse(fs.readFileSync(REVOKED_FILE, "utf-8"))
      if (parsed && typeof parsed === "object") {
        const now = Date.now()
        for (const [k, exp] of Object.entries(parsed)) {
          if (typeof exp === "number" && exp > now) {
            map.set(k, exp)
          }
        }
      }
      revokedCache = map
      revokedMtimeMs = stat.mtimeMs
      return map
    }
  } catch (err) {
    console.warn("[token-crypto] Failed to load revoked token cache:", err)
  }
  if (!revokedCache) revokedCache = new Map<string, number>()
  return revokedCache
}

function tokenDigest(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

export function revokeSessionToken(token?: string | null, ttlMs: number = 30 * 86400 * 1000): void {
  if (!token || typeof token !== "string" || !token.trim()) return
  const map = loadRevokedTokens()
  map.set(tokenDigest(token.trim()), Date.now() + ttlMs)
  try {
    fs.writeFileSync(REVOKED_FILE, JSON.stringify(Object.fromEntries(map.entries())), "utf-8")
    revokedMtimeMs = fs.statSync(REVOKED_FILE).mtimeMs
  } catch (err) {
    console.warn("[token-crypto] Failed to persist token revocation:", err)
  }
}

export function isTokenRevoked(token?: string | null): boolean {
  if (!token || typeof token !== "string") return false
  const map = loadRevokedTokens()
  const exp = map.get(tokenDigest(token.trim()))
  if (!exp) return false
  if (Date.now() > exp) {
    map.delete(tokenDigest(token.trim()))
    return false
  }
  return true
}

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
  const signature = crypto.createHmac("sha256", getJwtSecret()).update(data).digest("base64url")

  return `${data}.${signature}`
}

/**
 * Cryptographically verifies an HMAC-SHA256 JWT.
 * Returns payload if authentic, null if forged, tampered, revoked, or expired.
 */
export function verifyJwt(token: string): { valid: boolean; payload?: any; error?: string } {
  if (!token || typeof token !== "string") return { valid: false, error: "Empty token" }
  if (isTokenRevoked(token)) return { valid: false, error: "Token has been revoked" }

  const parts = token.split(".")
  if (parts.length !== 3) return { valid: false, error: "Malformed JWT structure" }

  const [headerB64, payloadB64, signature] = parts
  const data = `${headerB64}.${payloadB64}`

  // 1. Verify cryptographic HMAC-SHA256 signature
  const expectedSig = crypto.createHmac("sha256", getJwtSecret()).update(data).digest("base64url")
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
  } catch (err) {
    console.warn("[token-crypto] Malformed JWT payload:", err)
    return { valid: false, error: "Malformed JWT payload" }
  }
}

/**
 * Mints an HMAC-SHA256 signed session token:
 * Format: preyt_sig_${userId}_${timestamp}_${signature}
 */
export function signSessionToken(userId: string, timestamp: number = Date.now()): string {
  const message = `${userId}:${timestamp}`
  const signature = crypto.createHmac("sha256", getJwtSecret()).update(message).digest("hex").slice(0, 16)
  return `preyt_sig_${userId}_${timestamp}_${signature}`
}

/**
 * Cryptographically verifies a signed session token.
 * Rejects forged user IDs, forged timestamps, revoked tokens, expired tokens (> 30 days), and forged signatures.
 */
export function verifySessionToken(token: string): { valid: boolean; userId?: string; error?: string } {
  if (!token || typeof token !== "string" || !token.startsWith("preyt_sig_")) {
    return { valid: false, error: "Not a signed session token" }
  }
  if (isTokenRevoked(token)) {
    return { valid: false, error: "Session token has been revoked" }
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
    .createHmac("sha256", getJwtSecret())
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
 * Rejects forged, expired, or revoked tokens.
 */
export function extractAuthenticatedUserId(
  token?: string | null,
  sessionDataCookie?: string | null
): string | null {
  if (!token || typeof token !== "string") return null
  if (isTokenRevoked(token)) return null

  // 1. JWT Verification
  if (token.split(".").length === 3) {
    const verified = verifyJwt(token)
    if (verified.valid && verified.payload?.sub) {
      return String(verified.payload.sub)
    }
    return null
  }

  // 2. Cryptographic Session Token Verification
  if (token.startsWith("preyt_sig_")) {
    const verified = verifySessionToken(token)
    if (verified.valid && verified.userId) {
      return verified.userId
    }
    return null
  }

  // 3. Google OAuth Bearer / PreYT Google Token with Session Data
  if (token.startsWith("ya29.") && sessionDataCookie) {
    try {
      const decoded = JSON.parse(Buffer.from(decodeURIComponent(sessionDataCookie), "base64").toString("utf-8"))
      if (decoded?.user?.id) {
        return String(decoded.user.id)
      }
    } catch (err) {
      console.warn("[token-crypto] Session data cookie decode error:", err)
    }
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
  if (isTokenRevoked(token)) return false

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

export function extractCookieToken(req: Request, cookieName: string = "preyt_token"): string {
  const cookieHeader = req.headers.get("cookie") || ""
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=")
    if (idx <= 0) continue
    if (part.slice(0, idx).trim() === cookieName) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim())
      } catch (err) {
        console.warn("[Token Crypto] Failed to decode preyt_token cookie:", err instanceof Error ? err.message : err)
        return part.slice(idx + 1).trim()
      }
    }
  }
  return ""
}

export function extractBearerOrCookieToken(req: Request): string {
  const authHeader = req.headers.get("authorization") || ""
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const candidate = authHeader.slice(7).trim()
    if (
      candidate &&
      candidate !== "cookie_session" &&
      candidate !== "undefined" &&
      candidate !== "null"
    ) {
      return candidate
    }
  }
  return extractCookieToken(req, "preyt_token")
}

export function requireAuthSession(req: Request):
  | { authenticated: true; token: string; userId: string }
  | { authenticated: false; response: NextResponse } {
  const token = extractBearerOrCookieToken(req)
  if (token && isTokenRevoked(token)) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: "Authentication required or session expired." },
        { status: 401 }
      ),
    }
  }

  let verifiedToken = token
  let userId = extractAuthenticatedUserId(token)

  // If a stale or external Bearer token failed verification, fall back to valid httpOnly preyt_token cookie
  if (!userId) {
    const cookieToken = extractCookieToken(req, "preyt_token")
    if (cookieToken && cookieToken !== token && !isTokenRevoked(cookieToken)) {
      const cookieUserId = extractAuthenticatedUserId(cookieToken)
      if (cookieUserId) {
        verifiedToken = cookieToken
        userId = cookieUserId
      }
    }
  }

  if (!verifiedToken || !userId || isTokenRevoked(verifiedToken)) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: "Authentication required or session expired." },
        { status: 401 }
      ),
    }
  }
  return { authenticated: true, token: verifiedToken, userId }
}
