import test from "node:test"
import assert from "node:assert/strict"
import { NextRequest } from "next/server"

import { GET as healthGet } from "../app/api/health/route"
import { GET as adminUsersGet } from "../app/api/admin/users/route"
import { POST as createOrderPost } from "../app/api/create-order/route"
import { POST as loginPost } from "../app/api/auth/login/route"
import { POST as verifyPaymentPost } from "../app/api/verify-payment/route"
import { GET as googleUrlGet } from "../app/api/auth/google/url/route"
import { GET as adminAuthGet, POST as adminAuthPost } from "../app/api/admin/auth/route"
import { POST as mcpPost } from "../app/api/mcp/route"
import { POST as v1AnalyzePost } from "../app/api/v1/analyze/route"
import { POST as analyzeMetadataPost } from "../app/api/creator/analyze-metadata/route"
import { POST as analyzeVisualPost } from "../app/api/creator/analyze-visual/route"
import { POST as telemetryVisitPost } from "../app/api/telemetry/visit/route"
import { POST as v1IdeasPost } from "../app/api/v1/ideas/route"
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

test("GET /api/auth/google/url rejects unauthenticated bare/youtube requests and strips external redirect", async () => {
  const reqBare = new NextRequest("http://localhost:3000/api/auth/google/url")
  const resBare = await googleUrlGet(reqBare)
  assert.equal(resBare.status, 401)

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

test("GET /api/admin/auth rejects anonymous callers with 401 and allows admin key", async () => {
  process.env.ADMIN_SECRET_KEY = "unit_test_admin_pin_2026"
  const anonReq = new NextRequest("http://localhost:3000/api/admin/auth")
  const anonRes = await adminAuthGet(anonReq)
  assert.equal(anonRes.status, 401)
  const anonBody = await anonRes.json()
  assert.equal(anonBody.authenticated, false)

  const authReq = new NextRequest("http://localhost:3000/api/admin/auth", {
    headers: { "x-admin-key": "unit_test_admin_pin_2026" },
  })
  const authRes = await adminAuthGet(authReq)
  assert.equal(authRes.status, 200)
  const authBody = await authRes.json()
  assert.equal(authBody.authenticated, true)
})

test("POST /api/auth/login handles concurrent requests without HTTP 500 even without JWT_SECRET_KEY", async () => {
  const prevJwt = process.env.JWT_SECRET_KEY
  const prevAdmin = process.env.ADMIN_SESSION_SECRET
  const prevGoogle = process.env.GOOGLE_CLIENT_SECRET
  delete process.env.JWT_SECRET_KEY
  delete process.env.ADMIN_SESSION_SECRET
  delete process.env.GOOGLE_CLIENT_SECRET

  try {
    const email = `concurrent-${Date.now()}@example.com`
    resetRateLimit(`login:127.0.0.1:${email}`)
    const makeReq = () =>
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "TestPassword123!" }),
      })

    const [r1, r2] = await Promise.all([loginPost(makeReq()), loginPost(makeReq())])
    assert.ok(r1.status < 500, `Expected < 500, got ${r1.status}`)
    assert.ok(r2.status < 500, `Expected < 500, got ${r2.status}`)
  } finally {
    if (prevJwt !== undefined) process.env.JWT_SECRET_KEY = prevJwt
    if (prevAdmin !== undefined) process.env.ADMIN_SESSION_SECRET = prevAdmin
    if (prevGoogle !== undefined) process.env.GOOGLE_CLIENT_SECRET = prevGoogle
  }
})

test("POST /api/creator/analyze-metadata and analyze-visual reject empty and malformed JSON with HTTP 400", async () => {
  for (const handler of [analyzeMetadataPost, analyzeVisualPost]) {
    const emptyRes = await handler(
      new Request("http://localhost:3000/api/creator/analyze-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      })
    )
    assert.equal(emptyRes.status, 400)

    const badJsonRes = await handler(
      new Request("http://localhost:3000/api/creator/analyze-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{invalid-json",
      })
    )
    assert.equal(badJsonRes.status, 400)
  }
})

