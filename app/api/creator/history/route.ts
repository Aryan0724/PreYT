import { NextRequest, NextResponse } from "next/server"
import { getUserAudits, recordUserAudit, PersistedAuditRecord } from "@/lib/server/audit-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function extractUserId(req: NextRequest): string | null {
  // 1. Try explicit user ID cookie
  const userIdCookie = req.cookies.get("preyt_user_id")?.value
  if (userIdCookie && userIdCookie.startsWith("usr_")) {
    return userIdCookie
  }

  // 2. Try preyt_token (e.g. preyt_tok_usr_xxx_timestamp or preyt_g_usr_xxx_timestamp)
  const token = req.cookies.get("preyt_token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/, "")
  if (token) {
    if (token.startsWith("preyt_tok_") || token.startsWith("preyt_g_")) {
      const parts = token.split("_")
      if (parts.length >= 4) {
        // Extracts the full userId part (e.g., usr_userA from preyt_tok_usr_userA_1793...)
        return parts.slice(2, parts.length - 1).join("_")
      }
    }
    // 3. Try session data cookie
    const sessionCookie = req.cookies.get("preyt_session_data")?.value
    if (sessionCookie) {
      try {
        const decoded = JSON.parse(Buffer.from(decodeURIComponent(sessionCookie), "base64").toString("utf-8"))
        if (decoded?.user?.id) return decoded.user.id
      } catch (_) {}
    }
  }

  return null
}

export async function GET(req: NextRequest) {
  const userId = extractUserId(req)
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized: Valid session required" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const limit = Math.min(parseInt(searchParams.get("limit") || "10", 10), 50)

  const audits = getUserAudits(userId, limit)
  return NextResponse.json({
    success: true,
    userId,
    audits
  })
}

export async function POST(req: NextRequest) {
  const userId = extractUserId(req)
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized: Valid session required" }, { status: 401 })
  }

  try {
    const body = await req.json()
    if (!body || !body.id) {
      return NextResponse.json({ error: "Invalid audit record payload" }, { status: 400 })
    }

    const saved = recordUserAudit(userId, body)
    return NextResponse.json({
      success: true,
      audit: saved
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to record audit" }, { status: 500 })
  }
}
