import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { resolveRequestUser } from "@/lib/server/credits"
import { updateRegisteredUser } from "@/lib/server/user-store"
import { callGeminiJson } from "@/lib/server/gemini-json"
import { clampMobileTitle } from "@/lib/angle-insights"
import { parseJsonBody } from "@/lib/server/validation"
import {
  classifyStudioReachRows,
  parseYouTubeStudioCsv,
  type StudioReachRow,
} from "@/lib/server/studio-reach-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_CSV_BYTES = 5 * 1024 * 1024

const studioReachCsvSchema = z.object({
  csv: z
    .string()
    .trim()
    .min(1, "CSV content is empty.")
    .max(MAX_CSV_BYTES, "CSV content must be under 5MB."),
})

interface GeminiReachPrescriptions {
  overall_summary: string
  prescriptions: Array<{
    videoId: string
    diagnosis: string
    action: string
    rewritten_title?: string
    thumb_text?: string
  }>
}

async function generateReachPrescriptions(rows: StudioReachRow[], channelName: string) {
  const priority = [
    ...rows.filter((r) => r.quadrant === "packaging_fix").sort((a, b) => b.impressions - a.impressions),
    ...rows.filter((r) => r.quadrant === "clickbait_mismatch"),
    ...rows.filter((r) => r.quadrant === "distribution_or_hook"),
  ].slice(0, 6)

  if (priority.length === 0) return { aiPowered: false, rows, overallSummary: null }

  const listText = priority
    .map(
      (r) =>
        `- videoId: "${r.videoId}" | quadrant: ${r.quadrant} | title: "${r.title}" | impressions: ${r.impressions} | CTR: ${r.ctr}% | views: ${r.views} | AVD: ${r.avgViewDurationSec ? `${r.avgViewDurationSec}s` : "unknown"}`
    )
    .join("\n")

  const prompt = `You are a blunt, data-driven YouTube Studio strategist reading REAL Impressions, CTR, and AVD metrics for "${channelName}".
Each video has already been classified into a diagnostic quadrant:
- packaging_fix = HIGH impressions + LOW CTR (thumbnail/title failed the click test!)
- clickbait_mismatch = HIGH CTR + LOW AVD (packaging over-promised what the first 30s delivered!)
- distribution_or_hook = LOW impressions + HIGH CTR (good packaging, narrow topic or slow retention)

VIDEOS TO DIAGNOSE:
${listText}

Rules:
- Cite the ACTUAL impressions, CTR %, and AVD numbers in each diagnosis.
- For packaging_fix videos, give a sharper rewritten_title (<= 52 chars, zero AI slop) and 2-4 BOLD WORDS thumb_text that does NOT repeat the title.
- For clickbait_mismatch videos, tell them EXACTLY how to align the first 30s or tone down the title promise.
- For distribution_or_hook videos, give a broader, higher-demand title angle.

Return ONLY valid JSON:
{
  "overall_summary": "2 sharp sentences summarizing what the real CTR + Impressions data says to fix first.",
  "prescriptions": [
    {
      "videoId": "exact videoId",
      "diagnosis": "1 crisp sentence citing real impressions/CTR/AVD",
      "action": "1 concrete step telling the creator exactly what to change",
      "rewritten_title": "optional <= 52 char title",
      "thumb_text": "optional 2-4 BOLD WORDS"
    }
  ]
}`

  const ai = await callGeminiJson<GeminiReachPrescriptions>({
    prompt,
    temperature: 0.35,
    timeoutMs: 28000,
    perAttemptTimeoutMs: 20000,
  })

  if (!ai.ok) {
    return { aiPowered: false, rows, overallSummary: null, aiError: ai.error }
  }

  const rxMap = new Map<string, GeminiReachPrescriptions["prescriptions"][number]>()
  for (const p of ai.data.prescriptions || []) {
    if (p?.videoId) rxMap.set(String(p.videoId), p)
  }

  const enriched = rows.map((r) => {
    const p = rxMap.get(r.videoId)
    if (!p) return r
    return {
      ...r,
      prescription: {
        diagnosis: String(p.diagnosis || ""),
        action: String(p.action || ""),
        rewrittenTitle: p.rewritten_title ? clampMobileTitle(String(p.rewritten_title), 52) : undefined,
        thumbText: p.thumb_text
          ? String(p.thumb_text).split(/\s+/).slice(0, 4).join(" ").toUpperCase()
          : undefined,
      },
    }
  })

  return {
    aiPowered: true,
    aiModel: ai.model,
    overallSummary: ai.data.overall_summary || null,
    rows: enriched,
  }
}

export async function GET(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const stored = (user.studio_reach_metrics || []) as unknown as StudioReachRow[]
  const classified = stored.length > 0 ? classifyStudioReachRows(stored) : null

  return NextResponse.json(
    {
      success: true,
      hasData: stored.length > 0,
      updatedAt: user.studio_reach_updated_at || null,
      reporting: {
        jobId: user.reporting_job_id || null,
        hasRefreshToken: Boolean(user.google_refresh_token_enc),
        lastSyncedAt: user.reporting_last_synced_at || null,
      },
      summary: classified?.summary || null,
      rows: classified?.rows || [],
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  )
}

export async function POST(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to import YouTube Studio metrics." },
      { status: 401 }
    )
  }

  let csvText = ""
  const contentType = req.headers.get("content-type") || ""
  if (contentType.includes("multipart/form-data")) {
    let formData: FormData
    try {
      formData = await req.formData()
    } catch {
      return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 })
    }
    const file = formData.get("file")
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing CSV file upload." }, { status: 400 })
    }
    if (file.size > MAX_CSV_BYTES) {
      return NextResponse.json({ error: "CSV file must be under 5MB." }, { status: 400 })
    }
    csvText = await file.text()
  } else {
    const parsed = await parseJsonBody(req, studioReachCsvSchema)
    if (!parsed.ok) return parsed.response
    csvText = parsed.data.csv
  }

  if (!csvText.trim()) {
    return NextResponse.json({ error: "CSV content is empty." }, { status: 400 })
  }

  const parsedRows = parseYouTubeStudioCsv(csvText)
  if (parsedRows.length === 0) {
    return NextResponse.json(
      {
        error:
          "Could not find Impressions or CTR columns in this CSV. Export from YouTube Studio → Analytics → Content → Export (Table data.csv).",
      },
      { status: 400 }
    )
  }

  const classified = classifyStudioReachRows(parsedRows.slice(0, 60))
  const channelName = user.connected_channel?.name || user.full_name || "Your Channel"
  const rx = await generateReachPrescriptions(classified.rows, channelName)
  const now = new Date().toISOString()

  updateRegisteredUser(user.email || user.id, {
    studio_reach_metrics: rx.rows as unknown as Array<Record<string, unknown>>,
    studio_reach_updated_at: now,
  })

  return NextResponse.json({
    success: true,
    importedCount: rx.rows.length,
    updatedAt: now,
    aiPowered: rx.aiPowered,
    overallSummary: rx.overallSummary,
    summary: classified.summary,
    rows: rx.rows,
  })
}

export async function DELETE(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  updateRegisteredUser(user.email || user.id, {
    studio_reach_metrics: [],
    studio_reach_updated_at: "",
  })
  return NextResponse.json({ success: true })
}
