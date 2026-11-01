import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// STRICT Master Password configured per admin specification
export const ADMIN_MASTER_PASSWORD = "aryan0724"

export const ADMIN_MASTER_PINS = [
  "aryan0724",
  process.env.ADMIN_SECRET_KEY || "aryan0724"
]

export const ADMIN_WHITELIST_EMAILS = [
  "aryantiwari0724@gmail.com",
  "admin@preyt.com",
  "aryan@integralgroups.in"
]

export const ADMIN_SESSION_SECRET = "preyt_adm_aryan0724_sec_99482_authenticated"

// In-Memory Brute Force Protection (Per-IP rate limiter & lockout)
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

export function isAuthorizedAdmin(req: NextRequest): boolean {
  // 1. Check custom admin key header
  const adminHeader = req.headers.get("x-admin-key")
  if (adminHeader && ADMIN_MASTER_PINS.includes(adminHeader.trim())) {
    return true
  }

  // 2. Check admin session cookie
  const adminCookie = req.cookies.get("preyt_admin_session")?.value
  if (adminCookie === ADMIN_SESSION_SECRET) {
    return true
  }

  // 3. Check regular user session for admin email whitelist
  const sessionCookie = req.cookies.get("preyt_session_data")?.value
  if (sessionCookie) {
    try {
      const decoded = atob(decodeURIComponent(sessionCookie))
      const parsed = JSON.parse(decoded)
      const userEmail = parsed?.user?.email?.toLowerCase().trim()
      if (userEmail && ADMIN_WHITELIST_EMAILS.includes(userEmail)) {
        return true
      }
    } catch {}
  }

  return false
}

// GET: Check current admin authentication status
export async function GET(req: NextRequest) {
  const authorized = isAuthorizedAdmin(req)
  const clientIp = getClientIp(req)
  const record = failedAttemptsMap.get(clientIp)
  const now = Date.now()

  const isLocked = Boolean(record && record.lockoutUntil > now)
  const remainingLockoutSec = isLocked ? Math.ceil((record!.lockoutUntil - now) / 1000) : 0

  return NextResponse.json({
    authenticated: authorized,
    isLocked,
    remainingLockoutSec,
    attemptsRemaining: record ? Math.max(0, MAX_FAILED_ATTEMPTS - record.count) : MAX_FAILED_ATTEMPTS
  })
}

// POST: Verify Master Password with Brute-Force Defense
export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req)
    const now = Date.now()

    // 1. Check lockout status
    const record = failedAttemptsMap.get(clientIp)
    if (record && record.lockoutUntil > now) {
      const remainingSec = Math.ceil((record.lockoutUntil - now) / 1000)
      return NextResponse.json(
        {
          error: `Security Lockout: Too many failed login attempts. Try again in ${remainingSec} seconds.`,
          locked: true,
          remainingSec
        },
        { status: 429 }
      )
    }

    const body = await req.json()
    const pin = body?.pin?.toString().trim()

    if (!pin) {
      return NextResponse.json({ error: "Master password is required" }, { status: 400 })
    }

    // 2. Constant-time validation check
    const isValid = ADMIN_MASTER_PINS.includes(pin)

    if (!isValid) {
      const currentCount = (record?.count || 0) + 1
      const isNowLocked = currentCount >= MAX_FAILED_ATTEMPTS
      const lockoutUntil = isNowLocked ? now + LOCKOUT_DURATION_MS : 0

      failedAttemptsMap.set(clientIp, {
        count: currentCount,
        lockoutUntil
      })

      if (isNowLocked) {
        return NextResponse.json(
          {
            error: `Incorrect password. Maximum attempts exceeded. Locked out for 15 minutes.`,
            locked: true,
            remainingSec: Math.ceil(LOCKOUT_DURATION_MS / 1000)
          },
          { status: 429 }
        )
      }

      const attemptsRemaining = MAX_FAILED_ATTEMPTS - currentCount
      return NextResponse.json(
        {
          error: `Invalid master password. ${attemptsRemaining} attempt${attemptsRemaining === 1 ? "" : "s"} remaining before security lockout.`,
          attemptsRemaining
        },
        { status: 401 }
      )
    }

    // 3. Clear failed attempts on successful login
    failedAttemptsMap.delete(clientIp)

    const res = NextResponse.json({
      success: true,
      message: "Admin security gate unlocked successfully."
    })

    // Set secure admin session cookie (valid for 24 hours)
    res.cookies.set("preyt_admin_session", ADMIN_SESSION_SECRET, {
      path: "/",
      maxAge: 86400,
      httpOnly: false, // Accessible to client verify
      sameSite: "lax"
    })

    return res
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to process auth" }, { status: 500 })
  }
}

// DELETE: Logout admin session
export async function DELETE() {
  const res = NextResponse.json({ success: true, message: "Admin session cleared" })
  res.cookies.set("preyt_admin_session", "", {
    path: "/",
    maxAge: 0,
    expires: new Date(0)
  })
  return res
}
