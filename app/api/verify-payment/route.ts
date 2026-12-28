import crypto from "crypto"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getCatalogItem } from "@/lib/billing/razorpay-plans"
import { FREE } from "@/lib/plans"
import {
  createRazorpayClient,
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

function verifyRawWebhookSignature(rawBody: string, headerSignature: string, webhookSecret: string): boolean {
  if (!rawBody || !headerSignature || !webhookSecret) return false
  const expectedHex = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex")
  const providedBuf = Buffer.from(headerSignature.trim(), "utf8")
  const expectedBuf = Buffer.from(expectedHex, "utf8")
  if (providedBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(providedBuf, expectedBuf)
}

export async function POST(req: NextRequest) {
  const creds = getRazorpayCredentials()
  if (!creds) {
    return NextResponse.json(
      { verified: false, error: "Razorpay credentials are not configured on the server." },
      { status: 401 }
    )
  }

  let rawText: string
  let rawJson: unknown
  try {
    rawText = await req.text()
    rawJson = JSON.parse(rawText)
  } catch {
    return NextResponse.json(
      { verified: false, error: "Malformed JSON request payload." },
      { status: 400 }
    )
  }

  const parsed = verifyPaymentSchema.safeParse(rawJson)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    return NextResponse.json(
      {
        verified: false,
        error: firstIssue?.message || "Invalid request payload.",
        details: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      { status: 400 }
    )
  }
  const body = parsed.data

  const orderId = body.razorpay_order_id
  const paymentId = body.razorpay_payment_id
  const signature = body.razorpay_signature
  const eventId = body.event_id || req.headers.get("x-razorpay-event-id") || null
  const eventType = body.event || "payment.captured"
  const isLifecycleWebhook = eventType !== "payment.captured"

  if (isLifecycleWebhook) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || ""
    const webhookSig = req.headers.get("x-razorpay-signature")?.trim() || ""
    if (!webhookSecret || !verifyRawWebhookSignature(rawText, webhookSig, webhookSecret)) {
      return NextResponse.json(
        { verified: false, error: "Invalid webhook signature for billing lifecycle event." },
        { status: 401 }
      )
    }
  } else {
    const isValid = verifyRazorpaySignature({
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
  }

  const sessionUser = await resolveRequestUser(req).catch(() => null)
  let authoritativeItemId = body.itemId || null
  let authoritativeEmail = sessionUser?.email?.toLowerCase() || (isLifecycleWebhook ? body.email?.toLowerCase() || null : null)
  let authoritativeAmount = body.amount
  let authoritativeCurrency = body.currency ? body.currency.toUpperCase() : "USD"
  let authoritativeQuantity = 1

  if (!isLifecycleWebhook) {
    const client = createRazorpayClient()
    if (!client) {
      return NextResponse.json(
        { verified: false, error: "Payment gateway client unavailable." },
        { status: 503 }
      )
    }
    try {
      const order = await client.orders.fetch(orderId)
      const notes = (order?.notes || {}) as Record<string, unknown>
      const orderUserId = typeof notes.userId === "string" ? notes.userId : null
      if (sessionUser && orderUserId && orderUserId !== sessionUser.id) {
        return NextResponse.json(
          { verified: false, error: "Order does not belong to the authenticated user." },
          { status: 403 }
        )
      }
      if (typeof notes.itemId === "string" && notes.itemId.trim()) {
        authoritativeItemId = notes.itemId.trim()
      }
      const parsedQty = Number(notes.quantity || 1)
      authoritativeQuantity = Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= 10 ? parsedQty : 1
      authoritativeAmount = typeof order.amount === "number" ? order.amount : Number(order.amount)
      authoritativeCurrency = String(order.currency || "USD").toUpperCase()

      const expectedItem = getCatalogItem(authoritativeItemId)
      if (!expectedItem) {
        return NextResponse.json(
          { verified: false, error: "Order references an unknown catalog item." },
          { status: 400 }
        )
      }
      const expectedTotalMinor = expectedItem.amountCentsUsd * authoritativeQuantity
      if (authoritativeCurrency !== "USD" || !Number.isFinite(authoritativeAmount) || authoritativeAmount < expectedTotalMinor) {
        return NextResponse.json(
          { verified: false, error: "Order amount or currency does not match catalog pricing." },
          { status: 400 }
        )
      }

      if (!authoritativeEmail && orderUserId) {
        authoritativeEmail = findRegisteredUser(orderUserId)?.email?.toLowerCase() || null
      }
    } catch (fetchErr) {
      console.error("[Payment Verify] Failed fetching authoritative Razorpay order:", fetchErr)
      return NextResponse.json(
        { verified: false, error: "Unable to confirm order details with payment gateway." },
        { status: 502 }
      )
    }
  }

  const itemId = authoritativeItemId
  const email = authoritativeEmail
  const amount = authoritativeAmount
  const currency = authoritativeCurrency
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
          const creditsToGrant = catalogItem.credits * authoritativeQuantity
          const currentPurchased = existing?.purchased_credits || 0
          updatedUser = updateRegisteredUser(email, {
            purchased_credits: currentPurchased + creditsToGrant,
            admin_notes: `Razorpay top-up verified (${paymentId}): +${creditsToGrant} PC (${catalogItem.name} x${authoritativeQuantity})`,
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
