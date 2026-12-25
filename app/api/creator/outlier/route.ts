import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { getResilientNicheOutliers } from "@/lib/niche-outliers"
import { buildOutlierSearchQueries } from "@/lib/channel-niche"
import {
  fetchProtectedYouTubeApi,
  YOUTUBE_COMPLIANCE_METADATA,
} from "@/lib/server/youtube-api-guard"
import {
  consumeCreditsForRequest,
  creditErrorResponse,
  isMasterPipelineRequest,
  type ConsumeCreditsOutcome,
} from "@/lib/server/credits"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function parseIsoDurationSeconds(iso: string = ""): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (parseInt(m[1] || "0", 10) * 3600) +
    (parseInt(m[2] || "0", 10) * 60) +
    parseInt(m[3] || "0", 10)
}

function formatCompactViews(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${Math.round(num / 1_000)}K`
  return String(num)
}

function extractPackagingSignals(title: string): string[] {
  const signals: string[] = []
  if (title.length <= 50) signals.push(`Mobile-Safe (${title.length} chars)`)
  else if (title.length > 58) signals.push(`Long Title (${title.length} chars)`)
  if (/\d/.test(title)) signals.push("Specific Number")
  if (title.includes("?")) signals.push("Question Hook")
  if (/[\(\[\|—–:]/.test(title)) signals.push("Framing Split")
  if (/\b(why|how|secret|mistake|stop|never|best|worst|truth|actually|tested|hours|days|survived|ancient|forgotten|hidden)\b/i.test(title)) {
    signals.push("Curiosity / Stakes Hook")
  }
  return signals.slice(0, 3)
}

function buildDynamicCompetitorInsights(
  nicheName: string,
  outliers: any[],
  allScanned: any[],
  avgTitleLen: number,
  numberPct: number
) {
  const top = outliers.slice(0, 4)
  const what_competitors_do_right = top.slice(0, 3).map((v) => {
    const t = String(v.title || "")
    const ch = String(v.channel_name || "Creator")
    const ratio = Number(v.outlier_ratio || 1).toFixed(1)
    const viewsStr = formatCompactViews(Number(v.video_views || 0))
    const reasons: string[] = []

    if (t.length <= 52) {
      reasons.push(`keeps the title at ${t.length} chars so the full hook fits on phones`)
    } else {
      reasons.push(`front-loads the key subject in the first 45 chars`)
    }
    if (/\?/.test(t)) {
      reasons.push("frames the topic as an open curiosity question")
    } else if (/\d/.test(t)) {
      reasons.push("uses a concrete number/timeframe for instant credibility")
    } else if (/\b(why|how|secret|hidden|truth|forgotten|survived|never|untold)\b/i.test(t)) {
      reasons.push("triggers an immediate information gap rather than a flat label")
    }

    return {
      competitor_channel: ch,
      competitor_video_title: t,
      video_id: v.video_id,
      youtube_url: v.youtube_url || `https://www.youtube.com/watch?v=${v.video_id}`,
      views_formatted: `${viewsStr} views`,
      outlier_ratio: Number(v.outlier_ratio || 1),
      headline: `${ch} hit ${ratio}× channel average (${viewsStr} views)`,
      detail: `On "${t}", ${ch} ${reasons.join(" and ")}.`,
    }
  })

  // Find real observed weaknesses/patterns from the scanned pool
  const longExamples = allScanned.filter((v) => String(v.title || "").length > 56)
  const weakerLowRatio = [...allScanned]
    .filter((v) => Number(v.outlier_ratio || 1) < 1.2)
    .sort((a, b) => Number(a.outlier_ratio || 1) - Number(b.outlier_ratio || 1))

  const mistakes_to_avoid: Array<{
    competitor_channel?: string
    competitor_video_title?: string
    video_id?: string
    youtube_url?: string
    headline: string
    detail: string
  }> = []

  if (longExamples.length > 0) {
    const ex = longExamples[0]
    mistakes_to_avoid.push({
      competitor_channel: ex.channel_name,
      competitor_video_title: ex.title,
      video_id: ex.video_id,
      youtube_url: ex.youtube_url,
      headline: `Titles exceeding mobile cutoff (${ex.title.length} chars on ${ex.channel_name})`,
      detail: `Top ${nicheName} outliers in this scan average ${avgTitleLen} chars. "${ex.title.slice(0, 50)}..." cuts off past char 52 on phones.`,
    })
  } else {
    mistakes_to_avoid.push({
      headline: `Keep titles near your ${nicheName} outlier benchmark (~${avgTitleLen} chars)`,
      detail: `Across ${outliers.length} top ${nicheName} outliers (${numberPct}% using specifics), tight single-hook titles consistently outperform multi-clause titles.`,
    })
  }

  if (weakerLowRatio.length > 0) {
    const low = weakerLowRatio[0]
    mistakes_to_avoid.push({
      competitor_channel: low.channel_name,
      competitor_video_title: low.title,
      video_id: low.video_id,
      youtube_url: low.youtube_url,
      headline: `Lower traction (${Number(low.outlier_ratio || 0).toFixed(1)}× avg) on ${low.channel_name}`,
      detail: `"${low.title}" pulled below ${low.channel_name}'s channel average — weaker curiosity framing compared to breakout peers.`,
    })
  } else {
    mistakes_to_avoid.push({
      headline: "Repeating the full title inside the thumbnail",
      detail: `Top ${nicheName} creators pair a 3–4 word visual hook on the thumbnail with a distinct 40–50 char title rather than duplicating words.`,
    })
  }

  mistakes_to_avoid.push({
    headline: "Placing key faces or text in the bottom-right duration zone",
    detail: "YouTube overlays the video timer (e.g. 16:40) in the bottom-right corner across desktop and mobile feeds.",
  })

  return {
    what_competitors_do_right,
    mistakes_to_avoid,
  }
}

