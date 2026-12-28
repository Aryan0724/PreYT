import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { callGeminiJson } from "@/lib/server/gemini-json"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { clampMobileTitle } from "@/lib/angle-insights"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const diagnoseSchema = z.object({
  mode: z.enum(["competitor", "outlier", "mistake"]).default("competitor"),
  sourceTitle: z.string().trim().min(2).max(240),
  sourceChannel: z.string().trim().max(120).optional(),
  videoId: z.string().trim().max(32).optional(),
  outlierRatio: z.number().optional(),
  views: z.union([z.number(), z.string()]).optional(),
  niche: z.string().trim().max(80).default("General"),
  userChannel: z
    .object({
      title: z.string().optional(),
      medianViews: z.number().optional(),
      winningPattern: z.string().optional(),
      subscriberCount: z.union([z.number(), z.string()]).optional(),
    })
    .optional(),
})

interface GeminiAngleDiagnosis {
  headline_verdict: string
  why_it_worked_or_failed: string
  copy_this: string
  skip_this: string
  thumb_title_synergy: string
  weak_spots: string[]
  angles: Array<{
    label: "Curiosity Gap" | "Contrarian / Stakes" | "Specific Proof"
    title: string
    thumb_text: string
    hook_15s: string
    why_it_beats_original: string
  }>
}

