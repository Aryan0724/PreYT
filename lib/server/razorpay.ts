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
  signatureVerified: boolean
  amount?: number
  currency?: string
  itemId?: string | null
  email?: string | null
  status: "paid" | "failed"
  verifiedAt: string
}

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const PRIMARY_PAYMENTS_FILE = path.join(STORAGE_DIR, "razorpay_payments.json")
const TMP_PAYMENTS_FILE = path.join(os.tmpdir(), "preyt_razorpay_payments.json")
let memoryPayments: PaymentReceiptRecord[] | null = null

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

export function recordVerifiedPayment(record: PaymentReceiptRecord): void {
  const existing = getVerifiedPayments()
  const filtered = existing.filter(
    (item) => !(item.orderId === record.orderId && item.paymentId === record.paymentId)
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
    } catch {
      // Try /tmp fallback if workspace dir is read-only
    }
  }
}
