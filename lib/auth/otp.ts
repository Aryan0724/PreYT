/**
 * lib/auth/otp.ts
 * 
 * Server-side One-Time Password (OTP) generation, rate-limiting, and SHA-256 verification.
 * Supports email delivery via Resend/Nodemailer with developer fallback.
 */

import crypto from "crypto"
import fs from "fs"
import os from "os"
import path from "path"
import { sendEmail, getEmailTemplate } from "@/lib/mailer"
import { getRuntimeSigningSecret } from "@/lib/server/token-crypto"

interface OtpEntry {
  hash: string
  expiresAt: number
  attempts: number
  createdAt: number
}

const OTP_STORE_FILE = path.join(os.tmpdir(), "preyt_otp_store.json")
const OTP_RATE_FILE = path.join(os.tmpdir(), "preyt_otp_rate_limits.json")

// File-backed + globalThis OTP cache so single-use invalidation survives reloads/workers on the same host
const globalForOtp = globalThis as unknown as {
  preytOtpStore?: Map<string, OtpEntry>
  preytRateLimitStore?: Map<string, number>
  preytOtpMtimeMs?: number
  preytRateMtimeMs?: number
}

const otpStore = globalForOtp.preytOtpStore || new Map<string, OtpEntry>()
const rateLimitStore = globalForOtp.preytRateLimitStore || new Map<string, number>()

if (process.env.NODE_ENV !== "production") {
  globalForOtp.preytOtpStore = otpStore
  globalForOtp.preytRateLimitStore = rateLimitStore
}

function syncOtpStoreFromDisk(): void {
  try {
    if (!fs.existsSync(OTP_STORE_FILE)) return
    const stat = fs.statSync(OTP_STORE_FILE)
    if (globalForOtp.preytOtpMtimeMs === stat.mtimeMs) return
    const parsed = JSON.parse(fs.readFileSync(OTP_STORE_FILE, "utf-8"))
    if (parsed && typeof parsed === "object") {
      otpStore.clear()
      const now = Date.now()
      for (const [k, v] of Object.entries(parsed)) {
        const entry = v as OtpEntry
        if (entry && typeof entry.hash === "string" && typeof entry.expiresAt === "number" && entry.expiresAt > now) {
          otpStore.set(k, entry)
        }
      }
      globalForOtp.preytOtpMtimeMs = stat.mtimeMs
    }
  } catch (err) {
    console.warn("[OTP] Failed reading OTP store:", err instanceof Error ? err.message : err)
  }
}

function persistOtpStore(): void {
  try {
    const now = Date.now()
    for (const [k, entry] of otpStore.entries()) {
      if (entry.expiresAt <= now) otpStore.delete(k)
    }
    fs.writeFileSync(OTP_STORE_FILE, JSON.stringify(Object.fromEntries(otpStore.entries())), "utf-8")
    globalForOtp.preytOtpMtimeMs = fs.statSync(OTP_STORE_FILE).mtimeMs
  } catch (err) {
    console.warn("[OTP] Failed persisting OTP store:", err instanceof Error ? err.message : err)
  }
}

function syncRateStoreFromDisk(): void {
  try {
    if (!fs.existsSync(OTP_RATE_FILE)) return
    const stat = fs.statSync(OTP_RATE_FILE)
    if (globalForOtp.preytRateMtimeMs === stat.mtimeMs) return
    const parsed = JSON.parse(fs.readFileSync(OTP_RATE_FILE, "utf-8"))
    if (parsed && typeof parsed === "object") {
      rateLimitStore.clear()
      const now = Date.now()
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "number" && now - v < RESEND_COOLDOWN_MS) {
          rateLimitStore.set(k, v)
        }
      }
      globalForOtp.preytRateMtimeMs = stat.mtimeMs
    }
  } catch (err) {
    console.warn("[OTP] Failed reading OTP rate store:", err instanceof Error ? err.message : err)
  }
}

function persistRateStore(): void {
  try {
    const now = Date.now()
    for (const [k, ts] of rateLimitStore.entries()) {
      if (now - ts >= RESEND_COOLDOWN_MS) rateLimitStore.delete(k)
    }
    fs.writeFileSync(OTP_RATE_FILE, JSON.stringify(Object.fromEntries(rateLimitStore.entries())), "utf-8")
    globalForOtp.preytRateMtimeMs = fs.statSync(OTP_RATE_FILE).mtimeMs
  } catch (err) {
    console.warn("[OTP] Failed persisting OTP rate store:", err instanceof Error ? err.message : err)
  }
}

export const OTP_TTL_MS = 10 * 60 * 1000 // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000 // 60 seconds
const MAX_ATTEMPTS = 5

export function invalidateExistingOtp(email: string): void {
  syncOtpStoreFromDisk()
  otpStore.delete(email.toLowerCase().trim())
  persistOtpStore()
}

function getOtpSecret(): string {
  const secret = process.env.OTP_SECRET_KEY?.trim()
  if (secret) return secret
  return getRuntimeSigningSecret()
}

