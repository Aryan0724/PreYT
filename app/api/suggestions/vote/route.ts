import { NextRequest, NextResponse } from "next/server"
import { applyVote } from "@/lib/suggestions-data"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { id, type, previousType } = body

    if (!id || !["up", "down", "clear"].includes(type)) {
      return NextResponse.json({ error: "Invalid voting payload" }, { status: 400 })
    }

    const res = applyVote(id, type, previousType)
    if (!res.success) {
      return NextResponse.json({ error: res.error || "Failed to record vote" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      suggestion: res.suggestion
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