async function searchSingleQuery(query: string, region: string) {
  const publishedAfter = new Date(Date.now() - 180 * 86400 * 1000).toISOString()

  const params: Record<string, string> = {
    part: "snippet",
    q: query,
    type: "video",
    order: "relevance",
    publishedAfter,
    maxResults: "20",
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
  if (videoIds.length === 0) return []

  const videosRes = await fetchProtectedYouTubeApi({
    endpoint: "videos",
    params: {
      part: "snippet,statistics,contentDetails",
      id: videoIds.join(","),
      fields:
        "items(id,snippet(title,channelId,channelTitle,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))",
    },
    costUnits: 1,
    ttlSeconds: 3600,
  })

  const videoItems: any[] = videosRes?.data?.items || []
  if (videoItems.length === 0) return []

  const nonShorts = videoItems.filter((v) => parseIsoDurationSeconds(v?.contentDetails?.duration) >= 65)
  const pool = nonShorts.length >= 4 ? nonShorts : videoItems

  const channelIds = Array.from(
    new Set(pool.map((v) => v?.snippet?.channelId).filter(Boolean))
  ) as string[]

  const channelMetaMap: Record<string, { avg: number; subs: number }> = {}
  if (channelIds.length > 0) {
    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "statistics",
        id: channelIds.slice(0, 25).join(","),
        fields: "items(id,statistics(viewCount,videoCount,subscriberCount))",
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })

    for (const ch of chRes?.data?.items || []) {
      const totalViews = parseInt(ch?.statistics?.viewCount || "0", 10)
      const videoCount = Math.max(1, parseInt(ch?.statistics?.videoCount || "1", 10))
      const subs = parseInt(ch?.statistics?.subscriberCount || "0", 10)
      const avg = Math.round(totalViews / videoCount)
      channelMetaMap[ch.id] = {
        avg: Math.max(1500, avg || Math.round(subs * 0.15) || 10000),
        subs,
      }
    }
  }

  return pool.map((v) => {
    const sn = v.snippet || {}
    const st = v.statistics || {}
    const videoViews = parseInt(st.viewCount || "0", 10)
    const chMeta = channelMetaMap[sn.channelId]
    const chAvg = chMeta?.avg || Math.max(5000, Math.round(videoViews / 3))
    const rawRatio = chAvg > 0 ? videoViews / chAvg : 1
    const ratio = Math.round(rawRatio * 10) / 10
    const title = String(sn.title || "Untitled")
    const thumb =
      sn.thumbnails?.maxres?.url ||
      sn.thumbnails?.high?.url ||
      sn.thumbnails?.medium?.url ||
      `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`

    return {
      video_id: v.id,
      id: v.id,
      title,
      channel_id: sn.channelId || "",
      channel_name: sn.channelTitle || "YouTube Creator",
      channel: sn.channelTitle || "YouTube Creator",
      channel_avg_views: chAvg,
      channel_subscribers: chMeta?.subs || 0,
      video_views: videoViews,
      views: videoViews,
      outlier_ratio: ratio,
      multiplier: ratio,
      thumbnail_url: thumb,
      thumbnail: thumb,
      published_at: sn.publishedAt || "",
      youtube_url: `https://www.youtube.com/watch?v=${v.id}`,
      packaging_signals: extractPackagingSignals(title),
    }
  })
}

