import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { getResilientNicheOutliers } from "@/lib/niche-outliers"
import {
  fetchProtectedYouTubeApi,
  YOUTUBE_COMPLIANCE_METADATA,
} from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function parseIsoDurationSeconds(iso: string = ""): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (parseInt(m[1] || "0", 10) * 3600) +
    (parseInt(m[2] || "0", 10) * 60) +
    parseInt(m[3] || "0", 10)
}

function extractPackagingSignals(title: string): string[] {
  const signals: string[] = []
  if (title.length <= 50) signals.push(`Mobile-Safe Length (${title.length} chars)`)
  else if (title.length > 58) signals.push(`Long Title (${title.length} chars)`)
  if (/\d/.test(title)) signals.push("Includes Specific Number")
  if (title.includes("?")) signals.push("Question Hook")
  if (/[\(\[\|—–:]/.test(title)) signals.push("Framing Split / Brackets")
  if (/\b(why|how|secret|mistake|stop|never|best|worst|truth|actually|tested|hours|days)\b/i.test(title)) {
    signals.push("Curiosity / Proof Anchor")
  }
  return signals.slice(0, 3)
}

async function fetchLiveYouTubeOutliers(nicheQuery: string, limit: number, minRatio: number) {
  const publishedAfter = new Date(Date.now() - 90 * 86400 * 1000).toISOString()

  // 1. Search popular recent videos in this niche (cached 1h by youtube-api-guard)
  const searchRes = await fetchProtectedYouTubeApi({
    endpoint: "search",
    params: {
      part: "snippet",
      q: nicheQuery,
      type: "video",
      order: "viewCount",
      publishedAfter,
      maxResults: "16",
      relevanceLanguage: "en",
      fields: "items(id/videoId,snippet(channelId,channelTitle,title,publishedAt,thumbnails))",
    },
    costUnits: 100,
    ttlSeconds: 3600,
  })

  const searchItems: any[] = searchRes?.data?.items || []
  const videoIds = searchItems.map((i) => i?.id?.videoId).filter(Boolean)
  if (videoIds.length === 0) return null

  // 2. Batch fetch statistics + duration for those videos (1 unit)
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
  if (videoItems.length === 0) return null

  // Filter out ultra-short Shorts (< 65s) when possible so creators get packaging outliers
  const nonShorts = videoItems.filter((v) => parseIsoDurationSeconds(v?.contentDetails?.duration) >= 65)
  const pool = nonShorts.length >= 4 ? nonShorts : videoItems

  const channelIds = Array.from(
    new Set(pool.map((v) => v?.snippet?.channelId).filter(Boolean))
  ) as string[]

  // 3. Batch fetch all channels' baseline view counts (1 unit)
  const channelAvgMap: Record<string, number> = {}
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
      channelAvgMap[ch.id] = Math.max(1500, avg || Math.round(subs * 0.15) || 10000)
    }
  }

  const enriched = pool.map((v) => {
    const sn = v.snippet || {}
    const st = v.statistics || {}
    const videoViews = parseInt(st.viewCount || "0", 10)
    const chAvg = channelAvgMap[sn.channelId] || Math.max(5000, Math.round(videoViews / 3))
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
      channel_name: sn.channelTitle || "YouTube Creator",
      channel: sn.channelTitle || "YouTube Creator",
      channel_avg_views: chAvg,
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

  // Sort strictly by true outlier ratio first (or views fallback if tight)
  const sorted = [...enriched].sort((a, b) => b.outlier_ratio - a.outlier_ratio)
  const aboveMin = sorted.filter((x) => x.outlier_ratio >= Math.min(minRatio, 2.0))
  const finalOutliers = (aboveMin.length >= 3 ? aboveMin : sorted).slice(0, limit)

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

  return {
    niche: nicheQuery,
    total_scanned: pool.length,
    outliers: finalOutliers,
    niche_patterns: {
      formula_types: [
        "Specific Result + Clear Stakes",
        "Curiosity Gap Under 55 Chars",
        "Contrarian Comparison",
      ],
      avg_title_length: avgTitleLen,
      common_power_words: commonWords.length > 0 ? commonWords : [nicheQuery.toLowerCase()],
      number_usage_pct: numberPct,
    },
    top_formats: ["Deep-Dive Explainer", "Side-by-Side Test", "Breakdown Case Study"],
    is_live_youtube: true,
    compliance: YOUTUBE_COMPLIANCE_METADATA,
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const niche = searchParams.get("niche") || searchParams.get("q")
  const limit = Math.min(parseInt(searchParams.get("limit") || "10", 10), 16)
  const minRatio = parseFloat(searchParams.get("min_ratio") || "2.0")

  if (!niche || !niche.trim()) {
    return NextResponse.json({ error: "niche parameter required" }, { status: 400 })
  }

  const cleanNiche = niche.trim()

  // 1. Live YouTube Data API Outlier Engine (Real videos & computed channel average ratios)
  try {
    const liveData = await fetchLiveYouTubeOutliers(cleanNiche, limit, minRatio)
    if (liveData && liveData.outliers.length > 0) {
      return NextResponse.json({
        status: "success",
        data: liveData,
        source: "youtube_data_api_v3_live",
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
        return NextResponse.json(data)
      }
    }
  } catch {}

  // 3. Curated benchmark fallback only if both live APIs unavailable
  const benchmarkData = getResilientNicheOutliers(cleanNiche, limit)
  return NextResponse.json({
    status: "success",
    data: benchmarkData,
    source: "preyt_resilient_benchmark_engine",
  })
}