const ANGLE_CACHE = new Map<string, { expiresAt: number; payload: Record<string, unknown> }>()

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = diagnoseSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid diagnose-angle request", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const input = parsed.data
  const cacheKey = `${input.mode}:${input.videoId || input.sourceTitle.toLowerCase()}:${input.userChannel?.title || ""}:${input.niche}`
  const hit = ANGLE_CACHE.get(cacheKey)
  if (hit && hit.expiresAt > Date.now()) {
    return NextResponse.json(hit.payload, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    })
  }

  // Enrich with real video description & top viewer comments when videoId exists
  let descriptionSnippet = ""
  let topComments: string[] = []
  let realViews = input.views
  if (input.videoId) {
    const [vidRes, comRes] = await Promise.all([
      fetchProtectedYouTubeApi({
        endpoint: "videos",
        params: {
          part: "snippet,statistics",
          id: input.videoId,
          fields: "items(snippet(description,title),statistics(viewCount,likeCount,commentCount))",
        },
        costUnits: 1,
        ttlSeconds: 1200,
      }).catch(() => null),
      fetchProtectedYouTubeApi({
        endpoint: "commentThreads",
        params: {
          part: "snippet",
          videoId: input.videoId,
          order: "relevance",
          maxResults: "15",
          textFormat: "plainText",
          fields: "items(snippet/topLevelComment/snippet/textDisplay)",
        },
        costUnits: 1,
        ttlSeconds: 1200,
      }).catch(() => null),
    ])
    const item = vidRes?.data?.items?.[0]
    if (item) {
      descriptionSnippet = String(item.snippet?.description || "").slice(0, 700)
      if (!realViews && item.statistics?.viewCount) {
        realViews = Number(item.statistics.viewCount)
      }
    }
    topComments = (comRes?.data?.items || [])
      .map((c: any) => String(c?.snippet?.topLevelComment?.snippet?.textDisplay || "").replace(/\s+/g, " ").trim())
      .filter((t: string) => t.length >= 16 && t.length <= 220)
      .slice(0, 8)
  }

  const userContext = input.userChannel?.title
    ? `USER'S CONNECTED CHANNEL: "${input.userChannel.title}" (${input.userChannel.subscriberCount || "?"} subs, median ${input.userChannel.medianViews?.toLocaleString() || "?"} views/video).${input.userChannel.winningPattern ? ` Known winning pattern: ${input.userChannel.winningPattern}` : ""}`
    : `USER'S CHANNEL: Creating in the "${input.niche}" niche.`

  const prompt = `You are a blunt, expert YouTube packaging strategist diagnosing a real video so a creator learns WHY it worked (or failed) and gets BETTER original angles to beat it.

MODE: ${input.mode === "mistake" ? "MISTAKE TO AVOID (diagnose what went wrong and fix it)" : "WINNING OUTLIER / COMPETITOR (diagnose the real mechanism and build sharper original angles)"}
TARGET VIDEO TITLE: "${input.sourceTitle}"
TARGET CHANNEL: ${input.sourceChannel || "Competitor"}
NICHE: ${input.niche}
PERFORMANCE: ${input.outlierRatio ? `${input.outlierRatio.toFixed(1)}× channel average` : "unknown"} | Views: ${realViews ?? "unknown"}
DESCRIPTION EXCERPT:
${descriptionSnippet || "(none)"}
REAL VIEWER COMMENTS:
${topComments.map((c) => `- ${c}`).join("\n") || "(none)"}
${userContext}

Strict rules:
- NO generic filler like "create curiosity", "use a strong hook", "Ultimate Guide", "Complete Guide", "for Beginners", "in 2026".
- Quote or reference the EXACT words/mechanism in "${input.sourceTitle}" and real comments if present.
- Every angle title MUST be <= 52 characters, completely original (do NOT copy the competitor title), and punchy on mobile phones.
- Every thumb_text MUST be 2-4 bold words that do NOT repeat the title verbatim.
- hook_15s MUST be a real, speakable first-15-second opening line (not instructions like "start with a question").

Return ONLY valid JSON:
{
  "headline_verdict": "1 blunt sentence summarizing the real takeaway from this video",
  "why_it_worked_or_failed": "2 concrete sentences referencing the exact title wording, viewer psychology, and tension (or flaw if mistake mode)",
  "copy_this": "The exact reusable mechanism to borrow",
  "skip_this": "The exact part NOT to copy (e.g., bloated pipe suffix, slow setup, too-broad topic)",
  "thumb_title_synergy": "1 concrete sentence on the visual thumbnail pairing that makes this title clickable",
  "weak_spots": ["real flaw or missed angle #1", "real flaw or unanswered viewer question #2"],
  "angles": [
    {
      "label": "Curiosity Gap",
      "title": "<= 52 char original mobile-safe title",
      "thumb_text": "2-4 BOLD WORDS",
      "hook_15s": "Exact speakable 15-second opening script",
      "why_it_beats_original": "1 short concrete sentence"
    },
    {
      "label": "Contrarian / Stakes",
      "title": "<= 52 char original mobile-safe title",
      "thumb_text": "2-4 BOLD WORDS",
      "hook_15s": "Exact speakable 15-second opening script",
      "why_it_beats_original": "1 short concrete sentence"
    },
    {
      "label": "Specific Proof",
      "title": "<= 52 char original mobile-safe title",
      "thumb_text": "2-4 BOLD WORDS",
      "hook_15s": "Exact speakable 15-second opening script",
      "why_it_beats_original": "1 short concrete sentence"
    }
  ]
}`

  const ai = await callGeminiJson<GeminiAngleDiagnosis>({
    prompt,
    temperature: 0.4,
    timeoutMs: 26000,
    perAttemptTimeoutMs: 18000,
  })

  if (!ai.ok) {
    return NextResponse.json(
      {
        success: false,
        aiPowered: false,
        error: ai.error,
        reason: ai.reason,
      },
      { status: ai.reason === "missing_key" ? 503 : 502 }
    )
  }

  const normalized = {
    success: true,
    aiPowered: true,
    aiModel: ai.model,
    diagnosis: {
      headlineVerdict: String(ai.data.headline_verdict || ""),
      whyItWorkedOrFailed: String(ai.data.why_it_worked_or_failed || ""),
      copyThis: String(ai.data.copy_this || ""),
      skipThis: String(ai.data.skip_this || ""),
      thumbTitleSynergy: String(ai.data.thumb_title_synergy || ""),
      weakSpots: Array.isArray(ai.data.weak_spots)
        ? ai.data.weak_spots.slice(0, 3).map((w) => String(w))
        : [],
      angles: Array.isArray(ai.data.angles)
        ? ai.data.angles.slice(0, 3).map((a, idx) => ({
            id: `ai_${idx}`,
            label:
              a.label ||
              (idx === 0 ? "Curiosity Gap" : idx === 1 ? "Contrarian / Stakes" : "Specific Proof"),
            title: clampMobileTitle(String(a.title || ""), 52),
            thumbText: String(a.thumb_text || "KEY TWIST")
              .split(/\s+/)
              .slice(0, 4)
              .join(" ")
              .toUpperCase(),
            hook10s: String(a.hook_15s || ""),
            whyItWorks: String(a.why_it_beats_original || ""),
          }))
        : [],
    },
  }

  ANGLE_CACHE.set(cacheKey, {
    expiresAt: Date.now() + 30 * 60 * 1000,
    payload: normalized,
  })

  return NextResponse.json(normalized, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  })
}
