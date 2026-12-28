import test from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"

import {
  getCachedIdempotentOrder,
  hasProcessedPaymentEvent,
  recordVerifiedPayment,
  saveIdempotentOrder,
  verifyRazorpaySignature,
} from "../lib/server/razorpay"
import {
  CREDIT_COSTS,
  consumeCreditsForRequest,
  getPlanEntitlements,
} from "../lib/server/credits"
import {
  RAZORPAY_CATALOG,
  getRegionalCatalogPricing,
} from "../lib/billing/razorpay-plans"
import { GET as pricingRegionGet } from "../app/api/pricing/region/route"
import { GET as historyGet } from "../app/api/creator/history/route"
import { signJwt } from "../lib/server/token-crypto"
import { recordUserSignup } from "../lib/server/user-store"
import { recordUserAudit } from "../lib/server/audit-store"
import { createApiKey } from "../lib/server/api-v1-auth"

test("verifyRazorpaySignature validates HMAC with constant-time comparison", () => {
  const secret = "rzp_test_secret_value"
  const orderId = "order_123"
  const paymentId = "pay_456"
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex")

  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: validSig, keySecret: secret }),
    true
  )
  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: "tampered_sig", keySecret: secret }),
    false
  )
})

test("idempotent payment replay and order caches prevent double processing", () => {
  const paymentId = `pay_idem_${Date.now()}`
  const orderId = `order_idem_${Date.now()}`
  const eventId = `evt_${Date.now()}`

  assert.equal(hasProcessedPaymentEvent({ paymentId, eventId, status: "paid" }), null)

  recordVerifiedPayment({
    orderId,
    paymentId,
    eventId,
    signatureVerified: true,
    amount: 129900,
    currency: "INR",
    itemId: "pro_monthly",
    email: "buyer@example.com",
    status: "paid",
    verifiedAt: new Date().toISOString(),
  })

  const replay = hasProcessedPaymentEvent({ paymentId, eventId, status: "paid" })
  assert.ok(replay)
  assert.equal(replay.orderId, orderId)

  const idempKey = `idem_key_${Date.now()}`
  saveIdempotentOrder(idempKey, { order_id: orderId, amount: 129900 })
  const cachedOrder = getCachedIdempotentOrder(idempKey)
  assert.deepEqual(cachedOrder, { order_id: orderId, amount: 129900 })
})

test("plan entitlements enforce distinct limits for Free, Pro, and Pro Max", () => {
  const free = getPlanEntitlements("free")
  assert.equal(free.monthlyCredits, 150)
  assert.equal(free.maxCompetitors, 2)

  const pro = getPlanEntitlements("pro")
  assert.equal(pro.monthlyCredits, 2000)
  assert.equal(pro.maxCompetitors, 10)

  const proMax = getPlanEntitlements("pro_max")
  assert.equal(proMax.monthlyCredits, 5000)
  assert.equal(proMax.maxCompetitors, 30)
  assert.equal(proMax.historyDays, null)
  assert.equal(free.historyDays, 7)
  assert.equal(pro.historyDays, 90)
})

test("pricing serves USD only across catalog and region endpoint", async () => {
  const proMonthly = RAZORPAY_CATALOG.pro_monthly
  const price = getRegionalCatalogPricing(proMonthly, "US")

  assert.equal(price.currency, "USD")
  assert.equal(price.amountMinor, 2900)
  assert.equal(price.display, "$29")

  const inRes = await pricingRegionGet(
    new Request("http://localhost:3000/api/pricing/region", {
      headers: { "x-vercel-ip-country": "IN" },
    })
  )
  const inData = await inRes.json()
  assert.equal(inData.region, "US")
  assert.equal(inData.currency, "USD")

  const usRes = await pricingRegionGet(
    new Request("http://localhost:3000/api/pricing/region", {
      headers: { "x-vercel-ip-country": "US" },
    })
  )
  const usData = await usRes.json()
  assert.equal(usData.region, "US")
  assert.equal(usData.currency, "USD")
})

