import { NextRequest, NextResponse } from "next/server"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"
import {
  deleteFeedbackById,
  getAllFeedback,
  getFeedbackSummary,
  saveAllFeedback,
  updateFeedbackEntry,
} from "@/lib/server/feedback-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  const items = getAllFeedback()
  return NextResponse.json({
    success: true,
    feedback: items,
    stats: getFeedbackSummary(items),
  })
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  try {
    const body = await req.json().catch(() => ({}))
    const { id, status, admin_notes } = body

    if (!id) {
      return NextResponse.json({ error: "Missing feedback ID" }, { status: 400 })
    }

    const updated = updateFeedbackEntry(id, { status, admin_notes })
    if (!updated) {
      return NextResponse.json({ error: "Feedback item not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, feedback: updated })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const clearAll = searchParams.get("clear_all") === "true"
  const id = searchParams.get("id")

  if (clearAll) {
    saveAllFeedback([])
    return NextResponse.json({ success: true, message: "All feedback cleared." })
  }

  if (!id) {
    return NextResponse.json({ error: "Missing feedback ID" }, { status: 400 })
  }

  deleteFeedbackById(id)
  return NextResponse.json({ success: true, id })
}
