import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requestOtp } from "@/lib/auth/otp"
import { checkRateLimit, getClientIpAddress, parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"

const otpSendSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
})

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

    const result = await requestOtp(cleanEmail)
    if (!result.success) {
      return NextResponse.json(
        { error: result.message, cooldownRemaining: result.cooldownRemaining },
        { status: 429 }
      )
    }

    return NextResponse.json({
      success: true,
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
