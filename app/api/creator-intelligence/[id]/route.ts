import { NextRequest, NextResponse } from "next/server"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const report = getPublicCreatorReport(decodeURIComponent(id || ""), true)
  if (!report) {
    return NextResponse.json(
      { error: "Creator Intelligence report not found." },
      { status: 404 }
    )
  }

  // Strictly public data only — never exposes private user IDs or Studio analytics
  return NextResponse.json(
    { success: true, report },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  )
}