function hashOtp(email: string, code: string): string {
  const secret = getOtpSecret()
  return crypto.createHmac("sha256", secret).update(`${email.toLowerCase()}:${code}`).digest("hex")
}

export function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return email
  const [local, domain] = email.split("@")
  if (local.length <= 2) {
    return `${local[0]}*@${domain}`
  }
  const visibleStart = local.slice(0, 2)
  const visibleEnd = local.length > 5 ? local.slice(-1) : ""
  const maskedLength = Math.max(3, local.length - visibleStart.length - visibleEnd.length)
  return `${visibleStart}${"*".repeat(maskedLength)}${visibleEnd}@${domain}`
}

export async function requestOtp(email: string): Promise<{
  success: boolean
  message: string
  cooldownRemaining?: number
  debugCode?: string
}> {
  const normalizedEmail = email.toLowerCase().trim()
  const now = Date.now()

  // 1. Rate Limiting Check (60s cooldown per email)
  syncRateStoreFromDisk()
  syncOtpStoreFromDisk()
  const lastSent = rateLimitStore.get(normalizedEmail)
  if (lastSent && now - lastSent < RESEND_COOLDOWN_MS) {
    const remainingSec = Math.ceil((RESEND_COOLDOWN_MS - (now - lastSent)) / 1000)
    return {
      success: false,
      message: `Please wait ${remainingSec}s before requesting a new code.`,
      cooldownRemaining: remainingSec
    }
  }

  // 2. Generate secure 6-digit numeric code
  const code = crypto.randomInt(100000, 999999).toString()
  const hash = hashOtp(normalizedEmail, code)

  // 3. Store hashed OTP
  otpStore.set(normalizedEmail, {
    hash,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    createdAt: now
  })
  rateLimitStore.set(normalizedEmail, now)
  persistOtpStore()
  persistRateStore()

  // 4. Construct Branded Dark Mode Email
  const emailHtml = getEmailTemplate(`
    <div class="badge">SECURITY VERIFICATION</div>
    <div class="h1">Your PreYT Login Code</div>
    <p class="paragraph">
      Use this single-use verification code to authenticate into your PreYT creator workspace:
    </p>
    <div style="background: rgba(238, 17, 34, 0.08); border: 1px solid rgba(238, 17, 34, 0.3); border-radius: 16px; padding: 24px; text-align: center; margin: 24px 0;">
      <span style="font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #EE1122;">
        ${code}
      </span>
    </div>
    <div class="meta-card">
      <div class="meta-row">
        <span class="meta-label">Expires In</span>
        <span class="meta-value">10 minutes</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Requested For</span>
        <span class="meta-value">${normalizedEmail}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Security Note</span>
        <span class="meta-value">Never share this code with anyone. PreYT staff will never ask for it.</span>
      </div>
    </div>
    <p class="paragraph" style="font-size: 12px; color: #71717a; margin-top: 20px;">
      If you did not request this code, you can safely ignore this email.
    </p>
  `)

  // 5. Deliver via Resend / Nodemailer
  let emailDelivered = false
  try {
    const result = await sendEmail({
      to: normalizedEmail,
      subject: `[PreYT] Your verification code is ${code}`,
      html: emailHtml
    })
    emailDelivered = Boolean(result.success)
  } catch (err) {
    console.warn("[OTP] Email delivery attempt notice:", err)
  }

  console.log(`[PreYT OTP] Code generated for ${normalizedEmail}: ${code} (Delivered via email: ${emailDelivered})`)

  return {
    success: true,
    message: emailDelivered
      ? `A 6-digit code has been sent to ${maskEmail(normalizedEmail)}.`
      : `Verification code generated for ${maskEmail(normalizedEmail)}.`,
    // In development or when email fails to deliver, supply debugCode so testing is never blocked
    debugCode: !emailDelivered ? code : undefined
  }
}

export function verifyOtp(email: string, code: string): {
  valid: boolean
  error?: string
} {
  syncOtpStoreFromDisk()
  const normalizedEmail = email.toLowerCase().trim()
  const entry = otpStore.get(normalizedEmail)

  if (!entry) {
    return { valid: false, error: "No verification code was requested for this email, or it has expired." }
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(normalizedEmail)
    persistOtpStore()
    return { valid: false, error: "Verification code has expired. Please request a new one." }
  }

  if (entry.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(normalizedEmail)
    persistOtpStore()
    return { valid: false, error: "Too many failed attempts. Please request a new code." }
  }

  const expectedHash = hashOtp(normalizedEmail, code.trim())
  const entryBuf = Buffer.from(entry.hash)
  const expectedBuf = Buffer.from(expectedHash)
  if (entryBuf.length === expectedBuf.length && crypto.timingSafeEqual(entryBuf, expectedBuf)) {
    // Code verified! Invalidate immediately to prevent replay attacks
    otpStore.delete(normalizedEmail)
    persistOtpStore()
    return { valid: true }
  }

  entry.attempts += 1
  persistOtpStore()
  return {
    valid: false,
    error: `Invalid verification code. ${MAX_ATTEMPTS - entry.attempts} attempt(s) remaining.`
  }
}
