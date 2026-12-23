import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getAllSuggestions, saveAllSuggestions, FeatureSuggestion } from "@/lib/suggestions-data"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const createSuggestionSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters long.").max(200),
  description: z.string().trim().min(15, "Please provide a description of at least 15 characters.").max(3000),
  category: z.enum(["General", "Transcript & Retention", "Thumbnail Forensics", "Mobile Simulator", "Creator Radar", "A/B Lab"]).optional(),
  author_name: z.string().trim().max(80).optional(),
  author_channel: z.string().trim().max(120).optional(),
  author_email: z.string().trim().max(160).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get("category")
    const status = searchParams.get("status")
    const sort = searchParams.get("sort") || "top"

    let items = getAllSuggestions()

    if (category && category !== "all") {
      items = items.filter(s => s.category.toLowerCase() === category.toLowerCase())
    }

    if (status && status !== "all") {
      items = items.filter(s => s.status.toLowerCase() === status.toLowerCase())
    }

    // Sorting
    if (sort === "top") {
      items.sort((a, b) => b.score - a.score)
    } else if (sort === "newest") {
      items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    } else if (sort === "planned") {
      items.sort((a, b) => {
        const priority: Record<string, number> = { in_progress: 1, planned: 2, under_review: 3, completed: 4, rejected: 5 }
        return (priority[a.status] || 99) - (priority[b.status] || 99)
      })
    }

    return NextResponse.json({
      success: true,
      suggestions: items,
      total: items.length
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, createSuggestionSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const title = body.title
    const description = body.description
    const category = body.category || "General"
    const authorName = body.author_name || "Creator"
    const authorChannel = body.author_channel || ""
    const authorEmail = body.author_email || ""

    const current = getAllSuggestions()

    const newSuggestion: FeatureSuggestion = {
      id: `sug_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title,
      description,
      category,
      status: "under_review",
      upvotes: 1,
      downvotes: 0,
      score: 1,
      author_name: authorName,
      author_channel: authorChannel || undefined,
      author_email: authorEmail || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    current.unshift(newSuggestion)
    saveAllSuggestions(current)

    return NextResponse.json({
      success: true,
      suggestion: newSuggestion,
      message: "Suggestion submitted successfully!"
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