async function fetchLiveYouTubeOutliers(
  nicheQuery: string,
  limit: number,
  minRatio: number,
  region = "US",
  topicQuery = "",
  excludeChannelId = ""
) {
  const queries = buildOutlierSearchQueries(nicheQuery, topicQuery)
  const isDocNiche = /faceless|documentary/i.test(nicheQuery) && !topicQuery
  const metaTutorialPattern =
    /\b(how to (build|make|create|start|automate|monetize)\b.*\b(faceless|channel|youtube)|vidiq|vidrush|ai documentary tutorial|using only claude|monetization guide)\b/i

  const allScanned: any[] = []
  const seenVideoIds = new Set<string>()
  const uniqueScannedChannels = new Set<string>()

  for (const q of queries.slice(0, 3)) {
    const batch = await searchSingleQuery(q, region)
    for (const item of batch) {
      if (excludeChannelId && item.channel_id === excludeChannelId) {
        continue
      }
      if (isDocNiche && metaTutorialPattern.test(String(item.title || ""))) {
        continue
      }
      if (!seenVideoIds.has(item.video_id)) {
        seenVideoIds.add(item.video_id)
        allScanned.push(item)
        uniqueScannedChannels.add(String(item.channel_name || "").trim().toLowerCase())
      }
    }
    if (uniqueScannedChannels.size >= limit + 4 && allScanned.length >= limit * 2) break
  }

  if (allScanned.length === 0) return null

  const sorted = [...allScanned].sort((a, b) => b.outlier_ratio - a.outlier_ratio)
  const effectiveMin = Math.min(minRatio, 1.4)
  const aboveMin = sorted.filter((x) => x.outlier_ratio >= effectiveMin)
  const belowMin = sorted.filter((x) => x.outlier_ratio < effectiveMin)

  // Enforce strict creator diversity (max 1 video per channel), prioritizing true outliers first
  const diverseOutliers: any[] = []
  const seenChannels = new Set<string>()
  const pushIfUniqueChannel = (item: any) => {
    const chKey = `${item.channel_id || ""}:${String(item.channel_name || "").trim().toLowerCase()}`
    const nameKey = String(item.channel_name || "").trim().toLowerCase()
    if (!seenChannels.has(chKey) && !seenChannels.has(nameKey)) {
      seenChannels.add(chKey)
      seenChannels.add(nameKey)
      diverseOutliers.push(item)
      return true
    }
    return false
  }

  for (const item of aboveMin) {
    pushIfUniqueChannel(item)
    if (diverseOutliers.length >= limit) break
  }

  // Top up with additional distinct live creators from the same topic scan (never unrelated static mocks)
  if (diverseOutliers.length < limit) {
    for (const item of belowMin) {
      pushIfUniqueChannel(item)
      if (diverseOutliers.length >= limit) break
    }
  }

  const finalOutliers = diverseOutliers

  const competitor_channels = finalOutliers.slice(0, 6).map((item) => ({
    channel_id: item.channel_id || "",
    channel_name: item.channel_name,
    subscriber_count: Number(item.channel_subscribers || 0),
    channel_avg_views: Number(item.channel_avg_views || 0),
    top_video_id: item.video_id,
    top_video_title: item.title,
    top_video_views: Number(item.video_views || 0),
    outlier_ratio: Number(item.outlier_ratio || 1),
    title_length: String(item.title || "").length,
    youtube_url: item.channel_id
      ? `https://www.youtube.com/channel/${item.channel_id}`
      : item.youtube_url,
    video_url: item.youtube_url || `https://www.youtube.com/watch?v=${item.video_id}`,
  }))

  const avgTitleLen =
    finalOutliers.length > 0
      ? Math.round(finalOutliers.reduce((acc, o) => acc + o.title.length, 0) / finalOutliers.length)
      : 48
  const withNumbers = finalOutliers.filter((o) => /\d/.test(o.title)).length
  const numberPct =
    finalOutliers.length > 0 ? Math.round((withNumbers / finalOutliers.length) * 100) : 0

  const stopWords = new Set(["the", "and", "for", "that", "this", "with", "from", "your", "what", "into", "about"])
  const wordFreq: Record<string, number> = {}
  for (const o of finalOutliers) {
    for (const w of o.title.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/)) {
      if (w.length >= 4 && !stopWords.has(w)) {
        wordFreq[w] = (wordFreq[w] || 0) + 1
      }
    }
  }
  const commonWords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([w]) => w)

  const competitor_insights = buildDynamicCompetitorInsights(
    nicheQuery,
    finalOutliers,
    allScanned,
    avgTitleLen,
    numberPct
  )

  return {
    niche: nicheQuery,
    topic_query: topicQuery || undefined,
    total_scanned: allScanned.length,
    outliers: finalOutliers,
    competitor_channels,
    competitor_insights,
    niche_patterns: {
      formula_types: [
        "Specific Result + Clear Stakes",
        "Curiosity Gap Under 52 Chars",
        "Contrarian Comparison",
      ],
      avg_title_length: avgTitleLen,
      common_power_words: commonWords.length > 0 ? commonWords : [nicheQuery.toLowerCase()],
      number_usage_pct: numberPct,
    },
    top_formats: ["Deep-Dive Explainer", "Mystery Documentary", "Breakdown Case Study"],
    is_live_youtube: true,
    compliance: YOUTUBE_COMPLIANCE_METADATA,
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const niche = searchParams.get("niche") || searchParams.get("q")
  const topicQuery = (searchParams.get("topicQuery") || "").trim()
  const excludeChannelId = (searchParams.get("excludeChannelId") || "").trim()
  const region = (searchParams.get("region") || "US").toUpperCase()
  const limit = Math.min(parseInt(searchParams.get("limit") || "10", 10), 16)
  const minRatio = parseFloat(searchParams.get("min_ratio") || "2.0")

  if (!niche || !niche.trim()) {
    return NextResponse.json({ error: "niche parameter required" }, { status: 400 })
  }

  const cleanNiche = niche.trim()
  const isPassiveDashboardLoad = searchParams.get("passive") === "1"

  let creditOutcome: ConsumeCreditsOutcome | null = null
  if (!isPassiveDashboardLoad && !isMasterPipelineRequest(request)) {
    creditOutcome = await consumeCreditsForRequest(request, "outlier", {
      allowGuest: true,
      enforceGuestLimit: false,
    })
    if (!creditOutcome.ok) {
      return creditErrorResponse(creditOutcome)
    }
  }
  const creditExtra =
    creditOutcome?.ok && creditOutcome.balance
      ? { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
      : {}

  // 1. Live YouTube Data API Outlier Engine (Diverse Creators + Competitor Citations)
  try {
    const liveData = await fetchLiveYouTubeOutliers(
      cleanNiche,
      limit,
      minRatio,
      region,
      topicQuery,
      excludeChannelId
    )
    if (liveData && liveData.outliers.length > 0) {
      return NextResponse.json({
        status: "success",
        data: liveData,
        source: "youtube_data_api_v3_live",
        ...creditExtra,
      })
    }
  } catch (ytErr: any) {
    console.warn(`[outlier/route.ts] Live YouTube outlier lookup note for "${cleanNiche}":`, ytErr?.message)
  }

  // 2. Python ML Backend fallback if available
  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3500)

    const url = `${backendUrl}/outlier/niche?niche=${encodeURIComponent(cleanNiche)}&limit=${limit}&min_ratio=${minRatio}`
    const res = await fetch(url, {
      headers: getBackendHeaders({ Accept: "application/json" }),
      cache: "no-store",
      signal: controller.signal,
    })
    clearTimeout(timer)

    if (res.ok) {
      const data = await res.json()
      if (data?.data && Array.isArray(data.data.outliers) && data.data.outliers.length > 0) {
        return NextResponse.json({ ...data, ...creditExtra })
      }
    }
  } catch (err) {
    console.warn("[creator/outlier] Python fallback unreachable:", err instanceof Error ? err.message : err)
  }

  // 3. Curated benchmark fallback with dynamic competitor insights
  const benchmarkData = getResilientNicheOutliers(cleanNiche, limit)
  const competitor_insights = buildDynamicCompetitorInsights(
    cleanNiche,
    benchmarkData.outliers,
    benchmarkData.outliers,
    benchmarkData.niche_patterns?.avg_title_length || 46,
    benchmarkData.niche_patterns?.number_usage_pct || 60
  )

  return NextResponse.json({
    status: "success",
    data: {
      ...benchmarkData,
      competitor_insights,
    },
    source: "preyt_resilient_benchmark_engine",
    ...creditExtra,
  })
}
