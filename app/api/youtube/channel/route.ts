import { NextResponse } from "next/server"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

// -----------------------------------------------------------------------
// Helper: extract the bare handle from any channel URL format
// Supports: @handle, youtube.com/@handle, youtube.com/c/name, etc.
// -----------------------------------------------------------------------
function extractHandle(raw: string): string {
  if (!raw) return ""
  let s = raw.trim()
  // Strip query parameters
  if (s.includes("?")) {
    s = s.split("?")[0]
  }
  // Strip trailing slashes
  s = s.replace(/\/+$/, "")
  // youtube.com/... URL
  if (s.includes("youtube.com/")) {
    const parts = s.split("youtube.com/")
    s = parts[parts.length - 1]
      .replace(/^(c\/|user\/|channel\/)/, "")
      .replace(/^@/, "")
      .trim()
    return s
  }
  // @handle bare
  if (s.startsWith("@")) return s.slice(1)
  return s
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const rawHandle = searchParams.get("handle") || ""
    const rawId = (searchParams.get("id") || "").trim()
    const includeVideos = searchParams.get("includeVideos") === "1"
    const forceRefresh = searchParams.get("refresh") === "1" || searchParams.get("refresh") === "true"

    if (!rawHandle && !rawId) {
      return NextResponse.json({ error: "Missing channel handle or id" }, { status: 400 })
    }

    const handle = extractHandle(rawHandle)

    // ------------------------------------------------------------------
    // 1. Fetch channel metadata via channel ID (if provided) or @handle
    // ------------------------------------------------------------------
    const lookupParams: Record<string, string> = {
      part: "snippet,statistics,contentDetails",
      ...(rawId ? { id: rawId } : { forHandle: handle }),
    }
    let channelResult = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: lookupParams,
      costUnits: 1,
      ttlSeconds: 180,
      forceRefresh,
    })
    let channelData = channelResult.data

    // Fallback to handle lookup if id lookup yielded no items and handle is provided
    if ((!channelData?.items || channelData.items.length === 0) && rawId && handle) {
      channelResult = await fetchProtectedYouTubeApi({
        endpoint: "channels",
        params: {
          part: "snippet,statistics,contentDetails",
          forHandle: handle,
        },
        costUnits: 1,
        ttlSeconds: 180,
        forceRefresh,
      })
      channelData = channelResult.data
    }

    if (!channelData?.items || channelData.items.length === 0) {
      return NextResponse.json({ error: `No channel found for ${rawId || `@${handle}`}` }, { status: 404 })
    }

    const channel = channelData.items[0]
    const snippet = channel.snippet || {}
    const stats = channel.statistics || {}
    const contentDetails = channel.contentDetails || {}

    const uploadsPlaylistId = contentDetails.relatedPlaylists?.uploads || null
    let recentVideos: Array<{ id: string; title: string; publishedAt?: string; thumbnailUrl: string }> = []

    if (includeVideos && uploadsPlaylistId) {
      try {
        const plResult = await fetchProtectedYouTubeApi({
          endpoint: "playlistItems",
          params: {
            part: "snippet,contentDetails",
            playlistId: uploadsPlaylistId,
            maxResults: "4",
          },
          costUnits: 1,
          ttlSeconds: 60,
          forceRefresh,
        })
        const plJson = plResult.data
        recentVideos = (plJson?.items || [])
          .filter((v: any) => {
            const t = String(v?.snippet?.title || "").trim()
            return t !== "Private video" && t !== "Deleted video"
          })
          .map((v: any) => ({
            id: v?.contentDetails?.videoId || v?.id || "",
            title: v?.snippet?.title || "Untitled Video",
            publishedAt: v?.snippet?.publishedAt,
            thumbnailUrl: v?.snippet?.thumbnails?.high?.url || v?.snippet?.thumbnails?.medium?.url || "",
          }))
      } catch (plErr) {
        console.warn("[youtube/channel] Recent videos fetch notice:", plErr)
      }
    }

    return NextResponse.json({
      success: true,
      channel: {
        id: channel.id,
        handle: snippet.customUrl ? (snippet.customUrl.startsWith("@") ? snippet.customUrl : `@${snippet.customUrl}`) : `@${handle || channel.id}`,
        title: snippet.title || handle || channel.id,
        description: (snippet.description || "").slice(0, 200),
        avatarUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || null,
        subscriberCount: parseInt(stats.subscriberCount || "0"),
        videoCount: parseInt(stats.videoCount || "0"),
        totalViews: parseInt(stats.viewCount || "0"),
        uploadsPlaylistId,
        country: snippet.country || null,
        publishedAt: snippet.publishedAt || null,
      },
      ...(includeVideos ? { recentVideos } : {}),
    }, {
      headers: { "Cache-Control": "no-store, max-age=0" }
    })
  } catch (err: any) {
    console.error("YouTube channel route error:", err)
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 })
  }
}
