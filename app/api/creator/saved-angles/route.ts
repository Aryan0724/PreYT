import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { resolveRequestUser } from "@/lib/server/credits"
import { updateRegisteredUser, type SavedAngleRecord } from "@/lib/server/user-store"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const statusEnum = z.enum(["idea", "scripted", "audited", "published", "winner"])

const createAngleSchema = z.object({
  title: z.string().trim().min(2).max(160),
  thumbText: z.string().trim().max(60).optional(),
  hook10s: z.string().trim().max(600).optional(),
  sourceTitle: z.string().trim().max(220).optional(),
  sourceChannel: z.string().trim().max(120).optional(),
  sourceVideoId: z.string().trim().max(32).optional(),
  sourceThumbUrl: z.string().trim().max(500).optional(),
  outlierRatio: z.number().min(0).max(1000).optional(),
  niche: z.string().trim().max(80).default("General"),
  folder: z.string().trim().max(60).optional(),
  status: statusEnum.optional(),
  notes: z.string().trim().max(600).optional(),
})

const patchAngleSchema = z.object({
  id: z.string().trim().min(1),
  folder: z.string().trim().max(60).optional(),
  status: statusEnum.optional(),
  notes: z.string().trim().max(600).optional(),
  title: z.string().trim().min(2).max(160).optional(),
})

export async function GET(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return NextResponse.json(
    { success: true, angles: user.saved_angles || [] },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  )
}

export async function POST(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Sign in to sync saved angles across devices." }, { status: 401 })
  }

  const parsed = await parseJsonBody(req, createAngleSchema)
  if (!parsed.ok) return parsed.response

  const data = parsed.data
  const existing = user.saved_angles || []
  const normTitle = data.title.trim().toLowerCase()
  const filtered = existing.filter((x) => x.title.trim().toLowerCase() !== normTitle)

  const record: SavedAngleRecord = {
    id: `ang_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: data.title,
    thumbText: data.thumbText,
    hook10s: data.hook10s,
    sourceTitle: data.sourceTitle,
    sourceChannel: data.sourceChannel,
    sourceVideoId: data.sourceVideoId,
    sourceThumbUrl: data.sourceThumbUrl,
    outlierRatio: data.outlierRatio,
    niche: data.niche || "General",
    folder: data.folder || "General",
    status: data.status || "idea",
    notes: data.notes,
    savedAt: new Date().toISOString(),
  }

  const nextList = [record, ...filtered].slice(0, 100)
  updateRegisteredUser(user.email || user.id, { saved_angles: nextList })

  return NextResponse.json({ success: true, angle: record, angles: nextList })
}

export async function PATCH(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const parsed = await parseJsonBody(req, patchAngleSchema)
  if (!parsed.ok) return parsed.response

  const { id, folder, status, notes, title } = parsed.data
  const existing = user.saved_angles || []
  let found = false
  const nextList = existing.map((item) => {
    if (item.id !== id) return item
    found = true
    return {
      ...item,
      ...(folder !== undefined ? { folder } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(title !== undefined ? { title } : {}),
    }
  })

  if (!found) {
    return NextResponse.json({ error: "Angle not found" }, { status: 404 })
  }

  updateRegisteredUser(user.email || user.id, { saved_angles: nextList })
  return NextResponse.json({ success: true, angles: nextList })
}

export async function DELETE(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const id = (searchParams.get("id") || "").trim()
  if (!id) {
    return NextResponse.json({ error: "Missing angle id" }, { status: 400 })
  }

  const nextList = (user.saved_angles || []).filter((x) => x.id !== id)
  updateRegisteredUser(user.email || user.id, { saved_angles: nextList })
  return NextResponse.json({ success: true, angles: nextList })
}
