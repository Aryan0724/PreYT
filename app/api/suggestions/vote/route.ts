import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { applyVote } from "@/lib/suggestions-data"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const voteSchema = z.object({
  id: z.string().trim().min(1, "Invalid voting payload"),
  type: z.enum(["up", "down", "clear"]).optional(),
  vote_type: z.enum(["up", "down", "clear"]).optional(),
  vote: z.enum(["up", "down", "clear"]).optional(),
  previousType: z.enum(["up", "down"]).optional(),
  previous_type: z.enum(["up", "down"]).optional(),
})

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, voteSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const id = body.id
    const type = body.type || body.vote_type || body.vote
    const previousType = body.previousType || body.previous_type

    if (!type) {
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
