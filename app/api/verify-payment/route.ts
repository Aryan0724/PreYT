import { NextRequest, NextResponse } from "next/server"
import { getCatalogItem } from "@/lib/billing/razorpay-plans"
import {
  getRazorpayCredentials,
  recordVerifiedPayment,
  verifyRazorpaySignature,
} from "@/lib/server/razorpay"
import { updateRegisteredUser } from "@/lib/server/user-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  const creds = getRazorpayCredentials()
  if (!creds) {
    return NextResponse.json(
      { verified: false, error: "Razorpay credentials are not configured on the server." },
      { status: 401 }
    )
  }

  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ verified: false, error: "Invalid JSON payload." }, { status: 400 })
  }

  const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id.trim() : ""
  const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id.trim() : ""
  const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature.trim() : ""

  if (!orderId || !paymentId || !signature) {
    return NextResponse.json(
      {
        verified: false,
        error: "Missing required fields: razorpay_order_id, razorpay_payment_id, razorpay_signature.",
      },
      { status: 400 }
    )
  }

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

  const itemId = typeof body.itemId === "string" ? body.itemId.trim() : null
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : null
  const amount = typeof body.amount === "number" ? body.amount : undefined
  const currency = typeof body.currency === "string" ? body.currency.trim().toUpperCase() : "INR"

  recordVerifiedPayment({
    orderId,
    paymentId,
    signatureVerified: true,
    amount,
    currency,
    itemId,
    email,
    status: "paid",
    verifiedAt: new Date().toISOString(),
  })

  const catalogItem = getCatalogItem(itemId)
  if (email && catalogItem?.planTier) {
    updateRegisteredUser(email, {
      plan_tier: catalogItem.planTier,
      admin_notes: `Razorpay payment verified (${paymentId}) for ${catalogItem.name}`,
    })
  }

  return NextResponse.json(
    {
      verified: true,
      status: "paid",
      order_id: orderId,
      payment_id: paymentId,
      item: catalogItem
        ? {
            id: catalogItem.id,
            name: catalogItem.name,
            credits: catalogItem.credits,
            planTier: catalogItem.planTier || null,
          }
        : null,
      message: "Payment verified successfully.",
    },
    { status: 200 }
  )
}
