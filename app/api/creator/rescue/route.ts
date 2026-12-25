import { NextRequest, NextResponse } from "next/server"
import { consumeCreditsForRequest, creditErrorResponse } from "@/lib/server/credits"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function buildQuickTitleFlags(title: string): string[] {
  const flags: string[] = []
  const t = title.trim()
  if (t.length > 50) {
    flags.push(`Mobile feed cuts this title after 50 chars (${t.length} chars)`)
  }
  if (!/\d/.test(t) && t.length > 0) {
    flags.push("Add a concrete number or timeframe to boost specificity")
  }
  if (t.length > 0 && t.length < 24) {
    flags.push("Very short title — clarify the stakes or outcome")
  }
  return flags
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  let playlistId = (searchParams.get("playlistId") || "").trim()
  const handle = (searchParams.get("handle") || "").trim().replace(/^@/, "")

  try {
    if (!playlistId && handle) {
      const chRes = await fetchProtectedYouTubeApi({
        endpoint: "channels",
        params: {
          part: "contentDetails",
          forHandle: handle,
          fields: "items(contentDetails(relatedPlaylists/uploads))",
        },
        costUnits: 1,
        ttlSeconds: 1800,
      })
      playlistId = chRes.data?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads || ""
    }

    if (!playlistId) {
      return NextResponse.json(
        { error: "Provide playlistId or @handle to scan for underperforming uploads." },
        { status: 400 }
      )
    }

    const creditOutcome = await consumeCreditsForRequest(req, "rescue", {
      allowGuest: true,
      enforceGuestLimit: true,
    })
    if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)

    const plRes = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: {
        part: "contentDetails,snippet",
        playlistId,
        maxResults: "12",
        fields: "items(contentDetails/videoId,snippet(title,publishedAt,thumbnails))",
      },
      costUnits: 1,
      ttlSeconds: 1800,
    })

    const plItems = (plRes.data?.items || []) as Array<{
      contentDetails?: { videoId?: string }
      snippet?: { title?: string }
    }>
    const vIds: string[] = plItems
      .filter((x) => {
        const t = String(x?.snippet?.title || "").trim()
        return t !== "Private video" && t !== "Deleted video"
      })
      .map((x) => x?.contentDetails?.videoId)
      .filter((id): id is string => Boolean(id))

    if (vIds.length === 0) {
      return NextResponse.json({ success: true, avg_views: 0, alerts: [] })
    }

    const vRes = await fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "snippet,statistics,contentDetails",
        id: vIds.join(","),
        fields: "items(id,snippet(title,publishedAt,thumbnails),statistics(viewCount,likeCount))",
      },
      costUnits: 1,
      ttlSeconds: 1800,
    })

    const apiVideos = (vRes.data?.items || []) as Array<{
      id: string
      snippet?: {
        title?: string
        publishedAt?: string
        thumbnails?: {
          maxres?: { url?: string }
          high?: { url?: string }
          medium?: { url?: string }
        }
      }
      statistics?: { viewCount?: string }
    }>

    const rawVideos = apiVideos.map((v) => {
      const views = parseInt(v?.statistics?.viewCount || "0", 10)
      return {
        video_id: String(v.id),
        title: String(v?.snippet?.title || "Untitled"),
        published_at: String(v?.snippet?.publishedAt || ""),
        view_count: views,
        thumbnail_url:
          v?.snippet?.thumbnails?.maxres?.url ||
          v?.snippet?.thumbnails?.high?.url ||
          v?.snippet?.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
        youtube_url: `https://www.youtube.com/watch?v=${v.id}`,
      }
    })

    const nonZero = rawVideos.filter((v) => v.view_count > 0)
    const pool = nonZero.length >= 2 ? nonZero : rawVideos
    const avgViews =
      pool.length > 0
        ? Math.round(pool.reduce((s, v) => s + v.view_count, 0) / pool.length)
        : 0

    const alerts = rawVideos
      .map((v) => {
        const ratio = avgViews > 0 ? Math.round((v.view_count / avgViews) * 100) / 100 : 1
        return {
          ...v,
          performance_ratio: ratio,
          flags: buildQuickTitleFlags(v.title),
          suggested_short_title:
            v.title.length > 50 ? `${v.title.slice(0, 49).trimEnd()}…` : v.title,
        }
      })
      .filter((v) => v.performance_ratio < 0.85)

    return NextResponse.json({
      success: true,
      avg_views: avgViews,
      scanned_videos: rawVideos.length,
      alerts,
      ...(creditOutcome.balance
        ? { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
        : {}),
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to evaluate upload rescue status."
    return NextResponse.json(
      { error: msg },
      { status: 500 }
    )
  }
}
