import { NextRequest, NextResponse } from "next/server"
import { getAllSuggestions, saveAllSuggestions } from "@/lib/suggestions-data"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { id, type, previousType } = body // type: 'up' | 'down' | 'clear', previousType: 'up' | 'down' | null

    if (!id || !["up", "down", "clear"].includes(type)) {
      return NextResponse.json({ error: "Invalid voting payload" }, { status: 400 })
    }

    const items = getAllSuggestions()
    const target = items.find(s => s.id === id)

    if (!target) {
      return NextResponse.json({ error: "Suggestion not found" }, { status: 404 })
    }

    // Revert previous vote if exists
    if (previousType === "up") {
      target.upvotes = Math.max(0, target.upvotes - 1)
    } else if (previousType === "down") {
      target.downvotes = Math.max(0, target.downvotes - 1)
    }

    // Apply new vote
    if (type === "up") {
      target.upvotes += 1
    } else if (type === "down") {
      target.downvotes += 1
    }

    target.score = target.upvotes - target.downvotes
    target.updated_at = new Date().toISOString()

    saveAllSuggestions(items)

    return NextResponse.json({
      success: true,
      suggestion: target
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
