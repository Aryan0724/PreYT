import test from "node:test"
import assert from "node:assert/strict"
import { NextRequest } from "next/server"

import { GET as healthGet } from "../app/api/health/route"
import { GET as adminUsersGet } from "../app/api/admin/users/route"
import { POST as createOrderPost } from "../app/api/create-order/route"
import { POST as loginPost } from "../app/api/auth/login/route"
import { POST as verifyPaymentPost } from "../app/api/verify-payment/route"
import { GET as googleUrlGet } from "../app/api/auth/google/url/route"
import { POST as adminAuthPost } from "../app/api/admin/auth/route"
import { POST as mcpPost } from "../app/api/mcp/route"
import { POST as v1AnalyzePost } from "../app/api/v1/analyze/route"
import { signJwt } from "../lib/server/token-crypto"
import { resetRateLimit } from "../lib/server/validation"

test("GET /api/health returns 200 ok status", async () => {
  const res = await healthGet()
  assert.equal(res.status, 200)
  const data = await res.json()
  assert.equal(data.status, "ok")
  assert.equal(data.service, "preyt-web")
})

test("GET /api/admin/users rejects unauthenticated callers with 401", async () => {
  const req = new NextRequest("http://localhost:3000/api/admin/users")
  const res = await adminUsersGet(req)
  assert.equal(res.status, 401)
})

test("POST /api/create-order rejects unauthenticated callers with 401", async () => {
  const req = new NextRequest("http://localhost:3000/api/create-order", {
    method: "POST",
    body: JSON.stringify({ itemId: "pro_monthly", quantity: 1 }),
  })
  const res = await createOrderPost(req)
  assert.equal(res.status, 401)
})

test("POST /api/create-order validates JSON and positive bounds when authenticated", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  process.env.RAZORPAY_KEY_ID = "rzp_test_123"
  process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_123"
  const token = signJwt({ sub: "usr_test_buyer", email: "buyer@preyt.test" }, 3600)

  const malformed = new NextRequest("http://localhost:3000/api/create-order", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: "{invalid",
  })
  const malformedRes = await createOrderPost(malformed)
  assert.equal(malformedRes.status, 400)

  const negativeAmount = new NextRequest("http://localhost:3000/api/create-order", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ amount: -50, quantity: 1 }),
  })
  const negativeRes = await createOrderPost(negativeAmount)
  assert.equal(negativeRes.status, 400)
})

test("POST /api/auth/login rejects malformed JSON with 400 and enforces lockout", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const malformed = new NextRequest("http://localhost:3000/api/auth/login", {
    method: "POST",
    body: "{invalid",
  })
  const res400 = await loginPost(malformed)
  assert.equal(res400.status, 400)

  resetRateLimit("login:127.0.0.1:lockout@preyt.test")
  for (let i = 0; i < 5; i++) {
    const r = await loginPost(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "lockout@preyt.test", password: "wrong" }),
      })
    )
    assert.ok(r.status === 200 || r.status === 401)
  }
  const locked = await loginPost(
    new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "lockout@preyt.test", password: "wrong" }),
    })
  )
  assert.equal(locked.status, 429)
  resetRateLimit("login:127.0.0.1:lockout@preyt.test")
})

test("POST /api/verify-payment rejects invalid Razorpay signature with 400", async () => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_123"
  process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_123"
  const req = new NextRequest("http://localhost:3000/api/verify-payment", {
    method: "POST",
    body: JSON.stringify({
      razorpay_order_id: "order_bad",
      razorpay_payment_id: "pay_bad",
      razorpay_signature: "forged_sig",
    }),
  })
  const res = await verifyPaymentPost(req)
  assert.equal(res.status, 400)
})

test("GET /api/auth/google/url rejects unauthenticated youtube scope and strips external redirect", async () => {
  const reqYoutube = new NextRequest("http://localhost:3000/api/auth/google/url?scope=youtube")
  const resYoutube = await googleUrlGet(reqYoutube)
  assert.equal(resYoutube.status, 401)

  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = "535889-testclientid.apps.googleusercontent.com"
  process.env.GOOGLE_CLIENT_SECRET = "GOCSPX-testsecret"
  const reqLogin = new NextRequest(
    "http://localhost:3000/api/auth/google/url?scope=login&redirect=https://evil.com"
  )
  const resLogin = await googleUrlGet(reqLogin)
  assert.equal(resLogin.status, 200)
  const data = await resLogin.json()
  assert.equal(data.configured, true)
  const urlObj = new URL(data.url)
  const stateDecoded = JSON.parse(
    Buffer.from(urlObj.searchParams.get("state") || "", "base64").toString("utf-8")
  )
  assert.equal(stateDecoded.redirect, "/dashboard")
})

test("POST /api/admin/auth rejects unauthenticated callers with 401", async () => {
  process.env.ADMIN_SECRET_KEY = "unit_test_admin_pin_2026"
  const req = new NextRequest("http://localhost:3000/api/admin/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin: "unit_test_admin_pin_2026" }),
  })
  const res = await adminAuthPost(req)
  assert.equal(res.status, 401)
})

test("POST /api/mcp and POST /api/v1/analyze validate bodies with HTTP 400", async () => {
  const mcpReq = new NextRequest("http://localhost:3000/api/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid-json",
  })
  const mcpRes = await mcpPost(mcpReq)
  assert.equal(mcpRes.status, 400)

  const v1Req = new NextRequest("http://localhost:3000/api/v1/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  })
  const v1Res = await v1AnalyzePost(v1Req)
  assert.equal(v1Res.status, 400)
})
