import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  consumeCreditsForRequest,
  creditErrorResponse,
  getPlanEntitlements,
  resolveRequestUser,
} from "@/lib/server/credits"
import {
  updateRegisteredUser,
  type TrackedCompetitorRecord,
} from "@/lib/server/user-store"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function cleanHandleInput(raw: string): string {
  let s = raw.trim()
  if (s.includes("?")) s = s.split("?")[0]
  s = s.replace(/\/+$/, "")
  if (s.includes("youtube.com/")) {
    const parts = s.split("youtube.com/")
    s = parts[parts.length - 1].replace(/^(c\/|user\/|channel\/)/, "")
  }
  return s.replace(/^@/, "").trim()
}

async function enrichCompetitorSnapshot(comp: TrackedCompetitorRecord) {
  if (!comp.id) return { ...comp, latest_video: null }
  try {
    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "contentDetails,statistics",
        id: comp.id,
        fields:
          "items(statistics(subscriberCount,viewCount),contentDetails(relatedPlaylists/uploads))",
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })
    const item = chRes.data?.items?.[0]
    const uploadsId = item?.contentDetails?.relatedPlaylists?.uploads
    const subs = parseInt(item?.statistics?.subscriberCount || "0", 10)
    if (!uploadsId) {
      return {
        ...comp,
        subscriberCount: subs || comp.subscriberCount || 0,
        latest_video: null,
      }
    }

    const plRes = await fetchProtectedYouTubeApi({
      endpoint: "playlistItems",
      params: {
        part: "contentDetails,snippet",
        playlistId: uploadsId,
        maxResults: "6",
        fields: "items(contentDetails/videoId,snippet(title,publishedAt))",
      },
      costUnits: 1,
      ttlSeconds: 1800,
    })
    const vIds: string[] = (plRes.data?.items || [])
      .map((x: { contentDetails?: { videoId?: string } }) => x?.contentDetails?.videoId)
      .filter((id: string | undefined): id is string => Boolean(id))

    if (vIds.length === 0) {
      return { ...comp, subscriberCount: subs || comp.subscriberCount || 0, latest_video: null }
    }

    const vRes = await fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "snippet,statistics",
        id: vIds.join(","),
        fields: "items(id,snippet(title,publishedAt,thumbnails),statistics(viewCount))",
      },
      costUnits: 1,
      ttlSeconds: 1800,
    })
    const videos = (vRes.data?.items || []) as Array<{
      id: string
      snippet?: {
        title?: string
        thumbnails?: { high?: { url?: string } }
      }
      statistics?: { viewCount?: string }
    }>
    if (videos.length === 0) {
      return { ...comp, subscriberCount: subs || comp.subscriberCount || 0, latest_video: null }
    }

    const viewsList = videos.map((v) => parseInt(v?.statistics?.viewCount || "0", 10))
    const avg = viewsList.reduce((a, b) => a + b, 0) / Math.max(1, viewsList.length)
    const latest = videos[0]
    const latestViews = parseInt(latest?.statistics?.viewCount || "0", 10)
    const ratio = avg > 0 ? Math.round((latestViews / avg) * 100) / 100 : 1

    return {
      ...comp,
      subscriberCount: subs || comp.subscriberCount || 0,
      latest_video: {
        video_id: latest.id,
        title: latest?.snippet?.title || "Untitled",
        views: latestViews,
        avg_views: Math.round(avg),
        outlier_ratio: ratio,
        thumbnail_url:
          latest?.snippet?.thumbnails?.high?.url ||
          `https://i.ytimg.com/vi/${latest.id}/hqdefault.jpg`,
        youtube_url: `https://www.youtube.com/watch?v=${latest.id}`,
      },
    }
  } catch {
    return { ...comp, latest_video: null }
  }
}

