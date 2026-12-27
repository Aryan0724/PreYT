import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import {
  analyzeTitleAnatomy,
  generateRemixedAngles,
  THUMBNAIL_SAFE_ZONE_CHECKLIST,
} from "@/lib/angle-insights"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const transcriptSegmentSchema = z.object({
  start: z.number().min(0),
  duration: z.number().min(0).optional(),
  text: z.string(),
})

const xrayBodySchema = z.object({
  videoId: z.string().trim().min(5).max(32),
  title: z.string().trim().max(240).optional(),
  channelName: z.string().trim().max(120).optional(),
  description: z.string().max(15000).optional(),
  durationSeconds: z.number().min(0).optional(),
  niche: z.string().trim().max(80).optional(),
  transcriptSegments: z.array(transcriptSegmentSchema).max(600).optional(),
  transcriptText: z.string().max(40000).optional(),
})

interface ChapterItem {
  time: string
  seconds: number
  label: string
}

function parseIsoDurationSeconds(iso: string = ""): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (
    parseInt(m[1] || "0", 10) * 3600 +
    parseInt(m[2] || "0", 10) * 60 +
    parseInt(m[3] || "0", 10)
  )
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
  return `${m}:${String(rem).padStart(2, "0")}`
}

function parseChaptersFromDescription(description: string): ChapterItem[] {
  if (!description) return []
  const lines = description.split(/\r?\n/)
  const chapters: ChapterItem[] = []
  const regex = /^\s*(?:\[|\()?(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\]|\))?\s*[-–—:|]?\s*(.+?)\s*$/
  for (const line of lines) {
    const match = line.match(regex)
    if (!match) continue
    const hours = match[1] ? parseInt(match[1], 10) : 0
    const mins = parseInt(match[2], 10)
    const secs = parseInt(match[3], 10)
    const total = hours * 3600 + mins * 60 + secs
    const label = match[4].replace(/^[-–—:|]\s*/, "").trim()
    if (!label || label.length > 90) continue
    chapters.push({
      time: formatSeconds(total),
      seconds: total,
      label,
    })
  }
  return chapters.slice(0, 16)
}

