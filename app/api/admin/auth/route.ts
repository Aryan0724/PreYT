import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  isAdminAuthConfigured,
  isAuthorizedAdmin,
  requireAdminSession,
  signAdminSessionToken,
  verifyAdminPin,
} from "@/lib/server/admin-auth"
import { parseJsonBody, safeCookieOptions } from "@/lib/server/validation"
import { requireAuthSession } from "@/lib/server/token-crypto"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface FailedAttemptRecord {
  count: number
  lockoutUntil: number
}

const failedAttemptsMap = new Map<string, FailedAttemptRecord>()
const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_DURATION_MS = 15 * 60 * 1000 // 15 minutes

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  )
}

// GET: Check current admin authentication status
export async function GET(req: NextRequest) {
  const configured = isAdminAuthConfigured()
  const authorized = isAuthorizedAdmin(req)
  if (!authorized && !req.cookies.get(ADMIN_SESSION_COOKIE_NAME) && !req.headers.get("authorization") && !req.headers.get("x-admin-key")) {
    return NextResponse.json({
      configured,
      authenticated: false,
      isLocked: Boolean(failedAttemptsMap.get(getClientIp(req))?.lockoutUntil && (failedAttemptsMap.get(getClientIp(req))!.lockoutUntil > Date.now())),
      remainingLockoutSec: 0,
      attemptsRemaining: MAX_FAILED_ATTEMPTS,
    })
  }
  const clientIp = getClientIp(req)
  const record = failedAttemptsMap.get(clientIp)
  const now = Date.now()

  const isLocked = Boolean(record && record.lockoutUntil > now)
  const remainingLockoutSec = isLocked ? Math.ceil((record!.lockoutUntil - now) / 1000) : 0

  return NextResponse.json({
    configured,
    authenticated: authorized,
    isLocked,
    remainingLockoutSec,
    attemptsRemaining: record ? Math.max(0, MAX_FAILED_ATTEMPTS - record.count) : MAX_FAILED_ATTEMPTS,
  })
}

const adminAuthSchema = z.object({
  pin: z.string().trim().min(1, "Master password is required"),
})

// POST: Verify Master Password with Brute-Force Defense (requires authenticated caller session)
export async function POST(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    const callerSession = requireAuthSession(req)
    if (!callerSession.authenticated) {
      return callerSession.response
    }
  }

  try {
    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        { error: "Admin authentication is not configured. Set ADMIN_SECRET_KEY in environment variables." },
        { status: 503 }
      )
    }

    const clientIp = getClientIp(req)
    const now = Date.now()

    const record = failedAttemptsMap.get(clientIp)
    if (record && record.lockoutUntil > now) {
      const remainingSec = Math.ceil((record.lockoutUntil - now) / 1000)
      return NextResponse.json(
        {
          error: `Security Lockout: Too many failed login attempts. Try again in ${remainingSec} seconds.`,
          locked: true,
          remainingSec,
        },
        { status: 429 }
      )
    }

    const parsed = await parseJsonBody(req, adminAuthSchema)
    if (!parsed.ok) return parsed.response
    const pin = parsed.data.pin

    if (!verifyAdminPin(pin)) {
      const currentCount = (record?.count || 0) + 1
      const isNowLocked = currentCount >= MAX_FAILED_ATTEMPTS
      const lockoutUntil = isNowLocked ? now + LOCKOUT_DURATION_MS : 0

      failedAttemptsMap.set(clientIp, {
        count: currentCount,
        lockoutUntil,
      })

      if (isNowLocked) {
        return NextResponse.json(
          {
            error: "Incorrect password. Maximum attempts exceeded. Locked out for 15 minutes.",
            locked: true,
            remainingSec: Math.ceil(LOCKOUT_DURATION_MS / 1000),
          },
          { status: 429 }
        )
      }

      const attemptsRemaining = MAX_FAILED_ATTEMPTS - currentCount
      return NextResponse.json(
        {
          error: `Invalid master password. ${attemptsRemaining} attempt${attemptsRemaining === 1 ? "" : "s"} remaining before security lockout.`,
          attemptsRemaining,
        },
        { status: 401 }
      )
    }

    failedAttemptsMap.delete(clientIp)

    const token = signAdminSessionToken(now)
    if (!token) {
      return NextResponse.json({ error: "Failed to mint admin session" }, { status: 500 })
    }

    const res = NextResponse.json({
      success: true,
      message: "Admin security gate unlocked successfully.",
    })

    res.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
      ...safeCookieOptions(ADMIN_SESSION_TTL_SECONDS),
      httpOnly: true,
      sameSite: "lax",
    })

    return res
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process auth"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE: Logout admin session
export async function DELETE(req: NextRequest) {
  const authCheck = requireAdminSession(req)
  if (!authCheck.authorized) return authCheck.response
  const res = NextResponse.json({ success: true, message: "Admin session cleared" })
  res.cookies.set(ADMIN_SESSION_COOKIE_NAME, "", {
    ...safeCookieOptions(0),
    httpOnly: true,
    sameSite: "lax",
    expires: new Date(0),
  })
  return res
}
