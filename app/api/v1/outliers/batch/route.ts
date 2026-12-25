import { NextRequest } from "next/server"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { corsOptionsResponse, jsonWithCors } from "@/lib/server/api-v1-auth"
import { consumeCreditsForRequest, creditErrorResponse, isMasterPipelineRequest } from "@/lib/server/credits"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawIds = (searchParams.get("ids") || "").trim()
  const ids = Array.from(
    new Set(
      rawIds
        .split(",")
        .map((s) => s.trim())
        .filter((s) => /^[a-zA-Z0-9_-]{6,15}$/.test(s))
    )
  ).slice(0, 25)

  if (ids.length === 0) {
    return jsonWithCors({ status: "success", items: {} })
  }

  let creditExtra: Record<string, any> = {}
  if (!isMasterPipelineRequest(request)) {
    const creditOutcome = await consumeCreditsForRequest(request, "deep_research", {
      allowGuest: true,
      enforceGuestLimit: true,
    })
    if (!creditOutcome.ok) {
      const errBody = await creditErrorResponse(creditOutcome).json()
      return jsonWithCors(errBody, 402)
    }
    if (creditOutcome.balance) {
      creditExtra = { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
    }
  }

  try {
    const videosRes = await fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "snippet,statistics",
        id: ids.join(","),
        fields:
          "items(id,snippet(title,channelId,channelTitle),statistics(viewCount))",
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })

    const videoItems: any[] = videosRes?.data?.items || []
    const channelIds = Array.from(
      new Set(videoItems.map((v) => v?.snippet?.channelId).filter(Boolean))
    ) as string[]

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

    const items: Record<string, any> = {}
    for (const v of videoItems) {
      const sn = v.snippet || {}
      const views = parseInt(v?.statistics?.viewCount || "0", 10)
      const chAvg = channelAvgMap[sn.channelId] || Math.max(5000, Math.round(views / 1.5))
      const ratio = Math.round((views / chAvg) * 10) / 10
      const title = String(sn.title || "")
      items[v.id] = {
        video_id: v.id,
        title_length: title.length,
        mobile_safe: title.length <= 52,
        views,
        channel_avg_views: chAvg,
        outlier_ratio: ratio,
      }
    }

    return jsonWithCors({ status: "success", items, ...creditExtra })
  } catch (err: any) {
    return jsonWithCors({
      status: "fallback",
      items: {},
      note: err?.message || "YouTube API batch lookup unavailable",
    })
  }
}
