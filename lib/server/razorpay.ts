import crypto from "crypto"
import fs from "fs"
import os from "os"
import path from "path"
import Razorpay from "razorpay"

export interface RazorpayCredentials {
  keyId: string
  keySecret: string
}

export interface PaymentReceiptRecord {
  orderId: string
  paymentId: string
  eventId?: string | null
  signatureVerified: boolean
  amount?: number
  currency?: string
  itemId?: string | null
  email?: string | null
  status: "paid" | "failed" | "refunded" | "canceled" | "past_due"
  verifiedAt: string
}

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const PRIMARY_PAYMENTS_FILE = path.join(STORAGE_DIR, "razorpay_payments.json")
const TMP_PAYMENTS_FILE = path.join(os.tmpdir(), "preyt_razorpay_payments.json")
const ORDERS_IDEMPOTENCY_FILE = path.join(os.tmpdir(), "preyt_razorpay_orders_idemp.json")
let memoryPayments: PaymentReceiptRecord[] | null = null
let memoryOrderCache: Map<string, { order: Record<string, unknown>; createdAt: number }> | null = null

export function getRazorpayCredentials(): RazorpayCredentials | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim()
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()

  if (!keyId || !keySecret) {
    return null
  }
  return { keyId, keySecret }
}

export function createRazorpayClient(): Razorpay | null {
  const creds = getRazorpayCredentials()
  if (!creds) return null

  return new Razorpay({
    key_id: creds.keyId,
    key_secret: creds.keySecret,
  })
}

export function verifyRazorpaySignature({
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
  if (!orderId || !paymentId || !signature || !keySecret) {
    return false
  }

  const expectedHex = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex")

  const providedBuf = Buffer.from(signature.trim(), "utf8")
  const expectedBuf = Buffer.from(expectedHex, "utf8")

  if (providedBuf.length !== expectedBuf.length) {
    return false
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf)
}

export function getVerifiedPayments(): PaymentReceiptRecord[] {
  if (memoryPayments !== null) {
    return memoryPayments
  }

  for (const filePath of [PRIMARY_PAYMENTS_FILE, TMP_PAYMENTS_FILE]) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
        if (Array.isArray(parsed)) {
          memoryPayments = parsed
          return parsed
        }
      }
    } catch {
      // Fallback to next path
    }
  }

  memoryPayments = []
  return []
}

export function hasProcessedPaymentEvent({
  paymentId,
  eventId,
  status = "paid",
}: {
  paymentId?: string | null
  eventId?: string | null
  status?: PaymentReceiptRecord["status"]
}): PaymentReceiptRecord | null {
  const existing = getVerifiedPayments()
  return (
    existing.find(
      (item) =>
        (eventId && item.eventId && item.eventId === eventId) ||
        (paymentId && item.paymentId === paymentId && item.status === status && item.signatureVerified)
    ) || null
  )
}

export function getCachedIdempotentOrder(idempotencyKey?: string | null): Record<string, unknown> | null {
  if (!idempotencyKey) return null
  if (!memoryOrderCache) {
    memoryOrderCache = new Map()
    try {
      if (fs.existsSync(ORDERS_IDEMPOTENCY_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(ORDERS_IDEMPOTENCY_FILE, "utf-8"))
        if (parsed && typeof parsed === "object") {
          for (const [k, v] of Object.entries(parsed)) {
            if (v && typeof v === "object") {
              memoryOrderCache.set(k, v as { order: Record<string, unknown>; createdAt: number })
            }
          }
        }
      }
    } catch (err) {
      console.warn("[razorpay] Failed reading order idempotency cache:", err)
    }
  }
  const hit = memoryOrderCache.get(idempotencyKey)
  if (!hit) return null
  if (Date.now() - hit.createdAt > 15 * 60 * 1000) {
    memoryOrderCache.delete(idempotencyKey)
    return null
  }
  return hit.order
}

export function saveIdempotentOrder(idempotencyKey: string, order: Record<string, unknown>): void {
  if (!idempotencyKey) return
  if (!memoryOrderCache) memoryOrderCache = new Map()
  memoryOrderCache.set(idempotencyKey, { order, createdAt: Date.now() })
  try {
    fs.writeFileSync(
      ORDERS_IDEMPOTENCY_FILE,
      JSON.stringify(Object.fromEntries(memoryOrderCache.entries())),
      "utf-8"
    )
  } catch (err) {
    console.warn("[razorpay] Failed saving order idempotency cache:", err)
  }
}

export function recordVerifiedPayment(record: PaymentReceiptRecord): void {
  const existing = getVerifiedPayments()
  const filtered = existing.filter(
    (item) => !(item.orderId === record.orderId && item.paymentId === record.paymentId && item.status === record.status)
  )
  const updated = [record, ...filtered].slice(0, 500)
  memoryPayments = updated

  for (const filePath of [PRIMARY_PAYMENTS_FILE, TMP_PAYMENTS_FILE]) {
    try {
      const dir = path.dirname(filePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), "utf-8")
      break
    } catch (err) {
      console.warn(`[razorpay] Payment persistence fallback for ${filePath}:`, err)
    }
  }
}
