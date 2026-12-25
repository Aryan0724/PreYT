import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { getPlanEntitlements } from "@/lib/server/credits"
import { requireAuthSession } from "@/lib/server/token-crypto"
import { findRegisteredUser, updateRegisteredUser } from "@/lib/server/user-store"
import { parseJsonBody } from "@/lib/server/validation"
import { fetchProtectedYouTubeApi, YOUTUBE_COMPLIANCE_METADATA } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const connectChannelSchema = z.object({
  handle: z.string().trim().optional(),
  channelUrl: z.string().trim().optional(),
  channel: z.string().trim().optional(),
  forceRefresh: z.boolean().optional(),
  add_channel: z.boolean().optional(),
  user_id: z.string().trim().optional(),
  userId: z.string().trim().optional(),
  user_email: z.string().trim().optional(),
  email: z.string().trim().optional(),
  user_name: z.string().trim().optional(),
  name: z.string().trim().optional(),
})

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
  s = s.replace(/\/+$/, "")
  if (s.includes("youtube.com/")) {
    const parts = s.split("youtube.com/")
    s = parts[parts.length - 1]
      .replace(/^(c\/|user\/|channel\/)/, "")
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

// POST: Authenticated channel connect + sync attribution to user in DB
export async function POST(req: NextRequest) {
  const session = requireAuthSession(req)
  if (!session.authenticated) {
    return session.response
  }

  const parsed = await parseJsonBody(req, connectChannelSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const rawInput = body.handle || body.channelUrl || body.channel || ""
    const forceRefresh = Boolean(body.forceRefresh)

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
        ttlSeconds: 180,
        forceRefresh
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
            ttlSeconds: 180,
            forceRefresh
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
          ttlSeconds: 60,
          forceRefresh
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

    // 3. Enforce maxChannels entitlement & sync connected channel for verified caller
    let maxChannelsAllowed = 1
    try {
      const verifiedUser = findRegisteredUser(session.userId)
      const userId = verifiedUser?.id || session.userId
      const userEmail = verifiedUser?.email || body.user_email || body.email
      const userName = verifiedUser?.full_name || body.user_name || body.name
      const ent = getPlanEntitlements(verifiedUser?.plan_tier)
      maxChannelsAllowed = ent.maxChannels

      const existingChannels = verifiedUser?.connected_channels || []
      const alreadyConnected = existingChannels.some(
        (c) => c.id === channel.id || c.handle.toLowerCase() === channel.handle.toLowerCase()
      )
      if (body.add_channel && !alreadyConnected && existingChannels.length >= ent.maxChannels) {
        return NextResponse.json(
          {
            error: `Channel limit reached (${existingChannels.length}/${ent.maxChannels} on ${ent.displayName}). Upgrade to Pro for 3 channels or Pro Max for 10.`,
            code: "CHANNEL_LIMIT_REACHED",
            max_channels: ent.maxChannels,
            upgrade_url: "/dashboard/billing",
          },
          { status: 402 }
        )
      }

      if (verifiedUser) {
        const nextEntry = { id: channel.id, handle: channel.handle, name: channel.title }
        const mergedChannels = alreadyConnected
          ? existingChannels.map((c) => (c.id === channel.id ? nextEntry : c))
          : body.add_channel
          ? [nextEntry, ...existingChannels].slice(0, ent.maxChannels)
          : [nextEntry, ...existingChannels.filter((c) => c.id !== channel.id)].slice(0, ent.maxChannels)

        updateRegisteredUser(verifiedUser.email || verifiedUser.id, {
          connected_channels: mergedChannels,
          connected_channel: {
            id: channel.id,
            name: channel.title,
            handle: channel.handle,
            subscribers: channel.subscriberCount,
            views: channel.totalViews,
            videos: channel.videoCount,
            avatar: channel.avatarUrl,
          },
        })
      }

      if (userEmail) {
        const backendUrl = getBackendBaseUrl()
        fetch(`${backendUrl}/admin/sync-user`, {
          method: "POST",
          headers: getBackendHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            user_id: userId,
            email: userEmail,
            full_name: userName || "Creator",
            avatar_url: channel.avatarUrl,
            youtube_channel: channel
          })
        }).catch(err => {
          console.warn("[PreYT Connect] User attribution sync warning:", err?.message)
        })
      }
    } catch (syncErr) {
      console.warn("[PreYT Connect] User attribution non-fatal notice:", syncErr)
    }

    return NextResponse.json({
      success: true,
      channel,
      max_channels: maxChannelsAllowed,
      recentVideos,
      compliance: YOUTUBE_COMPLIANCE_METADATA
    }, {
      headers: { "Cache-Control": "no-store, max-age=0" }
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to lookup YouTube channel" },
      { status: 500 }
    )
  }
}