function analyzeHookAndScript(params: {
  segments: Array<{ start: number; duration?: number; text: string }>
  rawText: string
  chapters: ChapterItem[]
  durationSeconds: number
}) {
  const { segments, rawText, chapters, durationSeconds } = params
  const hasTranscript = segments.length > 0 || rawText.trim().length > 20

  // 1. Extract first 30s spoken hook
  let first30sText = ""
  if (segments.length > 0) {
    first30sText = segments
      .filter((s) => s.start <= 32)
      .map((s) => s.text.trim())
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
  } else if (rawText.trim()) {
    first30sText = rawText.trim().split(/\s+/).slice(0, 75).join(" ")
  }

  // 2. Detect where the hook lands (transition from promise/curiosity into main body)
  const transitionCue =
    /\b(so here'?s|in this video|today we'?re|let'?s dive|let'?s get into|number one|#1|first up|the first|to understand|here is how|starting with|step one|let'?s break)\b/i
  let hookLandsAtSec: number | null = null
  let hookReason = "Estimated from pacing structure."

  if (segments.length > 0) {
    const cueSeg = segments.find((s) => s.start >= 6 && s.start <= 75 && transitionCue.test(s.text))
    if (cueSeg) {
      hookLandsAtSec = Math.round(cueSeg.start)
      hookReason = `Transition cue detected: "${cueSeg.text.trim().slice(0, 64)}"`
    } else if (chapters.length >= 2 && chapters[1].seconds > 5 && chapters[1].seconds <= 90) {
      hookLandsAtSec = chapters[1].seconds
      hookReason = `Chapter 2 ("${chapters[1].label}") opens at ${chapters[1].time}.`
    } else {
      hookLandsAtSec = Math.min(28, Math.max(12, Math.round(segments[0]?.start || 0) + 20))
      hookReason = "No explicit 'let's dive in' cue — estimated ~20s opening loop."
    }
  } else if (chapters.length >= 2 && chapters[1].seconds > 5 && chapters[1].seconds <= 90) {
    hookLandsAtSec = chapters[1].seconds
    hookReason = `Chapter 2 ("${chapters[1].label}") starts at ${chapters[1].time}.`
  }

  let introPace: "Fast" | "Good" | "Slow" | "Unknown" = "Unknown"
  if (hookLandsAtSec !== null) {
    introPace = hookLandsAtSec <= 18 ? "Fast" : hookLandsAtSec <= 38 ? "Good" : "Slow"
  }

  // 3. Speaking speed (WPM) if we have segments
  let wordsPerMinute: number | null = null
  let totalWords = 0
  if (segments.length > 0) {
    totalWords = segments.reduce(
      (sum, s) => sum + s.text.trim().split(/\s+/).filter(Boolean).length,
      0
    )
    const spanSec =
      Math.max(
        30,
        (segments[segments.length - 1]?.start || 0) + (segments[segments.length - 1]?.duration || 5)
      ) || durationSeconds
    if (spanSec > 0 && totalWords > 0) {
      wordsPerMinute = Math.round((totalWords / spanSec) * 60)
    }
  } else if (rawText.trim()) {
    totalWords = rawText.trim().split(/\s+/).filter(Boolean).length
    if (durationSeconds > 30) {
      wordsPerMinute = Math.round((totalWords / durationSeconds) * 60)
    }
  }

  // 4. Story arc breakdown
  const structure =
    chapters.length >= 2
      ? chapters.slice(0, 8).map((c, idx) => ({
          role: idx === 0 ? "Hook / Intro" : idx === chapters.length - 1 ? "Payoff / Outro" : `Beat ${idx}`,
          time: c.time,
          seconds: c.seconds,
          label: c.label,
        }))
      : [
          { role: "Hook", time: "0:00", seconds: 0, label: "Curiosity loop & stakes setup" },
          {
            role: "Body",
            time: formatSeconds(hookLandsAtSec ?? 25),
            seconds: hookLandsAtSec ?? 25,
            label: "Core story / evidence delivery",
          },
          {
            role: "Payoff",
            time: formatSeconds(Math.max(60, Math.round(durationSeconds * 0.85))),
            seconds: Math.max(60, Math.round(durationSeconds * 0.85)),
            label: "Final reveal & next-video bridge",
          },
        ]

  return {
    hasTranscript,
    hookLandsAtSec,
    hookLandsAtFormatted: hookLandsAtSec !== null ? formatSeconds(hookLandsAtSec) : null,
    hookReason,
    introPace,
    first30sHook: first30sText.slice(0, 420),
    wordsPerMinute,
    totalWords,
    structure,
  }
}

function mineComments(comments: Array<{ text: string; likes: number; author: string }>) {
  const questionRe = /\?|\b(why did|how did|what about|can you|could you|please make|part 2|next video|where is|explain)\b/i
  const feedbackRe = /\b(too long|skip to|intro|boring|confusing|wish you|should have|missed|forgot|faster|slow)\b/i

  const questions: Array<{ text: string; likes: number; author: string }> = []
  const gapsAndRequests: Array<{ text: string; likes: number; author: string }> = []

  for (const c of comments) {
    const clean = c.text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    if (clean.length < 14 || clean.length > 260) continue
    if (questionRe.test(clean) && questions.length < 6) {
      questions.push({ ...c, text: clean })
    } else if (feedbackRe.test(clean) && gapsAndRequests.length < 4) {
      gapsAndRequests.push({ ...c, text: clean })
    }
  }

  return {
    totalAnalyzed: comments.length,
    viewerQuestions: questions.sort((a, b) => b.likes - a.likes),
    pacingAndGapFeedback: gapsAndRequests.sort((a, b) => b.likes - a.likes),
  }
}

async function runVideoXRay(input: {
  videoId: string
  title?: string
  channelName?: string
  description?: string
  durationSeconds?: number
  niche?: string
  transcriptSegments?: Array<{ start: number; duration?: number; text: string }>
  transcriptText?: string
}) {
  const videoId = input.videoId.trim()
  let videoTitle = input.title || ""
  let channelName = input.channelName || ""
  let channelId = ""
  let description = input.description || ""
  let durationSeconds = input.durationSeconds || 0
  let viewCount = 0
  let likeCount = 0
  let commentCount = 0
  let publishedAt = ""
  let thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
  let channelAvgViews = 0
  let outlierRatio = 0

  // 1. Fetch video metadata + top comments in parallel (2 quota units)
  const [vidRes, commentsRes] = await Promise.all([
    fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "snippet,statistics,contentDetails",
        id: videoId,
        fields:
          "items(id,snippet(title,channelId,channelTitle,description,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))",
      },
      costUnits: 1,
      ttlSeconds: 600,
    }).catch(() => null),
    fetchProtectedYouTubeApi({
      endpoint: "commentThreads",
      params: {
        part: "snippet",
        videoId,
        order: "relevance",
        maxResults: "25",
        textFormat: "plainText",
        fields: "items(snippet/topLevelComment/snippet(textDisplay,likeCount,authorDisplayName))",
      },
      costUnits: 1,
      ttlSeconds: 1200,
    }).catch(() => null),
  ])

  const item = vidRes?.data?.items?.[0]
  if (item) {
    videoTitle = item.snippet?.title || videoTitle
    channelName = item.snippet?.channelTitle || channelName
    channelId = item.snippet?.channelId || ""
    description = item.snippet?.description || description
    publishedAt = item.snippet?.publishedAt || ""
    durationSeconds = parseIsoDurationSeconds(item.contentDetails?.duration || "") || durationSeconds
    viewCount = parseInt(item.statistics?.viewCount || "0", 10)
    likeCount = parseInt(item.statistics?.likeCount || "0", 10)
    commentCount = parseInt(item.statistics?.commentCount || "0", 10)
    thumbnailUrl =
      item.snippet?.thumbnails?.maxres?.url ||
      item.snippet?.thumbnails?.high?.url ||
      item.snippet?.thumbnails?.medium?.url ||
      thumbnailUrl
  }

  const rawComments: Array<{ text: string; likes: number; author: string }> = (
    commentsRes?.data?.items || []
  ).map((cItem: any) => {
    const sn = cItem?.snippet?.topLevelComment?.snippet || {}
    return {
      text: String(sn.textDisplay || ""),
      likes: Number(sn.likeCount || 0),
      author: String(sn.authorDisplayName || "Viewer"),
    }
  })

  // 2. Compute true channel baseline & outlier ratio
  if (channelId) {
    try {
      const chRes = await fetchProtectedYouTubeApi({
        endpoint: "channels",
        params: {
          part: "contentDetails",
          id: channelId,
          fields: "items(contentDetails/relatedPlaylists/uploads)",
        },
        costUnits: 1,
        ttlSeconds: 3600,
      })
      const uploadsId = chRes.data?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads
      if (uploadsId) {
        const plRes = await fetchProtectedYouTubeApi({
          endpoint: "playlistItems",
          params: {
            part: "contentDetails",
            playlistId: uploadsId,
            maxResults: "10",
            fields: "items(contentDetails/videoId)",
          },
          costUnits: 1,
          ttlSeconds: 1800,
        })
        const peerIds: string[] = (plRes.data?.items || [])
          .map((x: any) => x?.contentDetails?.videoId)
          .filter((id: string | undefined): id is string => Boolean(id) && id !== videoId)
          .slice(0, 8)
        if (peerIds.length > 0) {
          const statsRes = await fetchProtectedYouTubeApi({
            endpoint: "videos",
            params: {
              part: "statistics",
              id: peerIds.join(","),
              fields: "items(statistics/viewCount)",
            },
            costUnits: 1,
            ttlSeconds: 1800,
          })
          const counts = (statsRes.data?.items || [])
            .map((x: any) => parseInt(x?.statistics?.viewCount || "0", 10))
            .filter((n: number) => n > 0)
          if (counts.length > 0) {
            channelAvgViews = Math.round(
              counts.reduce((sum: number, n: number) => sum + n, 0) / counts.length
            )
            if (channelAvgViews > 0 && viewCount > 0) {
              outlierRatio = Math.round((viewCount / channelAvgViews) * 10) / 10
            }
          }
        }
      }
    } catch {}
  }

  const commentInsights = mineComments(rawComments)
  const chapters = parseChaptersFromDescription(description)
  const titleAnatomy = analyzeTitleAnatomy(videoTitle)
  const scriptDiagnostic = analyzeHookAndScript({
    segments: input.transcriptSegments || [],
    rawText: input.transcriptText || "",
    chapters,
    durationSeconds,
  })

  // Views per hour velocity
  let viewsPerHour = 0
  if (publishedAt && viewCount > 0) {
    const hours = Math.max(1, (Date.now() - new Date(publishedAt).getTime()) / 3600000)
    viewsPerHour = Math.round(viewCount / hours)
  }

  const engagementRate =
    viewCount > 0 ? Math.round(((likeCount + commentCount) / viewCount) * 1000) / 10 : 0

  const remixedAngles = generateRemixedAngles({
    sourceTitle: videoTitle || "This Video Topic",
    niche: input.niche || "General",
    channelName,
  })

  return {
    success: true,
    xray: {
      videoId,
      title: videoTitle,
      channelName,
      channelId,
      thumbnailUrl,
      youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
      publishedAt,
      durationSeconds,
      durationFormatted: formatSeconds(durationSeconds),
      metrics: {
        views: viewCount,
        likes: likeCount,
        comments: commentCount,
        channelAvgViews,
        outlierRatio,
        viewsPerHour,
        engagementRate,
      },
      titleAnatomy,
      thumbnailBrief: {
        url: thumbnailUrl,
        checklist: THUMBNAIL_SAFE_ZONE_CHECKLIST,
        durationZoneWarning: "Keep faces, numbers, and text out of the bottom-right (~24% × 26%) duration badge area.",
      },
      scriptDiagnostic,
      chapters,
      commentInsights,
      remixedAngles,
    },
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const videoId = (searchParams.get("videoId") || "").trim()
  const niche = (searchParams.get("niche") || "General").trim()
  if (!videoId) {
    return NextResponse.json({ error: "Missing videoId query parameter" }, { status: 400 })
  }
  try {
    const data = await runVideoXRay({ videoId, niche })
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to run video X-ray" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const parsed = xrayBodySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid X-ray payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }
    const data = await runVideoXRay(parsed.data)
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to run video X-ray" }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}
