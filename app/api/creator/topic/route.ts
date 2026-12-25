import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { consumeCreditsForRequest, creditErrorResponse, isMasterPipelineRequest } from "@/lib/server/credits"
import { parseJsonBody } from "@/lib/server/validation"

const topicPostSchema = z.object({
  topic: z.string().trim().optional(),
  keyword: z.string().trim().optional(),
  region: z.string().trim().max(10).optional(),
})

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface RelatedQueryRow {
  query: string
  rank: number
  intent: string
  yt_interest_score: number
  monthly_search_volume: number | null
  competition: string | null
  trend_direction: "rising" | "steady"
}

const DATAFORSEO_LOCATIONS: Record<string, number> = {
  US: 2840,
  IN: 2356,
  GB: 2826,
  CA: 2124,
  AU: 2036,
  GLOBAL: 2840,
}

function classifyIntent(query: string): string {
  const q = query.toLowerCase()
  if (/^(how|tutorial|guide|learn|setup|build|make|create)\b|\b(tutorial|guide|step by step)\b/.test(q)) {
    return "How-To / Guide"
  }
  if (/\b(vs|versus|best|top|review|worth|compare|alternative|cheapest)\b/.test(q)) {
    return "Comparison / Best"
  }
  if (/^(what|why|when|where|who|can|does|is|should|will)\b|\?/.test(q)) {
    return "Question"
  }
  if (/\b(2025|2026|2027|new|latest|update|free)\b/.test(q)) {
    return "Fresh / Trending"
  }
  return "Direct Search"
}

async function fetchYouTubeAutocomplete(query: string, gl: string): Promise<string[]> {
  try {
    const params = new URLSearchParams({
      client: "firefox",
      ds: "yt",
      q: query,
    })
    if (gl && gl !== "GLOBAL") {
      params.set("gl", gl.toLowerCase())
    }

    const res = await fetch(
      `https://suggestqueries.google.com/complete/search?${params.toString()}`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; PreYTTopicBot/1.0)",
        },
        signal: AbortSignal.timeout(4000),
      }
    )
    if (!res.ok) return []
    const json = await res.json()
    if (Array.isArray(json) && Array.isArray(json[1])) {
      return json[1].filter((item: unknown): item is string => typeof item === "string")
    }
    return []
  } catch {
    return []
  }
}

async function fetchDataForSeoVolumes(
  keywords: string[],
  region: string
): Promise<Record<string, { volume: number; competition: string | null }>> {
  const login = process.env.DATAFORSEO_LOGIN?.trim()
  const password = process.env.DATAFORSEO_PASSWORD?.trim()
  if (!login || !password || keywords.length === 0) return {}

  try {
    const auth = Buffer.from(`${login}:${password}`).toString("base64")
    const locationCode = DATAFORSEO_LOCATIONS[region] || 2840
    const res = await fetch(
      "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          {
            keywords: keywords.slice(0, 25),
            location_code: locationCode,
            language_code: "en",
          },
        ]),
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!res.ok) return {}
    const payload = await res.json()
    const items = payload?.tasks?.[0]?.result || []
    const map: Record<string, { volume: number; competition: string | null }> = {}
    for (const item of items) {
      if (item?.keyword && typeof item.search_volume === "number") {
        map[String(item.keyword).toLowerCase()] = {
          volume: item.search_volume,
          competition: item.competition || null,
        }
      }
    }
    return map
  } catch {
    return {}
  }
}

