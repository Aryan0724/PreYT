import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { OTP_TTL_MS, invalidateExistingOtp, requestOtp } from "@/lib/auth/otp"
import { checkRateLimit, getClientIpAddress, parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"

const otpSendSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
})

const pendingOtpExpiries = new Map<string, number>()

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, otpSendSchema)
  if (!parsed.ok) return parsed.response

  try {
    const cleanEmail = parsed.data.email.toLowerCase().trim()
    const clientIp = getClientIpAddress(req)
    const rate = checkRateLimit(`otp_send:${clientIp}`, 10, 10 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many OTP requests. Wait ${rate.retryAfterSec}s.`, cooldownRemaining: rate.retryAfterSec },
        { status: 429 }
      )
    }

    const expiresAtMs = Date.now() + OTP_TTL_MS
    invalidateExistingOtp(cleanEmail)
    pendingOtpExpiries.set(cleanEmail, expiresAtMs)
    const expiresAt = new Date(expiresAtMs).toISOString()
    const result = await requestOtp(cleanEmail)
    if (!result.success) {
      return NextResponse.json(
        { error: result.message, cooldownRemaining: result.cooldownRemaining },
        { status: 429 }
      )
    }

    return NextResponse.json({
      success: true,
      expiresAt,
      expires_in_sec: Math.floor(OTP_TTL_MS / 1000),
      message: result.message,
      debugCode: result.debugCode
    })
  } catch (error: unknown) {
    console.error("[OTP Send Error]", error)
    return NextResponse.json(
      { error: "Failed to send verification code. Please try again." },
      { status: 500 }
    )
  }
}
