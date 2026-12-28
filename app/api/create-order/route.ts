import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getCatalogItem, getRegionalCatalogPricing } from "@/lib/billing/razorpay-plans"
import { detectPricingRegionFromHeaders } from "@/lib/pricing-region"
import {
  createRazorpayClient,
  getCachedIdempotentOrder,
  getRazorpayCredentials,
  saveIdempotentOrder,
} from "@/lib/server/razorpay"
import { requireAuthSession } from "@/lib/server/token-crypto"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const createOrderSchema = z.object({
  itemId: z.string().trim().optional(),
  amount: z.number().finite().positive().max(10_000_000).optional(),
  quantity: z.number().int().min(1).max(10).default(1),
  currency: z.string().trim().regex(/^[A-Za-z]{3}$/).optional(),
  region: z.enum(["IN", "US"]).optional(),
  receipt: z.string().trim().max(40).optional(),
  idempotencyKey: z.string().trim().max(100).optional(),
  notes: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
})

export async function POST(req: NextRequest) {
  const sessionCheck = requireAuthSession(req)
  if (!sessionCheck.authenticated) {
    return sessionCheck.response
  }

  const creds = getRazorpayCredentials()
  const client = createRazorpayClient()

  if (!creds || !client) {
    return NextResponse.json(
      { error: "Payment gateway is temporarily unavailable (Razorpay credentials not configured)." },
      { status: 503 }
    )
  }

  const parsed = await parseJsonBody(req, createOrderSchema)
  if (!parsed.ok) return parsed.response
  const body = parsed.data

  const idempotencyKey = (
    req.headers.get("idempotency-key") ||
    body.idempotencyKey ||
    ""
  ).trim()

  if (idempotencyKey) {
    const cached = getCachedIdempotentOrder(`${sessionCheck.userId}:${idempotencyKey}`)
    if (cached) {
      return NextResponse.json({ ...cached, idempotent_replay: true }, { status: 200 })
    }
  }

  const itemId = body.itemId?.trim() || ""
  const catalogItem = getCatalogItem(itemId)
  const quantity = body.quantity ?? 1
  const requestedRegion =
    body.region ||
    (body.currency?.toUpperCase() === "USD"
      ? "US"
      : body.currency?.toUpperCase() === "INR"
      ? "IN"
      : detectPricingRegionFromHeaders(req.headers))
  const regionalPrice = catalogItem
    ? getRegionalCatalogPricing(catalogItem, requestedRegion)
    : null

  // Server-authoritative regional pricing (INR paise for India, USD cents for US)
  const rawAmount = regionalPrice
    ? regionalPrice.amountMinor * quantity
    : Number(body.amount || 0) * quantity
  const amount = Math.round(rawAmount)

  if (!Number.isFinite(amount) || amount < 100) {
    return NextResponse.json(
      { error: "Order amount must be at least 100 minor currency units (₹1.00 / $1.00)." },
      { status: 400 }
    )
  }

  const requestedCurrency =
    regionalPrice?.currency ||
    (body.currency ? body.currency.toUpperCase() : requestedRegion === "US" ? "USD" : "INR")

  const receipt = (body.receipt || `preyt_${Date.now()}`).slice(0, 40)

  const notes: Record<string, string> = {
    userId: sessionCheck.userId,
    quantity: String(quantity),
    region: requestedRegion,
    currency: requestedCurrency,
  }
  if (catalogItem) {
    notes.itemId = catalogItem.id
    notes.itemName = catalogItem.name
    notes.credits = String(catalogItem.credits * quantity)
  }
  if (body.notes) {
    for (const [k, v] of Object.entries(body.notes)) {
      notes[k] = String(v).slice(0, 250)
    }
  }

  try {
    const order = await client.orders.create({
      amount,
      currency: requestedCurrency,
      receipt,
      notes,
    })

    const responsePayload = {
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      key_id: creds.keyId,
    }
    if (idempotencyKey) {
      saveIdempotentOrder(`${sessionCheck.userId}:${idempotencyKey}`, responsePayload)
    }

    return NextResponse.json(responsePayload, { status: 200 })
  } catch (err: any) {
    const statusCode = Number(err?.statusCode)
    if (statusCode === 401) {
      return NextResponse.json(
        { error: "Payment gateway authentication failed. Please check Razorpay API keys." },
        { status: 502 }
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
