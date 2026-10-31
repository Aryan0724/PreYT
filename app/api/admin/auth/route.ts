import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export const ADMIN_MASTER_PINS = [
  "preyt2026",
  "aryan2026",
  "aryan0724",
  "adminpreyt",
  process.env.ADMIN_SECRET_KEY || "preyt_master_admin_2026"
]

export const ADMIN_WHITELIST_EMAILS = [
  "aryantiwari0724@gmail.com",
  "admin@preyt.com",
  "aryan@integralgroups.in"
]

export const ADMIN_SESSION_SECRET = "preyt_adm_sec_token_99482_authenticated"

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
  return NextResponse.json({
    authenticated: authorized
  })
}

// POST: Verify PIN or Admin Passkey
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const pin = body?.pin?.toString().trim()

    if (!pin) {
      return NextResponse.json({ error: "PIN or passkey is required" }, { status: 400 })
    }

    const isValid = ADMIN_MASTER_PINS.includes(pin)
    if (!isValid) {
      return NextResponse.json({ error: "Invalid admin master PIN or passkey" }, { status: 401 })
    }

    const res = NextResponse.json({
      success: true,
      message: "Admin authentication successful"
    })

    // Set secure admin session cookie (valid for 24 hours)
    res.cookies.set("preyt_admin_session", ADMIN_SESSION_SECRET, {
      path: "/",
      maxAge: 86400,
      httpOnly: false, // Accessible to admin client verify
      sameSite: "lax"
    })

    return res
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to process auth" }, { status: 500 })
  }
}

// DELETE: Logout admin
export async function DELETE() {
  const res = NextResponse.json({ success: true, message: "Admin session cleared" })
  res.cookies.set("preyt_admin_session", "", {
    path: "/",
    maxAge: 0,
    expires: new Date(0)
  })
  return res
}
