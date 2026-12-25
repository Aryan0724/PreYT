import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getUserAudits, recordUserAudit, type PersistedAuditRecord } from "@/lib/server/audit-store"
import { getPlanEntitlements, resolveRequestUser } from "@/lib/server/credits"
import { extractAuthenticatedUserId } from "@/lib/server/token-crypto"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const createHistorySchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().optional(),
  score: z.number().min(0).max(100).optional(),
  tier: z.string().trim().max(10).optional(),
  timestamp: z.number().optional(),
  status: z.enum(["READY", "NEEDS_IMPROVEMENT"]).optional(),
}).passthrough()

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
  const user = await resolveRequestUser(req)
  const ent = getPlanEntitlements(user?.plan_tier)

  let audits = getUserAudits(userId, limit)
  if (ent.historyDays !== null) {
    const cutoff = Date.now() - ent.historyDays * 86_400_000
    audits = audits.filter((a) => !a.timestamp || a.timestamp >= cutoff)
  }

  return NextResponse.json({
    success: true,
    userId,
    plan_tier: ent.tier,
    history_days: ent.historyDays,
    audits,
  })
}

export async function POST(req: NextRequest) {
  const userId = extractUserId(req)
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized: Valid session required" }, { status: 401 })
  }

  const parsed = await parseJsonBody(req, createHistorySchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    if (!body.id && !body.title) {
      return NextResponse.json({ error: "Invalid audit record payload" }, { status: 400 })
    }

    const auditRecord: PersistedAuditRecord = {
      ...body,
      title: body.title || "Untitled Video Package",
      id: body.id || `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: body.timestamp || Date.now(),
      score: typeof body.score === "number" ? body.score : 75,
      tier: body.tier || "B",
      status: body.status || (typeof body.score === "number" && body.score >= 75 ? "READY" : "NEEDS_IMPROVEMENT"),
    }

    const saved = recordUserAudit(userId, auditRecord)
    return NextResponse.json({
      success: true,
      audit: saved
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to record audit"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
