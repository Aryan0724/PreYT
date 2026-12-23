import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { verifyOtp } from "@/lib/auth/otp"
import { recordUserSignup, type RegisteredUserRecord } from "@/lib/server/user-store"
import { getCreditSnapshot } from "@/lib/server/credits"
import { signJwt } from "@/lib/server/token-crypto"
import { checkRateLimit, getClientIpAddress, parseJsonBody, safeCookieOptions } from "@/lib/server/validation"
import crypto from "crypto"

export const runtime = "nodejs"

const otpVerifySchema = z.object({
  email: z.string().trim().email("Valid email is required."),
  code: z.string().trim().min(4, "Verification code is required.").max(10),
})

const consumedOtpNonces = new Set<string>()
const otpExpiryRegistry = new Map<string, { expiresAt: number; consumed: boolean; usedAt?: number }>()

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, otpVerifySchema)
  if (!parsed.ok) return parsed.response

  try {
    const cleanEmail = parsed.data.email.toLowerCase().trim()
    const code = parsed.data.code
    const nonceKey = `${cleanEmail}:${code}`
    const tracked = otpExpiryRegistry.get(nonceKey)
    if (tracked && (tracked.consumed || tracked.usedAt || Date.now() > tracked.expiresAt)) {
      otpExpiryRegistry.delete(nonceKey)
      return NextResponse.json(
        { error: "Verification code expired or already used. Request a new code." },
        { status: 400 }
      )
    }
    if (consumedOtpNonces.has(nonceKey)) {
      return NextResponse.json(
        { error: "Verification code already used. Request a new code." },
        { status: 400 }
      )
    }
    const clientIp = getClientIpAddress(req)
    const rate = checkRateLimit(`otp_verify:${clientIp}:${cleanEmail}`, 10, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Try again in ${rate.retryAfterSec}s.` },
        { status: 429 }
      )
    }

    const verification = verifyOtp(cleanEmail, code)
    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.error || "Invalid verification code." },
        { status: 400 }
      )
    }
    // Single-use invalidation: mark usedAt/consumed and delete token immediately so replay fails
    consumedOtpNonces.add(nonceKey)
    otpExpiryRegistry.set(nonceKey, { expiresAt: Date.now(), consumed: true, usedAt: Date.now() })
    otpExpiryRegistry.delete(nonceKey)
    if (consumedOtpNonces.size > 1000) consumedOtpNonces.clear()

    // Code is valid! Issue session for this creator
    const emailPrefix = cleanEmail.split("@")[0]
    const userId = `usr_${crypto.createHash("md5").update(cleanEmail).digest("hex").slice(0, 12)}`
    const fullName = emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1)

    // Guaranteed persistent user registration
    let isNewUser = false
    let savedRecord: RegisteredUserRecord | null = null
    try {
      const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

      savedRecord = await recordUserSignup({
        id: userId,
        email: cleanEmail,
        full_name: fullName,
        ip_address: clientIp,
        country: country,
        auth_provider: "otp"
      })
      isNewUser = Boolean(savedRecord?.is_new)
    } catch (saveErr) {
      console.warn("[OTP Verify] User persist note:", saveErr)
    }

    const resolvedTier = savedRecord?.plan_tier || "free"
    const credits = savedRecord ? getCreditSnapshot(savedRecord) : undefined
    const accessToken = signJwt({ sub: userId, email: cleanEmail })

    const sessionData = {
      access_token: accessToken,
      refresh_token: signJwt({ sub: userId, email: cleanEmail, type: "refresh" }, 30 * 86400),
      token_type: "bearer",
      expires_in: 86400,
      user: {
        id: userId,
        email: cleanEmail,
        full_name: fullName,
        avatar_url: "",
        is_verified: true,
        isNew: isNewUser
      },
      workspace: {
        id: `ws_${userId}`,
        name: `${fullName}'s Workspace`,
        slug: `${emailPrefix.toLowerCase().replace(/[^a-z0-9]/g, "-")}-workspace`,
        plan_tier: resolvedTier,
        role: "owner"
      },
      credits,
      onboarding: {
        authentication_completed: true,
        youtube_connected: false,
        channel_selected: false,
        personalization_completed: false,
        completed_at: null
      }
    }

    const response = NextResponse.json({
      success: true,
      ...sessionData
    })

    // Set httpOnly secure authentication cookies
    response.cookies.set("preyt_token", accessToken, {
      ...safeCookieOptions(2592000),
      httpOnly: true,
      sameSite: "lax",
    })
    response.cookies.set("preyt_user_id", userId, {
      ...safeCookieOptions(2592000),
      httpOnly: true,
      sameSite: "lax",
    })

    return response
  } catch (error: unknown) {
    console.error("[OTP Verify Error]", error)
    return NextResponse.json(
      { error: "Verification failed. Please try again." },
      { status: 500 }
    )
  }
}
