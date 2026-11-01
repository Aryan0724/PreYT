import { NextRequest, NextResponse } from "next/server"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"
import { getAllSuggestions, saveAllSuggestions } from "@/lib/suggestions-data"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// GET: Admin suggestions view
export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  const items = getAllSuggestions()
  return NextResponse.json({
    success: true,
    suggestions: items
  })
}

// PATCH: Update status, admin notes, upvotes/downvotes, or pin/feature
export async function PATCH(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  try {
    const body = await req.json().catch(() => ({}))
    const { id, status, admin_notes, is_featured, upvotes, downvotes } = body

    if (!id) {
      return NextResponse.json({ error: "Missing suggestion ID" }, { status: 400 })
    }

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
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

// DELETE: Remove a suggestion or clear all
export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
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
