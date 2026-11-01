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

// PATCH: Update status, admin notes, or pin/feature
export async function PATCH(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  try {
    const body = await req.json().catch(() => ({}))
    const { id, status, admin_notes, is_featured } = body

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

// DELETE: Remove a suggestion
export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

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
