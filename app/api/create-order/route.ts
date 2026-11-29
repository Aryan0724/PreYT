import { NextRequest, NextResponse } from "next/server"
import { getCatalogItem } from "@/lib/billing/razorpay-plans"
import { createRazorpayClient, getRazorpayCredentials } from "@/lib/server/razorpay"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  const creds = getRazorpayCredentials()
  const client = createRazorpayClient()

  if (!creds || !client) {
    return NextResponse.json(
      { error: "Razorpay credentials are not configured on the server." },
      { status: 401 }
    )
  }

  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON request payload." }, { status: 400 })
  }

  const itemId = typeof body.itemId === "string" ? body.itemId.trim() : ""
  const catalogItem = getCatalogItem(itemId)

  // Server-authoritative pricing when itemId matches catalog; otherwise validate numeric paise >= 100
  const rawAmount = catalogItem ? catalogItem.amountPaise : Number(body.amount)
  const amount = Math.round(rawAmount)

  if (!Number.isFinite(amount) || amount < 100) {
    return NextResponse.json(
      { error: "Order amount must be at least 100 paise (₹1.00)." },
      { status: 400 }
    )
  }

  const requestedCurrency =
    catalogItem?.currency ||
    (typeof body.currency === "string" && body.currency.trim() ? body.currency.trim().toUpperCase() : "INR")

  if (!/^[A-Z]{3}$/.test(requestedCurrency)) {
    return NextResponse.json({ error: "Invalid currency code." }, { status: 400 })
  }

  const rawReceipt =
    typeof body.receipt === "string" && body.receipt.trim()
      ? body.receipt.trim()
      : `preyt_${Date.now()}`
  const receipt = rawReceipt.slice(0, 40)

  const notes: Record<string, string> = {}
  if (catalogItem) {
    notes.itemId = catalogItem.id
    notes.itemName = catalogItem.name
    notes.credits = String(catalogItem.credits)
  }
  if (body.notes && typeof body.notes === "object" && !Array.isArray(body.notes)) {
    for (const [k, v] of Object.entries(body.notes)) {
      if (typeof v === "string" || typeof v === "number") {
        notes[k] = String(v).slice(0, 250)
      }
    }
  }

  try {
    const order = await client.orders.create({
      amount,
      currency: requestedCurrency,
      receipt,
      notes,
    })

    return NextResponse.json(
      {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || creds.keyId,
      },
      { status: 200 }
    )
  } catch (err: any) {
    const statusCode = Number(err?.statusCode)
    if (statusCode === 401) {
      return NextResponse.json(
        { error: "Razorpay authentication failed. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." },
        { status: 401 }
      )
    }
    if (statusCode === 400) {
      return NextResponse.json(
        { error: err?.error?.description || err?.message || "Invalid Razorpay order parameters." },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: err?.error?.description || err?.message || "Failed to create Razorpay order." },
      { status: 500 }
    )
  }
}
