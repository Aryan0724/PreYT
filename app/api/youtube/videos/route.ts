import { NextResponse } from "next/server"
import { fetchProtectedYouTubeApi, YOUTUBE_COMPLIANCE_METADATA } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

function formatViewCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

function relativeTime(publishedAt: string): string {
  try {
    const diff = Date.now() - new Date(publishedAt).getTime()
    const days = Math.floor(diff / 86400000)
    if (days < 1) return "Today"
    if (days === 1) return "Yesterday"
    if (days < 7) return `${days} days ago`
    const weeks = Math.floor(days / 7)
    if (weeks < 5) return `${weeks} week${weeks > 1 ? "s" : ""} ago`
    const months = Math.floor(days / 30)
    if (months < 13) return `${months} month${months > 1 ? "s" : ""} ago`
    return `${Math.floor(months / 12)} year${Math.floor(months / 12) > 1 ? "s" : ""} ago`
  } catch {
    return "Recently"
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const playlistId = searchParams.get("playlistId") || ""
    const maxResults = Math.min(parseInt(searchParams.get("maxResults") || "10", 10), 25)
    const forceRefresh = searchParams.get("refresh") === "1" || searchParams.get("refresh") === "true"

    if (!playlistId) {
      return NextResponse.json({ error: "Missing playlistId" }, { status: 400 })
    }

    // 1. Fetch uploads playlist items with Quota & Partial Response Protection (1 Unit)
    // Short 60s TTL (or live bypass on refresh=1) so newly uploaded videos surface promptly
    const playlistResult = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: {
        part: "snippet,contentDetails",
        playlistId,
        maxResults: String(maxResults),
        fields: "items(contentDetails/videoId,snippet(title,publishedAt,thumbnails))"
      },
      costUnits: 1,
      ttlSeconds: 60,
      forceRefresh
    })

    const playlistData = playlistResult.data
    if (!playlistData.items || playlistData.items.length === 0) {
      return NextResponse.json(
        { success: true, videos: [], compliance: YOUTUBE_COMPLIANCE_METADATA },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      )
    }

    // Extract video IDs for comma-separated batching (Section 5 Quota Optimization)
    const videoIds: string[] = playlistData.items
      .filter((item: any) => {
        const t = String(item?.snippet?.title || "").trim()
        return t !== "Private video" && t !== "Deleted video"
      })
      .map((item: any) => item.contentDetails?.videoId)
      .filter(Boolean)

    if (videoIds.length === 0) {
      return NextResponse.json(
        { success: true, videos: [], compliance: YOUTUBE_COMPLIANCE_METADATA },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      )
    }

    // 2. Batch fetch video statistics (viewCount, likeCount, duration) in ONE call (1 Unit)
    const videosResult = await fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "statistics,contentDetails,snippet",
        id: videoIds.join(","),
        fields: "items(id,snippet(title,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))"
      },
      costUnits: 1,
      ttlSeconds: 120,
      forceRefresh
    })

    const videosData = videosResult.data
    const statsMap: Record<string, any> = {}
    for (const item of (videosData.items || [])) {
      statsMap[item.id] = {
        viewCount: parseInt(item.statistics?.viewCount || "0", 10),
        likeCount: parseInt(item.statistics?.likeCount || "0", 10),
        commentCount: parseInt(item.statistics?.commentCount || "0", 10),
        duration: item.contentDetails?.duration || "",
      }
    }

    // 3. Build enriched video list (Zero server image caching - direct YouTube CDN URLs)
    const rawVideos = playlistData.items
      .filter((item: any) => {
        const t = String(item?.snippet?.title || "").trim()
        return t !== "Private video" && t !== "Deleted video" && Boolean(item.contentDetails?.videoId)
      })
      .map((item: any) => {
        const videoId = item.contentDetails?.videoId || ""
        const snippet = item.snippet || {}
        const stats = statsMap[videoId] || {}
        return {
          videoId,
          title: snippet.title || "Untitled",
          thumbnailUrl:
            snippet.thumbnails?.maxres?.url ||
            snippet.thumbnails?.high?.url ||
            snippet.thumbnails?.medium?.url ||
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          publishedAt: snippet.publishedAt || "",
          viewCount: stats.viewCount || 0,
          likeCount: stats.likeCount || 0,
        }
      })

    const nonZeroVideos = rawVideos.filter((v: any) => v.viewCount > 0)
    const avgPool = nonZeroVideos.length >= 2 ? nonZeroVideos : rawVideos
    const avgViews = avgPool.length > 0
      ? avgPool.reduce((sum: number, v: any) => sum + v.viewCount, 0) / avgPool.length
      : 0

    const videos = rawVideos.map((v: any) => {
      const ratio = avgViews > 0 ? v.viewCount / avgViews : 1
      let status: string
      let statusColor: string
      if (ratio >= 1.5) {
        status = "OUTPERFORMED"
        statusColor = "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
      } else if (ratio >= 0.75) {
        status = "STABLE"
        statusColor = "text-blue-400 bg-blue-500/10 border border-blue-500/20"
      } else {
        status = "UNDERPERFORMING"
        statusColor = "text-rose-400 bg-rose-500/10 border border-rose-500/20"
      }

      return {
        videoId: v.videoId,
        title: v.title,
        thumbnailUrl: v.thumbnailUrl,
        publishedAt: v.publishedAt,
        viewCount: v.viewCount,
        viewCountFormatted: formatViewCount(v.viewCount),
        likeCount: v.likeCount,
        relativeTime: relativeTime(v.publishedAt),
        status,
        statusColor,
        performanceRatio: Math.round(ratio * 100) / 100,
        youtubeUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
      }
    })

    return NextResponse.json({
      success: true,
      videos,
      avgViews: Math.round(avgViews),
      refreshed: !playlistResult.fromCache,
      compliance: YOUTUBE_COMPLIANCE_METADATA
    }, {
      headers: { "Cache-Control": "no-store, max-age=0" }
    })
  } catch (err: any) {
    console.error("YouTube videos route error:", err)
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 })
  }
}
