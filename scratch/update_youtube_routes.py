import os

# 1. Update app/api/youtube/connect/route.ts
connect_file = os.path.join("app", "api", "youtube", "connect", "route.ts")

new_connect_code = '''import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { fetchProtectedYouTubeApi, YOUTUBE_COMPLIANCE_METADATA } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"

export const RECOMMENDED_CHANNELS = [
  { handle: "@MrBeast", title: "MrBeast", category: "Entertainment", avatarUrl: "https://yt3.ggpht.com/nxYrc_1_2f77DoBadyxMTmv7ZpRZapHR5jbuYe7PlPd5cIRJxtNNEYyOC0ZsxaDyJJzXrnJiuDE=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 524000000, subscriberText: "524M" },
  { handle: "@MKBHD", title: "Marques Brownlee", category: "Tech & Hardware", avatarUrl: "https://yt3.ggpht.com/qu4TmIaYUlS41-dJ9gZ7DUR3nilvmB5_11i6OKSdvNnBNiyOusZP1bMN6ICnuxtjFBb6ioKgRQ=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 19400000, subscriberText: "19.4M" },
  { handle: "@AliAbdaal", title: "Ali Abdaal", category: "Productivity", avatarUrl: "https://yt3.ggpht.com/ytc/AIdro_m2xx6mCZwsyjARnkwBKJxEv0FqGxGS2NwWNkjWH__Smw=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 5600000, subscriberText: "5.6M" },
  { handle: "@Veritasium", title: "Veritasium", category: "Science & Education", avatarUrl: "https://yt3.ggpht.com/7vCbvtCqtjQ3YLgsJt7Y952MQV1sBvhllSCSxHP8_sVZdcPCBrITfhkN2RdyCuwPnsByq-1GoA=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 16800000, subscriberText: "16.8M" },
  { handle: "@Fireship", title: "Fireship", category: "Software & Dev", avatarUrl: "https://yt3.ggpht.com/3fPNbkf_xPyCleq77ZhcxyeorY97NtMHVNUbaAON_RBDH9ydL4hJkjxC8x_4mpuopkB8oI7Ct6Y=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 3400000, subscriberText: "3.4M" },
  { handle: "@CleoAbram", title: "Cleo Abram", category: "Tech Explainer", avatarUrl: "https://yt3.ggpht.com/RdjombbmvvGQGTokXHgVRF7qijHDLcnXs7h4S6N0oOua-veEap9RO7htFE30v7xnWDM1GUlCmI4=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 2500000, subscriberText: "2.5M" },
  { handle: "@MagnatesMedia", title: "MagnatesMedia", category: "Faceless Video Essay", avatarUrl: "https://yt3.ggpht.com/sBhk8B2GlJ98LZl-GhrT-_A9B6HMKJ1CzPThl1tPgNOIoJ4HiFAEh7ZUFKtswFAs6CQIgSMk=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 1800000, subscriberText: "1.8M" },
  { handle: "@gordonramsay", title: "Gordon Ramsay", category: "Cooking & Culinary", avatarUrl: "https://yt3.ggpht.com/iu8M-gugkNvz-lHxC1sMEfAlL7ONWbP91c5SM9bb98oCJAcYUl0HIAMZFFR2Dd-soGag1Y1y8A=s800-c-k-c0x00ffffff-no-rj", subscriberCount: 20600000, subscriberText: "20.6M" },
]

function extractHandle(raw: string): string {
  if (!raw) return ""
  let s = raw.trim()
  if (s.includes("?")) s = s.split("?")[0]
  s = s.replace(/\\/+$/, "")
  if (s.includes("youtube.com/")) {
    const parts = s.split("youtube.com/")
    s = parts[parts.length - 1]
      .replace(/^(c\\/|user\\/|channel\\/)/, "")
      .replace(/^@/, "")
      .trim()
    return s
  }
  if (s.startsWith("@")) return s.slice(1)
  return s
}

// GET: Returns recommended channels for search recommendations
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = (searchParams.get("q") || "").toLowerCase().trim().replace(/^@/, "")
  
  if (!q) {
    return NextResponse.json({ recommendations: RECOMMENDED_CHANNELS })
  }

  const filtered = RECOMMENDED_CHANNELS.filter(c => 
    c.handle.toLowerCase().includes(q) || 
    c.title.toLowerCase().includes(q) || 
    c.category.toLowerCase().includes(q)
  )

  return NextResponse.json({ recommendations: filtered })
}

// POST: Lookup channel metadata + sync connection attribution to user in local DB
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawInput = body.handle || body.channelUrl || body.channel || ""

    if (!rawInput) {
      return NextResponse.json({ error: "Missing YouTube channel handle or URL" }, { status: 400 })
    }

    const clean = extractHandle(rawInput)

    // 1. Fetch channel metadata by handle with Quota & Partial Response Protection
    let channelData: any = null
    try {
      const result = await fetchProtectedYouTubeApi({
        endpoint: "channels",
        params: {
          part: "snippet,statistics,contentDetails",
          forHandle: clean,
          fields: "items(id,snippet(title,description,customUrl,thumbnails,country),statistics(subscriberCount,videoCount,viewCount),contentDetails(relatedPlaylists/uploads))"
        },
        costUnits: 1,
        ttlSeconds: 1800 // 30 min cache
      })
      channelData = result.data
    } catch (e: any) {
      console.warn("[PreYT Connect] Handle lookup notice:", e?.message)
    }

    // Fallback: If not found by forHandle, try searching by query (costs 100 quota units, cached for 1 hour)
    if (!channelData?.items || channelData.items.length === 0) {
      try {
        const searchResult = await fetchProtectedYouTubeApi({
          endpoint: "search",
          params: {
            part: "snippet",
            type: "channel",
            q: clean,
            maxResults: "1",
            fields: "items(id/channelId,snippet/channelId)"
          },
          costUnits: 100,
          ttlSeconds: 3600 // 1 hour cache
        })
        const foundChannelId = searchResult.data.items?.[0]?.snippet?.channelId || searchResult.data.items?.[0]?.id?.channelId
        if (foundChannelId) {
          const idResult = await fetchProtectedYouTubeApi({
            endpoint: "channels",
            params: {
              part: "snippet,statistics,contentDetails",
              id: foundChannelId,
              fields: "items(id,snippet(title,description,customUrl,thumbnails,country),statistics(subscriberCount,videoCount,viewCount),contentDetails(relatedPlaylists/uploads))"
            },
            costUnits: 1,
            ttlSeconds: 1800
          })
          channelData = idResult.data
        }
      } catch (err: any) {
        console.warn("[PreYT Connect] Channel search notice:", err?.message)
      }
    }

    if (!channelData?.items || channelData.items.length === 0) {
      return NextResponse.json(
        { error: `No YouTube channel found for "@${clean}". Check the handle spelling.` },
        { status: 404 }
      )
    }

    const item = channelData.items[0]
    const snippet = item.snippet || {}
    const stats = item.statistics || {}
    const contentDetails = item.contentDetails || {}

    const channel = {
      id: item.id,
      handle: snippet.customUrl ? (snippet.customUrl.startsWith("@") ? snippet.customUrl : `@${snippet.customUrl}`) : `@${clean}`,
      title: snippet.title || clean,
      description: snippet.description || "",
      avatarUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || "",
      subscriberCount: Number(stats.subscriberCount || 0),
      videoCount: Number(stats.videoCount || 0),
      totalViews: Number(stats.viewCount || 0),
      uploadsPlaylistId: contentDetails.relatedPlaylists?.uploads || "",
      country: snippet.country || "US"
    }

    // 2. Fetch top 4 recent uploads if playlist available
    let recentVideos: any[] = []
    if (channel.uploadsPlaylistId) {
      try {
        const playlistResult = await fetchProtectedYouTubeApi({
          endpoint: "playlistItems",
          params: {
            part: "snippet,contentDetails",
            playlistId: channel.uploadsPlaylistId,
            maxResults: "4",
            fields: "items(id,contentDetails/videoId,snippet(title,publishedAt,thumbnails))"
          },
          costUnits: 1,
          ttlSeconds: 1800
        })

        if (playlistResult.data.items && Array.isArray(playlistResult.data.items)) {
          recentVideos = playlistResult.data.items.map((v: any) => ({
            id: v.contentDetails?.videoId || v.id,
            title: v.snippet?.title || "Untitled Video",
            publishedAt: v.snippet?.publishedAt,
            thumbnailUrl: v.snippet?.thumbnails?.high?.url || v.snippet?.thumbnails?.medium?.url || ""
          }))
        }
      } catch (e) {
        console.warn("[PreYT Connect] Could not fetch recent uploads:", e)
      }
    }

    // 3. User Attribution: Sync connected channel to local SQLite (backend/storage/preyt.db)
    try {
      let userId = body.user_id || body.userId
      let userEmail = body.user_email || body.email
      let userName = body.user_name || body.name

      if (!userEmail) {
        const sessionCookie = req.cookies.get("preyt_session_data")?.value
        if (sessionCookie) {
          try {
            const parsed = JSON.parse(Buffer.from(decodeURIComponent(sessionCookie), "base64").toString("utf-8"))
            if (parsed?.user?.email) {
              userEmail = parsed.user.email
              userId = parsed.user.id || userId
              userName = parsed.user.full_name || userName
            }
          } catch {}
        }
      }

      if (userEmail) {
        const backendUrl = getBackendBaseUrl()
        fetch(`${backendUrl}/admin/sync-user`, {
          method: "POST",
          headers: getBackendHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            user_id: userId || `usr_${Date.now()}`,
            email: userEmail,
            full_name: userName || "Creator",
            avatar_url: channel.avatarUrl,
            youtube_channel: channel
          })
        }).catch(err => {
          console.warn("[PreYT Connect] User attribution sync warning:", err?.message)
        })
      }
    } catch {
      // Non-blocking
    }

    return NextResponse.json({
      success: true,
      channel,
      recentVideos,
      compliance: YOUTUBE_COMPLIANCE_METADATA
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to lookup YouTube channel" },
      { status: 500 }
    )
  }
}
'''

