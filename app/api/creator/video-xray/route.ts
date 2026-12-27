import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import {
  analyzeTitleAnatomy,
  clampMobileTitle,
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

interface HookBeat {
  role: string
  time: string
  seconds: number
  lesson: string
}

interface AiTeardownResult {
  aiPowered: boolean
  verdict: {
    whyClicked: string
    whyStayed: string
    synergyNote: string
  }
  hookBeats: HookBeat[]
  weakSpots: string[]
  blueprint: {
    title: string
    thumbText: string
    openingScript: string
  }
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
    chapters.push({ time: formatSeconds(total), seconds: total, label })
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

  let first30sText = ""
  let first60sLines = ""
  if (segments.length > 0) {
    first30sText = segments
      .filter((s) => s.start <= 32)
      .map((s) => s.text.trim())
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
    first60sLines = segments
      .filter((s) => s.start <= 75)
      .slice(0, 18)
      .map((s) => `[${formatSeconds(s.start)}] ${s.text.trim()}`)
      .join("\n")
  } else if (rawText.trim()) {
    first30sText = rawText.trim().split(/\s+/).slice(0, 75).join(" ")
    first60sLines = rawText.trim().slice(0, 1200)
  }

  const transitionCue =
    /\b(so here'?s|in this video|today we'?re|let'?s dive|let'?s get into|number one|#1|first up|the first|to understand|here is how|starting with|step one|let'?s break)\b/i
  let hookLandsAtSec: number | null = null
  let hookReason = "Estimated from opening structure."

  if (segments.length > 0) {
    const cueSeg = segments.find((s) => s.start >= 6 && s.start <= 75 && transitionCue.test(s.text))
    if (cueSeg) {
      hookLandsAtSec = Math.round(cueSeg.start)
      hookReason = `Transition cue at ${formatSeconds(hookLandsAtSec)}: "${cueSeg.text.trim().slice(0, 64)}"`
    } else if (chapters.length >= 2 && chapters[1].seconds > 5 && chapters[1].seconds <= 90) {
      hookLandsAtSec = chapters[1].seconds
      hookReason = `Chapter 2 ("${chapters[1].label}") opens at ${chapters[1].time}.`
    } else {
      hookLandsAtSec = Math.min(28, Math.max(12, Math.round(segments[0]?.start || 0) + 20))
      hookReason = "Opening loop holds ~20s without a generic 'let's dive in' reset."
    }
  } else if (chapters.length >= 2 && chapters[1].seconds > 5 && chapters[1].seconds <= 90) {
    hookLandsAtSec = chapters[1].seconds
    hookReason = `Chapter 2 ("${chapters[1].label}") starts at ${chapters[1].time}.`
  }

  let introPace: "Fast" | "Good" | "Slow" | "Unknown" = "Unknown"
  if (hookLandsAtSec !== null) {
    introPace = hookLandsAtSec <= 18 ? "Fast" : hookLandsAtSec <= 38 ? "Good" : "Slow"
  }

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
    first60sLines,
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

function buildFallbackTeardown(params: {
  title: string
  channelName: string
  titleAnatomy: ReturnType<typeof analyzeTitleAnatomy>
  scriptDiagnostic: ReturnType<typeof analyzeHookAndScript>
  commentInsights: ReturnType<typeof mineComments>
  outlierRatio: number
  chapters: ChapterItem[]
  niche: string
}): AiTeardownResult {
  const { title, channelName, titleAnatomy, scriptDiagnostic, commentInsights, outlierRatio, chapters, niche } = params
  const positiveTrigger = titleAnatomy.triggers.find((t) => t.kind === "positive")?.label
  const weakSpots: string[] = []
  if (titleAnatomy.isTruncatedOnMobile) {
    weakSpots.push(`Title truncates after 50 chars on mobile ("${titleAnatomy.mobileTruncated.slice(0, 28)}…") — front-load the payoff.`)
  }
  if (scriptDiagnostic.introPace === "Slow" && scriptDiagnostic.hookLandsAtFormatted) {
    weakSpots.push(`Intro takes ${scriptDiagnostic.hookLandsAtFormatted} to reach the core video — cut to the payoff under 15s to beat it.`)
  }
  if (commentInsights.viewerQuestions[0]) {
    weakSpots.push(`Viewers asked: "${commentInsights.viewerQuestions[0].text.slice(0, 90)}" — answer this directly in your version.`)
  }
  if (chapters.length === 0) {
    weakSpots.push("No chapters listed — add clear timestamp beats so viewers see the payoff structure.")
  }
  if (weakSpots.length === 0) {
    weakSpots.push("Tighten the thumbnail to 2–3 contrasting words that raise a question the title doesn't spoil.")
  }

  const hookBeats: HookBeat[] = []
  hookBeats.push({
    role: "Cold Open",
    time: "0:00",
    seconds: 0,
    lesson: scriptDiagnostic.first30sHook
      ? `Opens straight into: "${scriptDiagnostic.first30sHook.slice(0, 75)}…"`
      : "Confirms the title's promise immediately in the first 5 seconds.",
  })
  if (scriptDiagnostic.hookLandsAtSec && scriptDiagnostic.hookLandsAtSec > 8) {
    hookBeats.push({
      role: "Hook Lands",
      time: scriptDiagnostic.hookLandsAtFormatted || formatSeconds(scriptDiagnostic.hookLandsAtSec),
      seconds: scriptDiagnostic.hookLandsAtSec,
      lesson: scriptDiagnostic.hookReason,
    })
  }
  if (chapters.length >= 3) {
    hookBeats.push({
      role: "Escalation",
      time: chapters[2].time,
      seconds: chapters[2].seconds,
      lesson: `Shifts into "${chapters[2].label}" to sustain mid-video retention.`,
    })
  }

  const remixed = generateRemixedAngles({ sourceTitle: title, niche, channelName })[0]

  return {
    aiPowered: false,
    verdict: {
      whyClicked: positiveTrigger
        ? `Pairs "${positiveTrigger.toLowerCase()}" with ${titleAnatomy.topicCore} — ${outlierRatio >= 1.5 ? `pulling ${outlierRatio}× ${channelName}'s normal views.` : "creating a clear viewer promise."}`
        : `Promises a direct answer on ${titleAnatomy.topicCore} that stands out on browse feeds.`,
      whyStayed: scriptDiagnostic.hookLandsAtFormatted
        ? `Reaches the core premise by ${scriptDiagnostic.hookLandsAtFormatted} (${scriptDiagnostic.introPace} pace)${scriptDiagnostic.wordsPerMinute ? ` at ~${scriptDiagnostic.wordsPerMinute} WPM` : ""}.`
        : "Uses clear narrative pacing to keep viewers watching past the opening loop.",
      synergyNote:
        titleAnatomy.length > 52
          ? "Title is long for mobile — make sure the thumbnail carries the core hook in 2–4 words without repeating the title."
          : "Title fits cleanly on phone screens — pair it with a contrasting 2–4 word thumbnail visual to spark a question.",
    },
    hookBeats,
    weakSpots: weakSpots.slice(0, 3),
    blueprint: {
      title: clampMobileTitle(remixed?.title || title, 52),
      thumbText: remixed?.thumbText || "KEY TWIST",
      openingScript:
        remixed?.hook10s ||
        `"Most videos on ${titleAnatomy.topicCore} bury the real reason — here's what actually happened in the first place."`,
    },
  }
}

async function generateAiTeardown(params: {
  title: string
  channelName: string
  durationFormatted: string
  outlierRatio: number
  recentRank: number | null
  recentTotal: number
  first60sLines: string
  chapters: ChapterItem[]
  topQuestions: string[]
  niche: string
}): Promise<AiTeardownResult | null> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim()
  if (!apiKey) return null

  const prompt = `You are a sharp YouTube packaging & retention strategist dissecting a video so a creator learns WHY it worked and HOW to beat it.
Video Title: "${params.title}"
Channel: ${params.channelName}
Niche: ${params.niche}
Duration: ${params.durationFormatted}
Performance: ${params.outlierRatio ? `${params.outlierRatio}x channel average` : "unknown"}${params.recentRank ? `, ranked #${params.recentRank} of last ${params.recentTotal} uploads` : ""}
Chapters: ${params.chapters.slice(0, 8).map((c) => `${c.time} ${c.label}`).join(" | ") || "none"}
Opening Transcript (first ~60s):
${params.first60sLines || "(no transcript available)"}
Top Viewer Questions From Comments:
${params.topQuestions.slice(0, 4).map((q) => `- ${q}`).join("\n") || "(none)"}

Return ONLY valid JSON with this exact shape:
{
  "verdict": {
    "whyClicked": "1 crisp sentence explaining the specific psychological hook in this exact title + visual promise. No fluff.",
    "whyStayed": "1 crisp sentence explaining what this video does in its opening 30s to retain viewers.",
    "synergyNote": "1 short sentence on how the thumbnail should complement (not repeat) this title."
  },
  "hookBeats": [
    { "role": "Cold Open", "time": "0:00", "seconds": 0, "lesson": "1 crisp sentence on what happens & why it works" },
    { "role": "Hook Lands", "time": "0:22", "seconds": 22, "lesson": "1 crisp sentence" }
  ],
  "weakSpots": ["specific flaw or missed angle to beat this video", "second specific weak spot"],
  "blueprint": {
    "title": "original mobile-safe title <= 52 chars inspired by this structure (never generic AI slop like Ultimate Guide or For Beginners)",
    "thumbText": "2-4 BOLD WORDS that do NOT repeat the title",
    "openingScript": "A punchy 15-second spoken opening hook modeled on this video's structure"
  }
}`

  const models = ["gemini-2.0-flash", "gemini-1.5-flash"]
  for (const model of models) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 7000)
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: "application/json",
            },
          }),
        }
      )
      clearTimeout(timer)
      if (!res.ok) continue
      const json = await res.json()
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!rawText) continue
      const parsed = JSON.parse(rawText)
      if (!parsed?.verdict?.whyClicked || !parsed?.blueprint?.title) continue
      return {
        aiPowered: true,
        verdict: {
          whyClicked: String(parsed.verdict.whyClicked),
          whyStayed: String(parsed.verdict.whyStayed || ""),
          synergyNote: String(parsed.verdict.synergyNote || ""),
        },
        hookBeats: Array.isArray(parsed.hookBeats)
          ? parsed.hookBeats.slice(0, 4).map((b: any) => ({
              role: String(b.role || "Beat"),
              time: String(b.time || "0:00"),
              seconds: Number(b.seconds || 0),
              lesson: String(b.lesson || ""),
            }))
          : [],
        weakSpots: Array.isArray(parsed.weakSpots)
          ? parsed.weakSpots.slice(0, 3).map((w: any) => String(w))
          : [],
        blueprint: {
          title: clampMobileTitle(String(parsed.blueprint.title), 52),
          thumbText: String(parsed.blueprint.thumbText || "KEY TWIST")
            .split(/\s+/)
            .slice(0, 4)
            .join(" ")
            .toUpperCase(),
          openingScript: String(parsed.blueprint.openingScript || ""),
        },
      }
    } catch {
      continue
    }
  }
  return null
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
  let hasMaxResThumb = false
  let thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
  let channelAvgViews = 0
  let outlierRatio = 0
  let recentRank: number | null = null
  let recentTotal = 0

  // 1. Fetch video metadata + top comments in parallel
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
    hasMaxResThumb = Boolean(item.snippet?.thumbnails?.maxres?.url || item.snippet?.thumbnails?.high?.url)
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

  // 2. Compute true channel baseline, outlier ratio, AND #X of last 10 rank (Viewstats style!)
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
          .slice(0, 9)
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
              const higherCount = counts.filter((n: number) => n > viewCount).length
              recentRank = higherCount + 1
              recentTotal = counts.length + 1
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

  let viewsPerHour = 0
  if (publishedAt && viewCount > 0) {
    const hours = Math.max(1, (Date.now() - new Date(publishedAt).getTime()) / 3600000)
    viewsPerHour = Math.round(viewCount / hours)
  }

  const engagementRate =
    viewCount > 0 ? Math.round(((likeCount + commentCount) / viewCount) * 1000) / 10 : 0

  // Best Practices Checklist (vidIQ / TubeBuddy style)
  const checklist = [
    { label: "High-res thumbnail", pass: hasMaxResThumb },
    { label: "Title fits mobile (≤ 52c)", pass: titleAnatomy.length > 0 && titleAnatomy.length <= 52 },
    { label: "Chapters / pacing beats", pass: chapters.length >= 2 },
    { label: "Captions / transcript", pass: scriptDiagnostic.hasTranscript },
    { label: "Strong engagement (≥ 3%)", pass: engagementRate >= 3 },
    { label: "Rich description (200c+)", pass: description.length >= 200 },
  ]

  const durationFormatted = formatSeconds(durationSeconds)
  const aiTeardown = await generateAiTeardown({
    title: videoTitle,
    channelName,
    durationFormatted,
    outlierRatio,
    recentRank,
    recentTotal,
    first60sLines: scriptDiagnostic.first60sLines,
    chapters,
    topQuestions: commentInsights.viewerQuestions.map((q) => q.text),
    niche: input.niche || "General",
  })

  const teardown =
    aiTeardown ||
    buildFallbackTeardown({
      title: videoTitle,
      channelName,
      titleAnatomy,
      scriptDiagnostic,
      commentInsights,
      outlierRatio,
      chapters,
      niche: input.niche || "General",
    })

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
      durationFormatted,
      metrics: {
        views: viewCount,
        likes: likeCount,
        comments: commentCount,
        channelAvgViews,
        outlierRatio,
        recentRank,
        recentTotal,
        viewsPerHour,
        engagementRate,
      },
      checklist,
      teardown,
      titleAnatomy,
      thumbnailBrief: {
        url: thumbnailUrl,
        checklist: THUMBNAIL_SAFE_ZONE_CHECKLIST,
        durationZoneWarning:
          "Keep faces, numbers, and text out of the bottom-right (~24% × 26%) duration badge area.",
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
