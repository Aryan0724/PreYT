import { NextRequest, NextResponse } from "next/server"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { extractTopicKeywords, toSmartTitleCase } from "@/lib/packaging-suggestions"
import {
  consumeCreditsForRequest,
  creditErrorResponse,
  isMasterPipelineRequest,
  type ConsumeCreditsOutcome,
} from "@/lib/server/credits"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export interface SimulatedFeedVideo {
  id: string
  title: string
  channel: string
  channelId: string
  channelInitial: string
  channelColor: string
  views: string
  viewCount: number
  timeAgo: string
  duration: string
  thumbnail: string
  verified: boolean
  isShort?: boolean
}

const AVATAR_PALETTE = [
  "#EF4444",
  "#2563EB",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#DB2777",
  "#0891B2",
  "#4F46E5",
  "#EA580C",
  "#0D9488",
  "#B45309",
  "#4338CA",
]

function pickAvatarColor(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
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

function formatDuration(iso: string = ""): string {
  const totalSec = parseIsoDurationSeconds(iso)
  if (totalSec <= 0) return "10:15"
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }
  return `${m}:${String(s).padStart(2, "0")}`
}

function formatCompactViews(num: number): string {
  if (!num || num <= 0) return "0 views"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M views`
  if (num >= 1_000) return `${Math.round(num / 1_000)}K views`
  return `${num.toLocaleString()} views`
}

function formatRelativePublished(iso: string): string {
  if (!iso) return "Recently"
  const diffDays = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 86400000)
  )
  if (diffDays <= 0) return "Today"
  if (diffDays === 1) return "1 day ago"
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) {
    const weeks = Math.max(1, Math.round(diffDays / 7))
    return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`
  }
  if (diffDays < 365) {
    const months = Math.max(1, Math.round(diffDays / 30))
    return months === 1 ? "1 month ago" : `${months} months ago`
  }
  const years = Math.max(1, Math.round(diffDays / 365))
  return years === 1 ? "1 year ago" : `${years} years ago`
}

function buildQueries(title: string, niche: string): string[] {
  const cleanTitle = (title || "").trim()
  const keywords = extractTopicKeywords(cleanTitle, 5)
  const queries: string[] = []

  if (keywords.length >= 2) {
    queries.push(keywords.slice(0, 4).join(" "))
    if (niche && !/^(general|auto)$/i.test(niche)) {
      queries.push(`${keywords.slice(0, 2).join(" ")} ${niche}`)
    } else {
      queries.push(keywords.slice(0, 3).join(" "))
    }
  } else if (cleanTitle.length >= 4 && !/your candidate video title/i.test(cleanTitle)) {
    queries.push(cleanTitle.slice(0, 50))
  }

  const cleanNiche = (niche || "").trim()
  if (cleanNiche && !/^(general|auto)$/i.test(cleanNiche)) {
    queries.push(cleanNiche)
  }

  if (queries.length === 0) {
    queries.push("youtube trending")
  }

  return Array.from(new Set(queries.map((q) => q.trim()).filter((q) => q.length >= 2)))
}

function buildFeedPills(title: string, niche: string): string[] {
  const keywords = extractTopicKeywords(title, 3).map(toSmartTitleCase)
  const pills = ["All", ...keywords]
  if (niche && !/^(general|auto)$/i.test(niche)) {
    pills.push(toSmartTitleCase(niche))
  }
  pills.push("Recently uploaded", "Watched", "New to you")
  return Array.from(new Set(pills)).slice(0, 8)
}