with open(connect_file, "w", encoding="utf-8") as f:
    f.write(new_connect_code)

print("[OK] app/api/youtube/connect/route.ts upgraded with Protected API Guard & Quota Tracking.")

# 2. Update app/api/youtube/videos/route.ts
videos_file = os.path.join("app", "api", "youtube", "videos", "route.ts")

new_videos_code = '''import { NextResponse } from "next/server"
import { fetchProtectedYouTubeApi, YOUTUBE_COMPLIANCE_METADATA } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"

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

    if (!playlistId) {
      return NextResponse.json({ error: "Missing playlistId" }, { status: 400 })
    }

    // 1. Fetch uploads playlist items with Quota & Partial Response Protection (1 Unit)
    const playlistResult = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: {
        part: "snippet,contentDetails",
        playlistId,
        maxResults: String(maxResults),
        fields: "items(contentDetails/videoId,snippet(title,publishedAt,thumbnails))"
      },
      costUnits: 1,
      ttlSeconds: 3600 // 1 hour cache
    })

    const playlistData = playlistResult.data
    if (!playlistData.items || playlistData.items.length === 0) {
      return NextResponse.json({ success: true, videos: [], compliance: YOUTUBE_COMPLIANCE_METADATA })
    }

    // Extract video IDs for comma-separated batching (Section 5 Quota Optimization)
    const videoIds: string[] = playlistData.items
      .map((item: any) => item.contentDetails?.videoId)
      .filter(Boolean)

    if (videoIds.length === 0) {
      return NextResponse.json({ success: true, videos: [], compliance: YOUTUBE_COMPLIANCE_METADATA })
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
      ttlSeconds: 3600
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
    const rawVideos = playlistData.items.map((item: any) => {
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

    const avgViews = rawVideos.length > 0
      ? rawVideos.reduce((sum: number, v: any) => sum + v.viewCount, 0) / rawVideos.length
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
      compliance: YOUTUBE_COMPLIANCE_METADATA
    })
  } catch (err: any) {
    console.error("YouTube videos route error:", err)
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 })
  }
}
'''

with open(videos_file, "w", encoding="utf-8") as f:
    f.write(new_videos_code)

print("[OK] app/api/youtube/videos/route.ts upgraded with Protected API Guard & Quota Tracking.")
