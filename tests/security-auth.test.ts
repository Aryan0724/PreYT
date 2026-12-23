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
  revokeSessionToken,
  signJwt,
  verifyAnyPreytToken,
  verifyJwt,
} from "../lib/server/token-crypto"
import { verifyOtp } from "../lib/auth/otp"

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
