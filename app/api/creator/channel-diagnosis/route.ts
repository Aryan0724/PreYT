import { NextRequest, NextResponse } from "next/server"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { callGeminiJson } from "@/lib/server/gemini-json"
import { clampMobileTitle } from "@/lib/angle-insights"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

interface UploadStat {
  videoId: string
  title: string
  thumbnailUrl: string
  publishedAt: string
  viewCount: number
  likeCount: number
  commentCount: number
  duration: string
  engagementRate: number
  performanceRatio: number
}

interface GeminiChannelDiagnosis {
  channel_dna_summary: string
  winning_pattern: string
  biggest_leak: string
  next_video_formula: string
  best_title_range: string
  rescue_notes: Array<{
    videoId: string
    why_it_missed: string
    rewritten_title: string
    thumb_text: string
    expected_lift_note: string
  }>
}

const DIAGNOSIS_CACHE = new Map<string, { expiresAt: number; payload: Record<string, unknown> }>()
const CACHE_TTL_MS = 30 * 60 * 1000

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid]
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(Math.round(n))
}

function daysBetweenUploads(dates: string[]): number | null {
  if (dates.length < 2) return null
  const ts = dates
    .map((d) => new Date(d).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => b - a)
  if (ts.length < 2) return null
  const gaps: number[] = []
  for (let i = 0; i < ts.length - 1; i++) {
    const diffDays = (ts[i] - ts[i + 1]) / 86_400_000
    if (diffDays > 0 && diffDays < 180) gaps.push(diffDays)
  }
  if (gaps.length === 0) return null
  return Math.round((gaps.reduce((a, b) => a + b, 0) / gaps.length) * 10) / 10
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const playlistId = (searchParams.get("playlistId") || "").trim()
  const channelTitle = (searchParams.get("title") || "Creator").trim()
  const handle = (searchParams.get("handle") || "").trim()
  const niche = (searchParams.get("niche") || "General").trim()
  const refresh = searchParams.get("refresh") === "1"

  if (!playlistId) {
    return NextResponse.json(
      { error: "Connect a YouTube channel with an uploads playlist to calibrate." },
      { status: 400 }
    )
  }

  const cacheKey = `${playlistId}:${niche.toLowerCase()}`
  const hit = DIAGNOSIS_CACHE.get(cacheKey)
  if (!refresh && hit && hit.expiresAt > Date.now()) {
    return NextResponse.json(hit.payload, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    })
  }

  try {
    // 1. Pull real last 16 uploads
    const plRes = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: {
        part: "snippet,contentDetails",
        playlistId,
        maxResults: "16",
        fields: "items(contentDetails/videoId,snippet(title,publishedAt,thumbnails))",
      },
      costUnits: 1,
      ttlSeconds: 300,
      forceRefresh: refresh,
    })

    const rawItems = (plRes.data?.items || []).filter((it: any) => {
      const t = String(it?.snippet?.title || "").trim()
      return t !== "Private video" && t !== "Deleted video" && Boolean(it?.contentDetails?.videoId)
    })

    const videoIds: string[] = rawItems.map((it: any) => String(it.contentDetails.videoId))
    if (videoIds.length === 0) {
      return NextResponse.json({
        success: true,
        calibration: null,
        message: "No public uploads found on this channel yet.",
      })
    }

    // 2. Batch fetch real stats
    const statsRes = await fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "statistics,contentDetails,snippet",
        id: videoIds.join(","),
        fields:
          "items(id,snippet(title,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))",
      },
      costUnits: 1,
      ttlSeconds: 300,
      forceRefresh: refresh,
    })

    const statsMap = new Map<string, any>()
    for (const item of statsRes.data?.items || []) {
      statsMap.set(String(item.id), item)
    }

    const uploads: UploadStat[] = rawItems
      .map((it: any) => {
        const id = String(it.contentDetails.videoId)
        const s = statsMap.get(id)
        const sn = s?.snippet || it.snippet || {}
        const st = s?.statistics || {}
        const viewCount = parseInt(st.viewCount || "0", 10)
        const likeCount = parseInt(st.likeCount || "0", 10)
        const commentCount = parseInt(st.commentCount || "0", 10)
        return {
          videoId: id,
          title: String(sn.title || "Untitled"),
          thumbnailUrl:
            sn.thumbnails?.maxres?.url ||
            sn.thumbnails?.high?.url ||
            sn.thumbnails?.medium?.url ||
            `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          publishedAt: String(sn.publishedAt || ""),
          viewCount,
          likeCount,
          commentCount,
          duration: String(s?.contentDetails?.duration || ""),
          engagementRate:
            viewCount > 0 ? Math.round(((likeCount + commentCount) / viewCount) * 1000) / 10 : 0,
          performanceRatio: 1,
        }
      })
      .filter((u: UploadStat) => u.title.length > 0)

    const nonZeroViews = uploads.map((u) => u.viewCount).filter((v) => v > 0)
    const medianViews = median(nonZeroViews.length >= 2 ? nonZeroViews : uploads.map((u) => u.viewCount))
    const avgViews =
      nonZeroViews.length > 0
        ? Math.round(nonZeroViews.reduce((a, b) => a + b, 0) / nonZeroViews.length)
        : 0

    for (const u of uploads) {
      u.performanceRatio =
        medianViews > 0 ? Math.round((u.viewCount / medianViews) * 100) / 100 : 1
    }

    const sortedBest = [...uploads].sort((a, b) => b.performanceRatio - a.performanceRatio)
    const split = Math.max(1, Math.min(4, Math.floor(uploads.length / 2)))
    const winners = sortedBest.slice(0, split)
    const winnerIds = new Set(winners.map((w) => w.videoId))
    const underperformers = [...uploads]
      .filter((u) => !winnerIds.has(u.videoId))
      .sort((a, b) => a.performanceRatio - b.performanceRatio)
      .slice(0, split)

    const avgLen = (arr: UploadStat[]) =>
      arr.length ? Math.round(arr.reduce((s, u) => s + u.title.length, 0) / arr.length) : 0
    const avgEng = (arr: UploadStat[]) =>
      arr.length
        ? Math.round((arr.reduce((s, u) => s + u.engagementRate, 0) / arr.length) * 10) / 10
        : 0

    const baseline = {
      videosAnalyzed: uploads.length,
      medianViews,
      avgViews,
      outlierThreshold2x: medianViews * 2,
      avgWinnerTitleLen: avgLen(winners),
      avgLoserTitleLen: avgLen(underperformers),
      avgWinnerEngagement: avgEng(winners),
      avgLoserEngagement: avgEng(underperformers),
      avgDaysBetweenUploads: daysBetweenUploads(uploads.map((u) => u.publishedAt)),
    }

    const rescueTargets = [...uploads]
      .filter((u) => u.performanceRatio < 0.85)
      .sort((a, b) => a.performanceRatio - b.performanceRatio)
      .slice(0, 3)

    // 3. Call REAL Gemini to diagnose THIS specific channel's winners vs. underperformers
    const winnersBlock = winners
      .map(
        (w, i) =>
          `${i + 1}. "${w.title}" (${formatCompact(w.viewCount)} views, ${w.performanceRatio.toFixed(1)}× median, ${w.title.length} chars, ${w.engagementRate}% eng)`
      )
      .join("\n")
    const losersBlock = underperformers
      .map(
        (l, i) =>
          `${i + 1}. [${l.videoId}] "${l.title}" (${formatCompact(l.viewCount)} views, ${l.performanceRatio.toFixed(2)}× median, ${l.title.length} chars, ${l.engagementRate}% eng)`
      )
      .join("\n")
    const rescueBlock = rescueTargets
      .map(
        (r) =>
          `- videoId: "${r.videoId}" | title: "${r.title}" | ${formatCompact(r.viewCount)} views (${r.performanceRatio.toFixed(2)}× median, ${r.title.length} chars)`
      )
      .join("\n")

    const prompt = `You are a blunt, senior YouTube packaging strategist calibrating a real creator's channel.
Channel: ${channelTitle} (${handle || "connected"}) | Niche: ${niche}
Real Baseline (last ${uploads.length} uploads):
- Median views/video: ${medianViews.toLocaleString()} (2× outlier = ${(medianViews * 2).toLocaleString()} views)
- Winner avg title length: ${baseline.avgWinnerTitleLen} chars | Underperformer avg: ${baseline.avgLoserTitleLen} chars
- Winner avg engagement: ${baseline.avgWinnerEngagement}% | Underperformer avg: ${baseline.avgLoserEngagement}%
- Avg days between uploads: ${baseline.avgDaysBetweenUploads ?? "unknown"}

TOP WINNING VIDEOS:
${winnersBlock || "(none)"}

LOWEST-PERFORMING VIDEOS:
${losersBlock || "(none)"}

VIDEOS NEEDING RESCUE:
${rescueBlock || "(none)"}

Rules:
- Cite ACTUAL titles, phrases, numbers, and contrast between their winners and losers. NO generic advice like "make better thumbnails" or "use curiosity".
- Never use AI-slop templates ("Complete Guide", "Ultimate Guide", "for Beginners", "in 2026").
- All rewritten_title values MUST be <= 52 characters and sound native to THIS channel.
- All thumb_text values MUST be 2-4 bold words that do NOT duplicate the title verbatim.

Return ONLY valid JSON:
{
  "channel_dna_summary": "2 sharp sentences describing what this channel's audience actually clicks on based on the winners vs. losers above.",
  "winning_pattern": "1 specific sentence explaining the exact pattern separating their top videos from their weakest ones.",
  "biggest_leak": "1 blunt sentence naming the #1 packaging/topic mistake costing them views right now (with a real example title).",
  "next_video_formula": "1 concrete Title + Thumbnail formula tailored to THIS channel's proven winners.",
  "best_title_range": "e.g. 38-48 chars",
  "rescue_notes": [
    {
      "videoId": "exact videoId from VIDEOS NEEDING RESCUE",
      "why_it_missed": "1 sharp sentence citing why this specific title/angle underperformed vs their winners.",
      "rewritten_title": "sharp mobile-safe title <= 52 chars",
      "thumb_text": "2-4 BOLD WORDS",
      "expected_lift_note": "short reason this fix aligns with their proven winners"
    }
  ]
}`

    const ai = await callGeminiJson<GeminiChannelDiagnosis>({
      prompt: `${prompt}\n\nKeep every string concise (<= 18 words) so the full JSON returns rapidly.`,
      temperature: 0.35,
      timeoutMs: 32000,
      perAttemptTimeoutMs: 22000,
    })

    const aiNotesMap = new Map<string, GeminiChannelDiagnosis["rescue_notes"][number]>()
    if (ai.ok && Array.isArray(ai.data.rescue_notes)) {
      for (const note of ai.data.rescue_notes) {
        if (note?.videoId) aiNotesMap.set(String(note.videoId), note)
      }
    }

    const rescueQueue = rescueTargets.map((r) => {
      const note = aiNotesMap.get(r.videoId)
      return {
        videoId: r.videoId,
        title: r.title,
        thumbnailUrl: r.thumbnailUrl,
        viewCount: r.viewCount,
        viewCountFormatted: formatCompact(r.viewCount),
        performanceRatio: r.performanceRatio,
        engagementRate: r.engagementRate,
        whyItMissed: note?.why_it_missed || null,
        rewrittenTitle: note?.rewritten_title ? clampMobileTitle(note.rewritten_title, 52) : null,
        thumbText: note?.thumb_text
          ? String(note.thumb_text).split(/\s+/).slice(0, 4).join(" ").toUpperCase()
          : null,
        expectedLiftNote: note?.expected_lift_note || null,
      }
    })

    const payload = {
      success: true,
      aiPowered: ai.ok,
      aiModel: ai.ok ? ai.model : null,
      aiError: ai.ok ? null : ai.error,
      calibration: {
        baseline,
        winners: winners.slice(0, 3),
        underperformers: underperformers.slice(0, 3),
        dna: ai.ok
          ? {
              summary: ai.data.channel_dna_summary,
              winningPattern: ai.data.winning_pattern,
              biggestLeak: ai.data.biggest_leak,
              nextVideoFormula: ai.data.next_video_formula,
              bestTitleRange: ai.data.best_title_range,
            }
          : null,
        rescueQueue,
      },
      generatedAt: new Date().toISOString(),
    }

    if (ai.ok) {
      DIAGNOSIS_CACHE.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        payload,
      })
    }

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to calibrate channel." },
      { status: 500 }
    )
  }
}
