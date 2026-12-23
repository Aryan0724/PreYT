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
import { getPlanEntitlements } from "../lib/server/credits"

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
})