test("credit deductions charge per action cost, block on exhaustion (402), and work via API keys", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const email = `credits-test-${Date.now()}@preyt.test`
  const user = await recordUserSignup({
    id: `usr_cred_${Date.now()}`,
    email,
    full_name: "Credit Tester",
    auth_provider: "otp",
  })
  const jwt = signJwt({ sub: user.id, email }, 3600)

  // Deduct analyze (25 PC) + ideas (15 PC) + rescue (15 PC) = 55 PC from 150 PC Free balance
  const r1 = await consumeCreditsForRequest(
    new Request("http://localhost:3000/api/creator/analyze", {
      headers: { Authorization: `Bearer ${jwt}` },
    }),
    "analyze"
  )
  assert.equal(r1.ok, true)
  if (r1.ok) {
    assert.equal(r1.chargedCredits, CREDIT_COSTS.analyze)
    assert.equal(r1.balance?.total_credits, 150 - 25)
  }

  const { rawKey } = createApiKey(user.id, "Test Key")
  const r2 = await consumeCreditsForRequest(
    new Request("http://localhost:3000/api/v1/ideas", {
      headers: { "x-api-key": rawKey },
    }),
    "ideas"
  )
  assert.equal(r2.ok, true)
  if (r2.ok) {
    assert.equal(r2.chargedCredits, CREDIT_COSTS.ideas)
    assert.equal(r2.balance?.total_credits, 150 - 25 - 15)
  }

  // Deep research costs 75 PC -> remaining 110 - 75 = 35 PC; second 75 PC must fail with 402
  const r3 = await consumeCreditsForRequest(
    new Request("http://localhost:3000/api/v1/outliers/batch", {
      headers: { "x-api-key": rawKey },
    }),
    "deep_research"
  )
  assert.equal(r3.ok, true)
  const r4 = await consumeCreditsForRequest(
    new Request("http://localhost:3000/api/v1/outliers/batch", {
      headers: { "x-api-key": rawKey },
    }),
    "deep_research"
  )
  assert.equal(r4.ok, false)
  if (!r4.ok) {
    assert.equal(r4.status, 402)
    assert.equal(r4.code, "INSUFFICIENT_CREDITS")
  }
})

test("GET /api/creator/history enforces 7-day history limit on Free tier", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  const email = `hist-test-${Date.now()}@preyt.test`
  const user = await recordUserSignup({
    id: `usr_hist_${Date.now()}`,
    email,
    full_name: "History Tester",
    auth_provider: "otp",
  })
  recordUserAudit(user.id, {
    id: `recent_${Date.now()}`,
    title: "Recent Audit",
    score: 82,
    tier: "A",
    timestamp: Date.now(),
    status: "READY",
  })
  recordUserAudit(user.id, {
    id: `old_${Date.now()}`,
    title: "Old Audit",
    score: 65,
    tier: "C",
    timestamp: Date.now() - 20 * 86_400_000,
    status: "NEEDS_IMPROVEMENT",
  })

  const jwt = signJwt({ sub: user.id, email }, 3600)
  const { NextRequest } = await import("next/server")
  const res = await historyGet(
    new NextRequest("http://localhost:3000/api/creator/history?limit=10", {
      headers: { Authorization: `Bearer ${jwt}` },
    })
  )
  assert.equal(res.status, 200)
  const data = await res.json()
  assert.equal(data.history_days, 7)
  assert.equal(data.audits.length, 1)
  assert.equal(data.audits[0].title, "Recent Audit")
})

test("POST /api/create-order rejects unknown itemId and client-supplied amount", async () => {
  process.env.JWT_SECRET_KEY = "unit_test_secret_key_for_preyt_2026"
  process.env.RAZORPAY_KEY_ID = "rzp_test_123"
  process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_123"
  const { NextRequest } = await import("next/server")
  const { POST: createOrderPost } = await import("../app/api/create-order/route")
  const token = signJwt({ sub: "usr_order_tamper", email: "tamper@preyt.test" }, 3600)

  const res = await createOrderPost(
    new NextRequest("http://localhost:3000/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ amount: 100, quantity: 1 }),
    })
  )
  assert.equal(res.status, 400)
})

test("POST /api/verify-payment rejects unsigned lifecycle webhook events with 401", async () => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_123"
  process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_123"
  process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test_secret_123"
  const { NextRequest } = await import("next/server")
  const { POST: verifyPaymentPost } = await import("../app/api/verify-payment/route")

  const res = await verifyPaymentPost(
    new NextRequest("http://localhost:3000/api/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-razorpay-signature": "forged" },
      body: JSON.stringify({
        razorpay_order_id: "order_123",
        razorpay_payment_id: "pay_123",
        razorpay_signature: "sig_123",
        event: "refund.created",
        email: "victim@example.com",
      }),
    })
  )
  assert.equal(res.status, 401)
})