test("POST /api/telemetry/visit and POST /api/v1/ideas reject forged webhook signatures with 401 and allow valid telemetry", async () => {
  const telemetrySigRes = await telemetryVisitPost(
    new NextRequest("http://localhost:3000/api/telemetry/visit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": "forged_sig",
      },
      body: JSON.stringify({ event: "payment.captured", path: "/" }),
    })
  )
  assert.equal(telemetrySigRes.status, 401)

  const ideasSigRes = await v1IdeasPost(
    new Request("http://localhost:3000/api/v1/ideas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "stripe-signature": "t=123,v1=forged",
      },
      body: JSON.stringify({ event: "invoice.paid" }),
    })
  )
  assert.equal(ideasSigRes.status, 401)

  const ideasEmptyRes = await v1IdeasPost(
    new Request("http://localhost:3000/api/v1/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    })
  )
  assert.equal(ideasEmptyRes.status, 400)

  const validTelemetryRes = await telemetryVisitPost(
    new NextRequest("http://localhost:3000/api/telemetry/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitor_id: "vis_test_1", path: "/pricing" }),
    })
  )
  assert.equal(validTelemetryRes.status, 200)
})

test("POST /api/admin/auth accepts valid preyt_token cookie when Bearer header holds a stale token, and rejects forged/revoked tokens", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  process.env.ADMIN_SECRET_KEY = "unit_test_admin_pin_2026"
  const { revokeSessionToken } = await import("../lib/server/token-crypto")
  const validToken = signJwt({ sub: "usr_admin_tester", email: "admin@preyt.test" }, 3600)

  const staleBearerWithValidCookie = new NextRequest("http://localhost:3000/api/admin/auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer stale.external.jwt",
      Cookie: `preyt_token=${validToken}`,
    },
    body: JSON.stringify({ pin: "unit_test_admin_pin_2026" }),
  })
  const okRes = await adminAuthPost(staleBearerWithValidCookie)
  assert.equal(okRes.status, 200)

  const staleBearerWithoutCookie = new NextRequest("http://localhost:3000/api/admin/auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer stale.external.jwt",
    },
    body: JSON.stringify({ pin: "unit_test_admin_pin_2026" }),
  })
  const failRes = await adminAuthPost(staleBearerWithoutCookie)
  assert.equal(failRes.status, 401)

  const revokedToken = signJwt({ sub: "usr_revoked_tester", email: "revoked@preyt.test" }, 3600)
  revokeSessionToken(revokedToken)
  const revokedWithValidCookie = new NextRequest("http://localhost:3000/api/admin/auth", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${revokedToken}`,
      Cookie: `preyt_token=${validToken}`,
    },
    body: JSON.stringify({ pin: "unit_test_admin_pin_2026" }),
  })
  const revokedRes = await adminAuthPost(revokedWithValidCookie)
  assert.equal(revokedRes.status, 401)
})

test("fetchProtectedYouTubeApi bypasses cache when forceRefresh is true", async () => {
  const { fetchProtectedYouTubeApi } = await import("../lib/server/youtube-api-guard")
  const prevFetch = globalThis.fetch
  const prevKey = process.env.YOUTUBE_API_KEY
  process.env.YOUTUBE_API_KEY = "test_youtube_key"
  let calls = 0
  let lastInit: RequestInit | undefined
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    calls++
    lastInit = init
    return new Response(JSON.stringify({ items: [{ id: `vid_${calls}` }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }) as typeof fetch

  try {
    const uniquePlaylist = `UU_test_${Date.now()}`
    const first = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: { playlistId: uniquePlaylist, part: "snippet" },
      ttlSeconds: 300,
    })
    assert.equal(first.fromCache, false)
    assert.equal(calls, 1)

    const secondCached = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: { playlistId: uniquePlaylist, part: "snippet" },
      ttlSeconds: 300,
    })
    assert.equal(secondCached.fromCache, true)
    assert.equal(calls, 1)

    const forced = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: { playlistId: uniquePlaylist, part: "snippet" },
      ttlSeconds: 300,
      forceRefresh: true,
    })
    assert.equal(forced.fromCache, false)
    assert.equal(calls, 2)
    assert.equal(lastInit?.cache, "no-store")
  } finally {
    globalThis.fetch = prevFetch
    if (prevKey !== undefined) process.env.YOUTUBE_API_KEY = prevKey
    else delete process.env.YOUTUBE_API_KEY
  }
})