async function searchYouTubeBatch(
  query: string,
  region: string,
  maxResults = 25
): Promise<{ longForm: SimulatedFeedVideo[]; shorts: SimulatedFeedVideo[] }> {
  const params: Record<string, string> = {
    part: "snippet",
    q: query,
    type: "video",
    order: "relevance",
    maxResults: String(maxResults),
    relevanceLanguage: "en",
    fields: "items(id/videoId,snippet(channelId,channelTitle,title,publishedAt,thumbnails))",
  }
  if (region && region !== "GLOBAL" && /^[A-Z]{2}$/.test(region)) {
    params.regionCode = region
  }

  const searchRes = await fetchProtectedYouTubeApi({
    endpoint: "search",
    params,
    costUnits: 100,
    ttlSeconds: 3600,
  })

  const searchItems: any[] = searchRes?.data?.items || []
  const videoIds = searchItems.map((i) => i?.id?.videoId).filter(Boolean)
  if (videoIds.length === 0) return { longForm: [], shorts: [] }

  const videosRes = await fetchProtectedYouTubeApi({
    endpoint: "videos",
    params: {
      part: "snippet,statistics,contentDetails",
      id: videoIds.join(","),
      fields:
        "items(id,snippet(title,channelId,channelTitle,publishedAt,thumbnails),statistics(viewCount),contentDetails(duration))",
    },
    costUnits: 1,
    ttlSeconds: 3600,
  })

  const videoItems: any[] = videosRes?.data?.items || []
  const longForm: SimulatedFeedVideo[] = []
  const shorts: SimulatedFeedVideo[] = []

  for (const v of videoItems) {
    const sn = v.snippet || {}
    const durationSec = parseIsoDurationSeconds(v?.contentDetails?.duration)
    const viewCount = parseInt(v?.statistics?.viewCount || "0", 10)
    const chTitle = String(sn.channelTitle || "YouTube Creator").trim()
    const chId = String(sn.channelId || chTitle.toLowerCase())
    const initials =
      chTitle
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "YT"
    const thumb =
      sn.thumbnails?.maxres?.url ||
      sn.thumbnails?.high?.url ||
      sn.thumbnails?.medium?.url ||
      `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`

    const mapped: SimulatedFeedVideo = {
      id: String(v.id),
      title: String(sn.title || "Untitled Video"),
      channel: chTitle,
      channelId: chId,
      channelInitial: initials,
      channelColor: pickAvatarColor(chTitle),
      views: formatCompactViews(viewCount),
      viewCount,
      timeAgo: formatRelativePublished(String(sn.publishedAt || "")),
      duration: formatDuration(String(v?.contentDetails?.duration || "")),
      thumbnail: thumb,
      verified: viewCount >= 50_000,
      isShort: durationSec > 0 && durationSec <= 62,
    }

    if (mapped.isShort) {
      shorts.push(mapped)
    } else {
      longForm.push(mapped)
    }
  }

  return { longForm, shorts }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const title = (searchParams.get("title") || "").trim()
  const niche = (searchParams.get("niche") || "General").trim()
  const region = (searchParams.get("region") || "US").toUpperCase()
  const limit = Math.min(18, Math.max(8, parseInt(searchParams.get("limit") || "14", 10)))

  let creditOutcome: ConsumeCreditsOutcome | null = null
  if (title.length > 0 && !isMasterPipelineRequest(request)) {
    creditOutcome = await consumeCreditsForRequest(request, "feed_sim", {
      allowGuest: true,
      enforceGuestLimit: false,
    })
    if (!creditOutcome.ok) {
      return creditErrorResponse(creditOutcome)
    }
  }

  const queries = buildQueries(title, niche)
  const pills = buildFeedPills(title, niche)

  const seenVideoIds = new Set<string>()
  const seenChannelIds = new Set<string>()
  const seenChannelNames = new Set<string>()
  const diverseFeed: SimulatedFeedVideo[] = []
  const diverseShorts: SimulatedFeedVideo[] = []

  try {
    for (const q of queries.slice(0, 3)) {
      if (diverseFeed.length >= limit && diverseShorts.length >= 6) break
      const { longForm, shorts } = await searchYouTubeBatch(q, region, 25)

      const orderedLong = [
        ...longForm.filter((v) => v.viewCount >= 500),
        ...longForm.filter((v) => v.viewCount < 500),
      ]

      for (const v of orderedLong) {
        if (diverseFeed.length >= limit) break
        const chKey = v.channel.toLowerCase()
        if (
          seenVideoIds.has(v.id) ||
          seenChannelIds.has(v.channelId) ||
          seenChannelNames.has(chKey)
        ) {
          continue
        }
        seenVideoIds.add(v.id)
        seenChannelIds.add(v.channelId)
        seenChannelNames.add(chKey)
        diverseFeed.push(v)
      }

      for (const s of shorts) {
        if (diverseShorts.length >= 6) break
        const chKey = s.channel.toLowerCase()
        if (
          seenVideoIds.has(s.id) ||
          seenChannelIds.has(s.channelId) ||
          seenChannelNames.has(chKey)
        ) {
          continue
        }
        seenVideoIds.add(s.id)
        seenChannelIds.add(s.channelId)
        seenChannelNames.add(chKey)
        diverseShorts.push(s)
      }
    }
  } catch (err: any) {
    console.warn("[feed-sim] YouTube live feed lookup note:", err?.message)
  }

  const totalUniqueCreators = new Set([
    ...diverseFeed.map((v) => v.channel),
    ...diverseShorts.map((s) => s.channel),
  ]).size

  return NextResponse.json({
    status: "success",
    data: {
      query_used: queries[0] || niche,
      pills,
      unique_channels: totalUniqueCreators,
      videos: diverseFeed.slice(0, limit),
      shorts: diverseShorts.slice(0, 6),
    },
    source:
      diverseFeed.length > 0
        ? "youtube_data_api_v3_live_feed"
        : "youtube_feed_unavailable",
    ...(creditOutcome?.ok && creditOutcome.balance
      ? { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
      : {}),
  })
}