export async function GET(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({
      authenticated: false,
      max_competitors: 2,
      plan_tier: "free",
      competitors: [],
    })
  }

  const ent = getPlanEntitlements(user.plan_tier)
  const tracked = user.tracked_competitors || []
  const searchParams = new URL(req.url).searchParams
  const enrich = searchParams.get("enrich") !== "0"
  const forceRefresh = searchParams.get("refresh") === "1"

  let creditExtra: Record<string, any> = {}
  if (forceRefresh && tracked.length > 0) {
    const creditOutcome = await consumeCreditsForRequest(req, "competitors", { allowGuest: false })
    if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)
    if (creditOutcome.balance) {
      creditExtra = { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
    }
  }

  const items = enrich
    ? await Promise.all(tracked.slice(0, ent.maxCompetitors).map(enrichCompetitorSnapshot))
    : tracked

  return NextResponse.json({
    authenticated: true,
    plan_tier: ent.tier,
    plan_name: ent.displayName,
    max_competitors: ent.maxCompetitors,
    competitors: items,
    ...creditExtra,
  })
}

const addCompetitorSchema = z.object({
  handle: z.string().trim().max(200).optional(),
  channel: z.string().trim().max(200).optional(),
})

export async function POST(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json(
      { error: "Sign in free to save and monitor competitor channels." },
      { status: 401 }
    )
  }

  const parsed = await parseJsonBody(req, addCompetitorSchema)
  if (!parsed.ok) return parsed.response
  const rawHandle = String(parsed.data.handle || parsed.data.channel || "").trim()
  if (!rawHandle) {
    return NextResponse.json(
      { error: "Provide a YouTube @handle or channel URL." },
      { status: 400 }
    )
  }

  const clean = cleanHandleInput(rawHandle)
  const ent = getPlanEntitlements(user.plan_tier)
  const existing = user.tracked_competitors || []

  if (
    existing.some(
      (c) => c.handle.replace(/^@/, "").toLowerCase() === clean.toLowerCase()
    )
  ) {
    return NextResponse.json({
      success: true,
      already_tracked: true,
      max_competitors: ent.maxCompetitors,
      competitors: existing,
    })
  }

  if (existing.length >= ent.maxCompetitors) {
    return NextResponse.json(
      {
        error: `Competitor limit reached (${existing.length}/${ent.maxCompetitors} on ${ent.displayName}). Upgrade to Pro for 10 tracked competitors or Pro Max for 30.`,
        code: "COMPETITOR_LIMIT_REACHED",
        max_competitors: ent.maxCompetitors,
        upgrade_url: "/dashboard/billing",
      },
      { status: 402 }
    )
  }

  const creditOutcome = await consumeCreditsForRequest(req, "competitors", { allowGuest: false })
  if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)

  let resolvedChannel: TrackedCompetitorRecord | null = null
  try {
    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "snippet,statistics",
        forHandle: clean,
        fields: "items(id,snippet(title,customUrl,thumbnails),statistics(subscriberCount))",
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })
    const item = chRes.data?.items?.[0]
    if (item) {
      const handleStr = item.snippet?.customUrl || `@${clean}`
      resolvedChannel = {
        id: item.id,
        handle: handleStr.startsWith("@") ? handleStr : `@${handleStr}`,
        title: item.snippet?.title || clean,
        avatarUrl:
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url ||
          "",
        subscriberCount: parseInt(item.statistics?.subscriberCount || "0", 10),
        added_at: new Date().toISOString(),
      }
    }
  } catch {}

  if (!resolvedChannel) {
    return NextResponse.json(
      { error: `Could not find YouTube channel "${rawHandle}". Check the @handle and try again.` },
      { status: 404 }
    )
  }

  const nextList = [resolvedChannel, ...existing]
  updateRegisteredUser(user.email || user.id, {
    tracked_competitors: nextList,
  })

  const enriched = await enrichCompetitorSnapshot(resolvedChannel)

  return NextResponse.json({
    success: true,
    added: enriched,
    max_competitors: ent.maxCompetitors,
    competitors: nextList,
    ...(creditOutcome.balance
      ? { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
      : {}),
  })
}

export async function DELETE(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const handle = new URL(req.url).searchParams.get("handle") || ""
  const clean = cleanHandleInput(handle).toLowerCase()
  if (!clean) {
    return NextResponse.json({ error: "Missing handle" }, { status: 400 })
  }

  const nextList = (user.tracked_competitors || []).filter(
    (c) => c.handle.replace(/^@/, "").toLowerCase() !== clean && c.id?.toLowerCase() !== clean
  )
  updateRegisteredUser(user.email || user.id, {
    tracked_competitors: nextList,
  })

  return NextResponse.json({
    success: true,
    competitors: nextList,
  })
}
