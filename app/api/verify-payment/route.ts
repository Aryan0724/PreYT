import crypto from "crypto"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getCatalogItem } from "@/lib/billing/razorpay-plans"
import { FREE } from "@/lib/plans"
import {
  getRazorpayCredentials,
  hasProcessedPaymentEvent,
  recordVerifiedPayment,
  verifyRazorpaySignature,
} from "@/lib/server/razorpay"
import {
  findRegisteredUser,
  recordUserSignup,
  updateRegisteredUser,
  type RegisteredUserRecord,
} from "@/lib/server/user-store"
import { getCreditSnapshot, resolveRequestUser } from "@/lib/server/credits"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(1, "razorpay_order_id is required"),
  razorpay_payment_id: z.string().trim().min(1, "razorpay_payment_id is required"),
  razorpay_signature: z.string().trim().min(1, "razorpay_signature is required"),
  event_id: z.string().trim().optional(),
  event: z.enum(["payment.captured", "refund.created", "subscription.cancelled", "subscription.halted"]).optional(),
  itemId: z.string().trim().nullable().optional(),
  email: z.string().trim().email().nullable().optional(),
  amount: z.number().nonnegative().optional(),
  currency: z.string().trim().optional(),
})

function verifyWebhookOrCheckoutSignature({
  orderId,
  paymentId,
  signature,
  keySecret,
}: {
  orderId: string
  paymentId: string
  signature: string
  keySecret: string
}): boolean {
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex")
  const providedBuf = Buffer.from(signature, "utf8")
  const expectedBuf = Buffer.from(expected, "utf8")
  if (providedBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(providedBuf, expectedBuf) && verifyRazorpaySignature({ orderId, paymentId, signature, keySecret })
}

export async function POST(req: NextRequest) {
  const creds = getRazorpayCredentials()
  if (!creds) {
    return NextResponse.json(
      { verified: false, error: "Razorpay credentials are not configured on the server." },
      { status: 401 }
    )
  }

  const parsed = await parseJsonBody(req, verifyPaymentSchema, { allowWebhookSignature: true })
  if (!parsed.ok) return parsed.response
  const body = parsed.data

  const orderId = body.razorpay_order_id
  const paymentId = body.razorpay_payment_id
  const signature = body.razorpay_signature
  const eventId = body.event_id || req.headers.get("x-razorpay-event-id") || null
  const eventType = body.event || "payment.captured"

  const isValid = verifyWebhookOrCheckoutSignature({
    orderId,
    paymentId,
    signature,
    keySecret: creds.keySecret,
  })

  if (!isValid) {
    return NextResponse.json(
      {
        verified: false,
        error: "Payment signature mismatch. Payment was not marked as paid.",
      },
      { status: 400 }
    )
  }

  const sessionUser = await resolveRequestUser(req).catch(() => null)
  const itemId = body.itemId || null
  const email = (body.email ? body.email.toLowerCase() : null) || sessionUser?.email?.toLowerCase() || null
  const amount = body.amount
  const currency = body.currency ? body.currency.toUpperCase() : "INR"
  const targetStatus =
    eventType === "refund.created"
      ? "refunded"
      : eventType === "subscription.cancelled"
      ? "canceled"
      : eventType === "subscription.halted"
      ? "past_due"
      : "paid"

  // Idempotent replay check: never double-grant entitlements or credits on duplicate delivery
  const duplicate = hasProcessedPaymentEvent({ paymentId, eventId, status: targetStatus })
  if (duplicate) {
    const existingUser = email ? findRegisteredUser(email) : null
    return NextResponse.json(
      {
        verified: true,
        idempotent_replay: true,
        status: duplicate.status,
        order_id: orderId,
        payment_id: paymentId,
        balance: existingUser ? getCreditSnapshot(existingUser) : null,
        message: "Payment event already processed idempotently.",
      },
      { status: 200 }
    )
  }

  const catalogItem = getCatalogItem(itemId)
  let updatedUser: RegisteredUserRecord | null = null

  try {
    recordVerifiedPayment({
      orderId,
      paymentId,
      eventId,
      signatureVerified: true,
      amount,
      currency,
      itemId,
      email,
      status: targetStatus,
      verifiedAt: new Date().toISOString(),
    })

    if (email) {
      // Upsert user record cleanly even when webhook arrives before local DB write
      let existing = findRegisteredUser(email)
      if (!existing) {
        existing = await recordUserSignup({ email, auth_provider: "razorpay" })
      }

      if (targetStatus === "refunded" || targetStatus === "canceled" || targetStatus === "past_due") {
        updatedUser = updateRegisteredUser(email, {
          plan_tier: "free",
          subscription_status: targetStatus === "past_due" ? "past_due" : "canceled",
          sub_credits: FREE.accountCreditsPerMonth,
          admin_notes: `Entitlement revoked (${targetStatus}, ${paymentId})`,
        })
      } else if (catalogItem) {
        const cycleMonth = new Date().toISOString().slice(0, 7)
        if (catalogItem.kind === "subscription" && catalogItem.planTier) {
          updatedUser = updateRegisteredUser(email, {
            plan_tier: catalogItem.planTier,
            subscription_status: "active",
            sub_credits: catalogItem.credits,
            credits_cycle_month: cycleMonth,
            admin_notes: `Razorpay payment verified (${paymentId}) for ${catalogItem.name}`,
          })
        } else if (catalogItem.kind === "topup" && catalogItem.credits) {
          const currentPurchased = existing?.purchased_credits || 0
          updatedUser = updateRegisteredUser(email, {
            purchased_credits: currentPurchased + catalogItem.credits,
            admin_notes: `Razorpay top-up verified (${paymentId}): +${catalogItem.credits} PC (${catalogItem.name})`,
          })
        }
      }
    }
  } catch (err) {
    console.error("[Payment Verify Persistence Error]", err)
    return NextResponse.json(
      {
        verified: false,
        error: "Payment persistence failed; retry required.",
      },
      { status: 500 }
    )
  }

  return NextResponse.json(
    {
      verified: true,
      status: targetStatus,
      order_id: orderId,
      payment_id: paymentId,
      balance: updatedUser ? getCreditSnapshot(updatedUser) : null,
      item: catalogItem
        ? {
            id: catalogItem.id,
            name: catalogItem.name,
            credits: catalogItem.credits,
            planTier: catalogItem.planTier || null,
          }
        : null,
      message:
        targetStatus === "paid"
          ? "Payment verified successfully."
          : `Billing event (${targetStatus}) processed and entitlements updated.`,
    },
    { status: 200 }
  )
}
