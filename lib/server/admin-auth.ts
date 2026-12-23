import crypto from "crypto"
import { NextResponse, type NextRequest } from "next/server"
import { verifyJwt } from "@/lib/server/token-crypto"

export const ADMIN_SESSION_COOKIE_NAME = "preyt_admin_session"
export const ADMIN_SESSION_TTL_SECONDS = 86400 // 24 hours

function getAdminSecretKey(): string | null {
  const raw = process.env.ADMIN_SECRET_KEY?.trim()
  return raw ? raw : null
}

function getSessionSigningSecret(): string | null {
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim()
  if (sessionSecret) return sessionSecret
  return getAdminSecretKey()
}

function timingSafeMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest()
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

export function isAdminAuthConfigured(): boolean {
  return getAdminSecretKey() !== null
}

export function verifyAdminPin(pin: string): boolean {
  const expected = getAdminSecretKey()
  if (!expected || !pin) return false
  return timingSafeMatch(pin.trim(), expected)
}

export function signAdminSessionToken(issuedAtMs: number = Date.now()): string | null {
  const secret = getSessionSigningSecret()
  if (!secret) return null
  const ts = String(issuedAtMs)
  const sig = crypto.createHmac("sha256", secret).update(`admin:${ts}`).digest("hex")
  return `${ts}.${sig}`
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const secret = getSessionSigningSecret()
  if (!secret || !token) return false

  const dotIdx = token.indexOf(".")
  if (dotIdx <= 0) return false

  const tsStr = token.slice(0, dotIdx)
  const sig = token.slice(dotIdx + 1)
  const issuedAtMs = Number(tsStr)
  if (!Number.isFinite(issuedAtMs) || !sig) return false

  const ageMs = Date.now() - issuedAtMs
  if (ageMs < 0 || ageMs > ADMIN_SESSION_TTL_SECONDS * 1000) {
    return false
  }

  const expectedSig = crypto.createHmac("sha256", secret).update(`admin:${tsStr}`).digest("hex")
  return timingSafeMatch(sig, expectedSig)
}

export function isAuthorizedAdmin(req: NextRequest): boolean {
  const adminKey = getAdminSecretKey()
  if (!adminKey) return false

  const headerKey = req.headers.get("x-admin-key")?.trim()
  if (headerKey && timingSafeMatch(headerKey, adminKey)) {
    return true
  }

  const authHeader = req.headers.get("authorization")?.trim() || ""
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim()
    if (timingSafeMatch(bearer, adminKey) || verifyAdminSessionToken(bearer)) {
      return true
    }
    const jwt = verifyJwt(bearer)
    if (jwt.valid && jwt.payload?.role === "admin") {
      return true
    }
  }

  const sessionCookie = req.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value
  return verifyAdminSessionToken(sessionCookie)
}

export function requireAdminSession(req: NextRequest):
  | { authorized: true }
  | { authorized: false; response: NextResponse } {
  if (!isAuthorizedAdmin(req)) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Unauthorized: Admin authentication required" },
        { status: 401 }
      ),
    }
  }
  return { authorized: true }
}
