import { NextRequest, NextResponse } from "next/server"
import { getUserAudits, recordUserAudit, PersistedAuditRecord } from "@/lib/server/audit-store"
import { extractAuthenticatedUserId } from "@/lib/server/token-crypto"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function extractUserId(req: NextRequest): string | null {
  const token = req.cookies.get("preyt_token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/, "")
  const sessionData = req.cookies.get("preyt_session_data")?.value
  const explicitUserId = req.cookies.get("preyt_user_id")?.value

  const authenticatedId = extractAuthenticatedUserId(token, sessionData)
  if (authenticatedId) return authenticatedId

  if (explicitUserId && explicitUserId.startsWith("usr_")) {
    return explicitUserId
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
    if (!body || (!body.id && !body.title)) {
      return NextResponse.json({ error: "Invalid audit record payload" }, { status: 400 })
    }

    const auditRecord: PersistedAuditRecord = {
      ...body,
      id: body.id || `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: body.timestamp || Date.now(),
      score: typeof body.score === "number" ? body.score : 75,
      tier: body.tier || "B"
    }

    const saved = recordUserAudit(userId, auditRecord)
    return NextResponse.json({
      success: true,
      audit: saved
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to record audit" }, { status: 500 })
  }
}
