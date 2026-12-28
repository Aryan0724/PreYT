import test from "node:test"
import assert from "node:assert/strict"

import {
  checkRateLimit,
  resetRateLimit,
  safeCookieOptions,
  safeRelativeRedirect,
} from "../lib/server/validation"
import {
  extractAuthenticatedUserId,
  requireAuthSession,
  revokeSessionToken,
  signJwt,
  verifyAnyPreytToken,
  verifyJwt,
} from "../lib/server/token-crypto"
import { requestOtp, verifyOtp } from "../lib/auth/otp"
import { resolveRequestUser } from "../lib/server/credits"

test("safeRelativeRedirect strips external origins and protocol-relative URLs", () => {
  assert.equal(safeRelativeRedirect("https://evil.com/phish"), "/dashboard")
  assert.equal(safeRelativeRedirect("//evil.com/steal"), "/dashboard")
  assert.equal(safeRelativeRedirect("/\\evil.com"), "/dashboard")
  assert.equal(safeRelativeRedirect("javascript:alert(1)"), "/dashboard")
  assert.equal(safeRelativeRedirect("/dashboard/analyze?tab=compare"), "/dashboard/analyze?tab=compare")
})

test("safeCookieOptions always sets httpOnly and sameSite", () => {
  const opts = safeCookieOptions(3600)
  assert.equal(opts.httpOnly, true)
  assert.equal(opts.sameSite, "lax")
  assert.equal(opts.path, "/")
  assert.equal(opts.maxAge, 3600)
})

test("checkRateLimit enforces lockout after threshold", () => {
  const key = `test_lockout_${Date.now()}`
  resetRateLimit(key)
  for (let i = 0; i < 5; i++) {
    const res = checkRateLimit(key, 5, 60_000)
    assert.equal(res.allowed, true)
  }
  const blocked = checkRateLimit(key, 5, 60_000)
  assert.equal(blocked.allowed, false)
  assert.ok(blocked.retryAfterSec > 0)
  resetRateLimit(key)
})

test("JWT verification rejects expired tokens and revoked logged-out tokens", () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"

  const valid = signJwt({ sub: "usr_test_1", email: "test@example.com" }, 3600)
  assert.equal(verifyJwt(valid).valid, true)
  assert.equal(extractAuthenticatedUserId(valid), "usr_test_1")
  assert.equal(verifyAnyPreytToken(valid), true)

  revokeSessionToken(valid)
  assert.equal(verifyJwt(valid).valid, false)
  assert.equal(extractAuthenticatedUserId(valid), null)
  assert.equal(verifyAnyPreytToken(valid), false)

  const expired = signJwt({ sub: "usr_test_2", email: "exp@example.com" }, -60)
  assert.equal(verifyJwt(expired).valid, false)
  assert.equal(extractAuthenticatedUserId(expired), null)
})

test("verifyOtp fails cleanly when no code exists or missing valid OTP", () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const result = verifyOtp("nobody@example.com", "123456")
  assert.equal(result.valid, false)
})

test("resolveRequestUser fails closed on expired or tampered JWT", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const expired = signJwt({ sub: "usr_expired", email: "expired@example.com" }, -60)
  const req = new Request("http://localhost:3000/api/creator/credits", {
    headers: {
      Authorization: `Bearer ${expired}`,
      Cookie: "preyt_user_id=usr_forged",
    },
  })
  const resolved = await resolveRequestUser(req)
  assert.equal(resolved, null)
})

test("OTP tokens are single-use and invalidated immediately after verification", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  delete process.env.RESEND_API_KEY
  delete process.env.SMTP_USER
  const email = `otp-singleuse-${Date.now()}@example.com`
  const reqRes = await requestOtp(email)
  assert.equal(reqRes.success, true)
  assert.ok(reqRes.debugCode && reqRes.debugCode.length === 6)

  const first = verifyOtp(email, reqRes.debugCode!)
  assert.equal(first.valid, true)

  const replay = verifyOtp(email, reqRes.debugCode!)
  assert.equal(replay.valid, false)
})

test("requireAuthSession falls back to preyt_token cookie when Authorization carries cookie_session placeholder", () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const token = signJwt({ sub: "usr_cookie_test", email: "cookie@example.com" }, 3600)
  const req = new Request("http://localhost:3000/api/admin/auth", {
    method: "POST",
    headers: {
      Authorization: "Bearer cookie_session",
      Cookie: `preyt_token=${encodeURIComponent(token)}`,
    },
  })
  const auth = requireAuthSession(req)
  assert.equal(auth.authenticated, true)
  if (auth.authenticated) {
    assert.equal(auth.userId, "usr_cookie_test")
  }
})

test("hashPassword and verifyPasswordHash verify scrypt hashes and reject wrong passwords", async () => {
  const { hashPassword, verifyPasswordHash } = await import("../lib/server/user-store")
  const hash = hashPassword("StrongPass!987")
  assert.ok(hash.startsWith("scrypt:"))
  assert.equal(verifyPasswordHash("StrongPass!987", hash), true)
  assert.equal(verifyPasswordHash("WrongPass!987", hash), false)
  assert.equal(verifyPasswordHash("StrongPass!987", "StrongPass!987"), false)
})

test("POST /api/auth/login rejects unverified fallback login when backend is offline", async () => {
  const { NextRequest } = await import("next/server")
  const { POST: loginPost } = await import("../app/api/auth/login/route")
  const { resetRateLimit } = await import("../lib/server/validation")
  const email = `offline-no-pass-${Date.now()}@example.com`
  resetRateLimit(`login:127.0.0.1:${email}`)
  const res = await loginPost(
    new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "arbitrary-password" }),
    })
  )
  assert.equal(res.status, 401)
  resetRateLimit(`login:127.0.0.1:${email}`)
})

test("POST /api/creator/studio-reach validates JSON body with Zod", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const { NextRequest } = await import("next/server")
  const { POST: studioReachPost } = await import("../app/api/creator/studio-reach/route")
  const { recordUserSignup } = await import("../lib/server/user-store")
  const email = `studio-reach-${Date.now()}@example.com`
  const user = await recordUserSignup({ id: `usr_sr_${Date.now()}`, email, full_name: "SR Tester", auth_provider: "otp" })
  const token = signJwt({ sub: user.id, email }, 3600)

  const emptyRes = await studioReachPost(
    new NextRequest("http://localhost:3000/api/creator/studio-reach", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({}),
    })
  )
  assert.equal(emptyRes.status, 400)

  const badJsonRes = await studioReachPost(
    new NextRequest("http://localhost:3000/api/creator/studio-reach", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: "{bad-json",
    })
  )
  assert.equal(badJsonRes.status, 400)
})
