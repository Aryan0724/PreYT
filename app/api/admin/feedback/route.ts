import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdminSession } from "@/lib/server/admin-auth"
import { parseJsonBody } from "@/lib/server/validation"
import {
  clearAllFeedbackAsync,
  deleteFeedbackByIdAsync,
  getAllFeedbackAsync,
  getFeedbackSummary,
  updateFeedbackEntryAsync,
} from "@/lib/server/feedback-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const patchFeedbackSchema = z.object({
  id: z.string().trim().min(1, "Missing feedback ID"),
  status: z.enum(["new", "reviewed", "resolved"]).optional(),
  admin_notes: z.string().max(2000).optional(),
})

export async function GET(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const { items, backend } = await getAllFeedbackAsync()
  return NextResponse.json({
    success: true,
    storage_backend: backend,
    feedback: items,
    stats: getFeedbackSummary(items),
  })
}

export async function PATCH(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const parsed = await parseJsonBody(req, patchFeedbackSchema)
  if (!parsed.ok) return parsed.response

  try {
    const { id, status, admin_notes } = parsed.data
    const { entry: updated, backend } = await updateFeedbackEntryAsync(id, {
      status,
      admin_notes,
    })
    if (!updated) {
      return NextResponse.json({ error: "Feedback item not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      storage_backend: backend,
      feedback: updated,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update feedback"
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const { searchParams } = new URL(req.url)
  const clearAll = searchParams.get("clear_all") === "true"
  const id = searchParams.get("id")

  if (clearAll) {
    const backend = await clearAllFeedbackAsync()
    return NextResponse.json({
      success: true,
      storage_backend: backend,
      message: "All feedback cleared.",
    })
  }

  if (!id) {
    return NextResponse.json({ error: "Missing feedback ID" }, { status: 400 })
  }

  const backend = await deleteFeedbackByIdAsync(id)
  return NextResponse.json({ success: true, storage_backend: backend, id })
}