async function analyzeTopic(rawTopic: string, region: string) {
  const topic = rawTopic.trim()
  const normalizedRegion = (region || "US").toUpperCase()

  // 1. Live YouTube Autocomplete expansion across search patterns
  const probes = [topic, `how to ${topic}`, `best ${topic}`, `${topic} vs`, `what is ${topic}`]
  const acBatches = await Promise.all(
    probes.map((p) => fetchYouTubeAutocomplete(p, normalizedRegion))
  )

  const seen = new Set<string>()
  const rankedPhrases: string[] = []
  for (const batch of acBatches) {
    for (const phrase of batch) {
      const clean = phrase.trim()
      const key = clean.toLowerCase()
      if (clean && !seen.has(key)) {
        seen.add(key)
        rankedPhrases.push(clean)
      }
    }
  }

  // Ensure exact searched keyword leads if not present in autocomplete list
  if (!seen.has(topic.toLowerCase())) {
    rankedPhrases.unshift(topic)
  }

  const finalPhrases = rankedPhrases.slice(0, 18)

  // 2. Real Monthly Search Volume via DataForSEO if configured in env
  const dfsVolumes = await fetchDataForSeoVolumes(finalPhrases, normalizedRegion)
  const hasMonthlyVolume = Object.keys(dfsVolumes).length > 0

  // 3. Live YouTube Search Demand & Top Ranking Video Views (cached 6h)
  let topVideos: any[] = []
  let avgTopViews = 0
  let medianTopViews = 0
  let totalResultsEstimate = 0

  try {
    const searchParams: Record<string, string> = {
      part: "snippet",
      q: topic,
      type: "video",
      order: "relevance",
      maxResults: "10",
      relevanceLanguage: "en",
      fields: "pageInfo/totalResults,items(id/videoId,snippet(title,channelTitle,publishedAt,thumbnails))",
    }
    if (normalizedRegion !== "GLOBAL" && /^[A-Z]{2}$/.test(normalizedRegion)) {
      searchParams.regionCode = normalizedRegion
    }

    const searchRes = await fetchProtectedYouTubeApi({
      endpoint: "search",
      params: searchParams,
      costUnits: 100,
      ttlSeconds: 21600,
    })

    totalResultsEstimate = searchRes?.data?.pageInfo?.totalResults || 0
    const items: any[] = searchRes?.data?.items || []
    const ids = items.map((i) => i?.id?.videoId).filter(Boolean)

    if (ids.length > 0) {
      const videosRes = await fetchProtectedYouTubeApi({
        endpoint: "videos",
        params: {
          part: "snippet,statistics",
          id: ids.join(","),
          fields:
            "items(id,snippet(title,channelTitle,publishedAt,thumbnails),statistics(viewCount,likeCount))",
        },
        costUnits: 1,
        ttlSeconds: 21600,
      })

      const vItems: any[] = videosRes?.data?.items || []
      topVideos = vItems.map((v) => {
        const views = parseInt(v?.statistics?.viewCount || "0", 10)
        return {
          video_id: v.id,
          title: v?.snippet?.title || "Untitled",
          channel_name: v?.snippet?.channelTitle || "YouTube Creator",
          views,
          published_at: v?.snippet?.publishedAt || "",
          thumbnail_url:
            v?.snippet?.thumbnails?.high?.url ||
            v?.snippet?.thumbnails?.medium?.url ||
            `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
          youtube_url: `https://www.youtube.com/watch?v=${v.id}`,
        }
      })

      if (topVideos.length > 0) {
        const sortedViews = topVideos.map((v) => v.views).sort((a, b) => a - b)
        avgTopViews = Math.round(
          sortedViews.reduce((acc, v) => acc + v, 0) / sortedViews.length
        )
        medianTopViews = sortedViews[Math.floor(sortedViews.length / 2)] || 0
      }
    }
  } catch (err: any) {
    console.warn("[creator/topic] YouTube demand check fallback note:", err?.message)
  }

  const demandLevel: "High" | "Moderate" | "Low" =
    avgTopViews >= 150000 || finalPhrases.length >= 15
      ? "High"
      : avgTopViews >= 25000 || finalPhrases.length >= 8
      ? "Moderate"
      : "Low"

  const relatedQueries: RelatedQueryRow[] = finalPhrases.map((phrase, idx) => {
    const dfs = dfsVolumes[phrase.toLowerCase()]
    const baseScore = Math.max(25, Math.round(100 - idx * 4.2))
    return {
      query: phrase,
      rank: idx + 1,
      intent: classifyIntent(phrase),
      yt_interest_score: baseScore,
      monthly_search_volume: dfs ? dfs.volume : null,
      competition: dfs?.competition || null,
      trend_direction: /2025|2026|2027|ai|new|best/i.test(phrase) ? "rising" : "steady",
    }
  })

  return {
    status: "success" as const,
    topic,
    region: normalizedRegion,
    volume_provider: hasMonthlyVolume ? "dataforseo_google_ads" : "youtube_autocomplete_and_views",
    has_exact_monthly_volume: hasMonthlyVolume,
    avg_top_views: avgTopViews,
    median_top_views: medianTopViews,
    total_results_estimate: totalResultsEstimate,
    related_queries: relatedQueries,
    top_videos: topVideos.slice(0, 6),
    metrics: {
      demand_level: demandLevel,
      momentum_label: relatedQueries.some((q) => q.trend_direction === "rising")
        ? ("Rising" as const)
        : ("Stable" as const),
      confidence: hasMonthlyVolume ? ("HIGH" as const) : ("MEDIUM" as const),
    },
    time_series: [],
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const topic = searchParams.get("q") || searchParams.get("topic") || ""
  const region = searchParams.get("region") || "US"
  const isPassive = searchParams.get("passive") === "1"

  if (!topic.trim()) {
    return NextResponse.json({ error: "Please enter a keyword or topic." }, { status: 400 })
  }

  let creditExtra: Record<string, any> = {}
  if (!isPassive && !isMasterPipelineRequest(req)) {
    const creditOutcome = await consumeCreditsForRequest(req, "topic", {
      allowGuest: true,
      enforceGuestLimit: false,
    })
    if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)
    if (creditOutcome.balance) {
      creditExtra = { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
    }
  }

  const data = await analyzeTopic(topic, region)
  return NextResponse.json({ status: "success", data, ...creditExtra })
}

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, topicPostSchema)
  if (!parsed.ok) return parsed.response

  try {
    const topic = parsed.data.topic || parsed.data.keyword || ""
    const region = parsed.data.region || "US"

    if (!topic.trim()) {
      return NextResponse.json({ error: "Please enter a keyword or topic." }, { status: 400 })
    }

    let creditExtra: Record<string, any> = {}
    if (!isMasterPipelineRequest(req)) {
      const creditOutcome = await consumeCreditsForRequest(req, "topic", {
        allowGuest: true,
        enforceGuestLimit: false,
      })
      if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)
      if (creditOutcome.balance) {
        creditExtra = { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
      }
    }

    const data = await analyzeTopic(topic, region)
    return NextResponse.json({ status: "success", data, ...creditExtra })
  } catch (err) {
    console.error("[creator/topic] POST error:", err)
    return NextResponse.json({ error: "Failed to analyze topic" }, { status: 500 })
  }
}
