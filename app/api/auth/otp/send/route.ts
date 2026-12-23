import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { OTP_TTL_MS, requestOtp } from "@/lib/auth/otp"
import { checkRateLimit, getClientIpAddress } from "@/lib/server/validation"

export const runtime = "nodejs"

const otpSendSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
})

export async function POST(req: NextRequest) {
  let rawBody: unknown
  try {
    rawBody = await req.json()
  } catch {
    return NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 })
  }
  const parsed = otpSendSchema.safeParse(rawBody)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email payload." },
      { status: 400 }
    )
  }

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

    const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString()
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
