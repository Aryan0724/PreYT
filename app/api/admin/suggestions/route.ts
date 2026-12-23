import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdminSession } from "@/lib/server/admin-auth"
import { parseJsonBody } from "@/lib/server/validation"
import { getAllSuggestions, saveAllSuggestions } from "@/lib/suggestions-data"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const patchSuggestionSchema = z.object({
  id: z.string().trim().min(1, "Missing suggestion ID"),
  status: z.enum(["under_review", "planned", "in_progress", "completed", "rejected"]).optional(),
  admin_notes: z.string().max(2000).optional(),
  is_featured: z.boolean().optional(),
  upvotes: z.number().int().min(0).optional(),
  downvotes: z.number().int().min(0).optional(),
})

// GET: Admin suggestions view
export async function GET(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const items = getAllSuggestions()
  return NextResponse.json({
    success: true,
    suggestions: items
  })
}

// PATCH: Update status, admin notes, upvotes/downvotes, or pin/feature
export async function PATCH(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const parsed = await parseJsonBody(req, patchSuggestionSchema)
  if (!parsed.ok) return parsed.response

  try {
    const { id, status, admin_notes, is_featured, upvotes, downvotes } = parsed.data

    const items = getAllSuggestions()
    const target = items.find(s => s.id === id)

    if (!target) {
      return NextResponse.json({ error: "Suggestion not found" }, { status: 404 })
    }

    if (status) {
      target.status = status
    }
    if (admin_notes !== undefined) {
      target.admin_notes = admin_notes
    }
    if (is_featured !== undefined) {
      target.is_featured = is_featured
    }
    if (typeof upvotes === "number") {
      target.upvotes = Math.max(0, upvotes)
      target.score = target.upvotes - target.downvotes
    }
    if (typeof downvotes === "number") {
      target.downvotes = Math.max(0, downvotes)
      target.score = target.upvotes - target.downvotes
    }

    target.updated_at = new Date().toISOString()
    saveAllSuggestions(items)

    return NextResponse.json({
      success: true,
      suggestion: target,
      message: `Suggestion "${target.title}" updated successfully.`
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update suggestion"
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

// DELETE: Remove a suggestion or clear all
export async function DELETE(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")
    const clearAll = searchParams.get("clear_all") === "true"

    if (clearAll) {
      saveAllSuggestions([])
      return NextResponse.json({
        success: true,
        message: "All suggestions cleared successfully."
      })
    }

    if (!id) {
      return NextResponse.json({ error: "Missing suggestion ID" }, { status: 400 })
    }

    let items = getAllSuggestions()
    const initialLen = items.length
    items = items.filter(s => s.id !== id)

    if (items.length === initialLen) {
      return NextResponse.json({ error: "Suggestion not found" }, { status: 404 })
    }

    saveAllSuggestions(items)

    return NextResponse.json({
      success: true,
      message: "Suggestion deleted successfully."
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
