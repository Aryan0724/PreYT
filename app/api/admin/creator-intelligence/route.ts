import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdminSession } from "@/lib/server/admin-auth"
import {
  deletePublicCreatorReport,
  getPublicCreatorReport,
  listPublicCreatorReports,
} from "@/lib/server/creator-intelligence-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

const deleteSchema = z.object({
  id: z.string().trim().min(1, "Report ID is required.").max(160),
})

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
}

export async function GET(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const reportId = req.nextUrl.searchParams.get("id")?.trim()
  if (reportId) {
    const report = getPublicCreatorReport(reportId, true)
    if (!report) {
      return NextResponse.json(
        { error: "Creator Intelligence report not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      )
    }
    return NextResponse.json(
      { success: true, report },
      { headers: NO_STORE_HEADERS }
    )
  }

  const reports = listPublicCreatorReports()
  return NextResponse.json(
    {
      success: true,
      total: reports.length,
      reports,
    },
    { headers: NO_STORE_HEADERS }
  )
}

export async function DELETE(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    )
  }

  const parsed = deleteSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid report ID." },
      { status: 400, headers: NO_STORE_HEADERS }
    )
  }

  const deleted = deletePublicCreatorReport(parsed.data.id)
  if (!deleted) {
    return NextResponse.json(
      { error: "Report not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    )
  }

  return NextResponse.json(
    { success: true, deleted: true, id: parsed.data.id },
    { headers: NO_STORE_HEADERS }
  )
}
