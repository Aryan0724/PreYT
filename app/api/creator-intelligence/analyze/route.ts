import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import crypto from "crypto"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { callGeminiJson } from "@/lib/server/gemini-json"
import { detectChannelNiche, extractChannelTopicQuery } from "@/lib/channel-niche"
import {
  buildTopicGapComparisons,
  computeDimensionScorecard,
  computeMomentum,
  computeUploadCadence,
  deriveCreatorArchetype,
  enrichVideos,
  formatChannelAge,
  formatCompact,
  formatDuration,
  mean,
  median,
  parseChannelIdentifier,
  parseIsoDurationSeconds,
  round,
} from "@/lib/creator-intelligence/scoring"
import {
  REPORT_TTL_MS,
  getInFlightAnalysis,
  getPublicCreatorReport,
  normalizeReportSlug,
  savePublicCreatorReport,
  setInFlightAnalysis,
} from "@/lib/server/creator-intelligence-store"
import type {
  ActionPlanWeek,
  BottleneckItem,
  CompetitorOutperformanceItem,
  CompetitorProfile,
  CreatorIntelligenceReport,
  OpportunityIdea,
} from "@/lib/creator-intelligence/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

const requestSchema = z.object({
  input: z.string().trim().min(2, "Enter a YouTube channel handle, username, or URL.").max(240),
  refresh: z.boolean().optional().default(false),
  stream: z.boolean().optional().default(true),
})

interface AiSynthesisPayload {
  secondary_niches?: string[]
  channel_dna?: {
    dominant_themes?: string[]
    emotional_triggers?: string[]
    winning_formats?: string[]
    winning_title_patterns?: string[]
    winning_thumbnail_patterns?: string[]
    audience_appeal?: string
    content_personality?: string
    strongest_publishing_format?: string
  }
  strengths?: string[]
  weaknesses?: string[]
  priorities?: string[]
  surprise_insight?: string
  why_competitors_outperform?: Array<{
    title?: string
    evidence?: string
    competitor_name?: string
    metric_comparison?: string
    confidence?: "high" | "medium"
  }>
  competitor_winning_strategies?: string[]
  how_to_beat_competitors?: string[]
  positioning_summary?: string
  breakout_reasons?: Array<{ videoId?: string; reasons?: string[] }>
  underperform_reasons?: Array<{ videoId?: string; reasons?: string[] }>
  opportunities?: Array<{
    title?: string
    thumbnail_concept?: string
    thumb_text?: string
    opening_hook?: string
    recommended_format?: string
    why_it_fits?: string
    evidence?: string
    opportunity_score?: number
  }>
  bottlenecks?: Array<{
    title?: string
    severity?: "critical" | "high" | "medium"
    evidence?: string
    why_it_matters?: string
    solution?: string
  }>
  action_plan?: {
    recommended_cadence?: string
    weeks?: Array<{
      week?: number
      theme?: string
      goal?: string
      tasks?: string[]
      experiments?: string[]
      kpis?: string[]
    }>
  }
  share_card?: {
    headline_strength?: string
    headline_weakness?: string
    surprise_insight?: string
    competitor_position?: string
    top_opportunity?: string
  }
}

async function resolveTargetChannel(rawInput: string) {
  const parsed = parseChannelIdentifier(rawInput)
  if (!parsed.value) throw new Error("Please enter a valid YouTube handle, channel ID, or URL.")

  const tryFetch = async (params: Record<string, string>) => {
    const res = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "snippet,statistics,contentDetails,brandingSettings",
        ...params,
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })
    return res.data?.items?.[0] || null
  }

  let channel: any = null
  if (parsed.type === "channelId") {
    channel = await tryFetch({ id: parsed.value })
  } else if (parsed.type === "handle") {
    channel = await tryFetch({ forHandle: parsed.value })
    if (!channel) {
      channel = await tryFetch({ forUsername: parsed.value }).catch(() => null)
    }
  }

  // Fallback: YouTube channel search for bare usernames/names
  if (!channel) {
    const searchRes = await fetchProtectedYouTubeApi({
      endpoint: "search",
      params: {
        part: "snippet",
        type: "channel",
        q: parsed.value,
        maxResults: "1",
        fields: "items(id/channelId,snippet/channelId)",
      },
      costUnits: 100,
      ttlSeconds: 3600,
    })
    const foundId =
      searchRes.data?.items?.[0]?.id?.channelId ||
      searchRes.data?.items?.[0]?.snippet?.channelId
    if (foundId) {
      channel = await tryFetch({ id: foundId })
    }
  }

  if (!channel) {
    return null
  }
  return channel
}

async function fetchChannelRecentVideos(uploadsPlaylistId: string, maxResults = 36) {
  if (!uploadsPlaylistId) return []
  const plRes = await fetchProtectedYouTubeApi({
    endpoint: "playlistItems",
    params: {
      part: "snippet,contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: String(Math.min(50, maxResults)),
      fields: "items(contentDetails/videoId,snippet(title,publishedAt,thumbnails))",
    },
    costUnits: 1,
    ttlSeconds: 1800,
  })

  const ids: string[] = (plRes.data?.items || [])
    .filter((it: any) => {
      const t = String(it?.snippet?.title || "")
      return t !== "Private video" && t !== "Deleted video" && Boolean(it?.contentDetails?.videoId)
    })
    .map((it: any) => String(it.contentDetails.videoId))

  if (ids.length === 0) return []

  const vidRes = await fetchProtectedYouTubeApi({
    endpoint: "videos",
    params: {
      part: "snippet,statistics,contentDetails",
      id: ids.slice(0, 50).join(","),
      fields:
        "items(id,snippet(title,description,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))",
    },
    costUnits: 1,
    ttlSeconds: 1800,
  })

  return (vidRes.data?.items || []).map((v: any) => ({
    videoId: String(v.id),
    title: String(v.snippet?.title || "Untitled"),
    description: String(v.snippet?.description || "").slice(0, 500),
    thumbnailUrl:
      v.snippet?.thumbnails?.maxres?.url ||
      v.snippet?.thumbnails?.standard?.url ||
      v.snippet?.thumbnails?.high?.url ||
      v.snippet?.thumbnails?.medium?.url ||
      `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    publishedAt: String(v.snippet?.publishedAt || ""),
    durationSeconds: parseIsoDurationSeconds(v.contentDetails?.duration || ""),
    views: parseInt(v.statistics?.viewCount || "0", 10),
    likes: parseInt(v.statistics?.likeCount || "0", 10),
    comments: parseInt(v.statistics?.commentCount || "0", 10),
  }))
}

async function discoverComparableCompetitors(params: {
  targetChannelId: string
  targetTitle: string
  targetSubs: number
  primaryNiche: string
  topicQuery: string
  targetTitleTokens: Set<string>
}): Promise<CompetitorProfile[]> {
  const { targetChannelId, targetTitle, targetSubs, primaryNiche, topicQuery, targetTitleTokens } = params
  const safeTargetSubs = Math.max(500, targetSubs)
  const targetIsClips = /\b(clips|highlights|moments)\b/i.test(targetTitle)

  // Query 1: Niche core; Query 2: Coding/topic-specific peer discovery
  const nicheBase = primaryNiche.split("&")[0].trim()
  const isDevChannel = /\b(code|coding|programming|software|developer|javascript|typescript|react|rust|python|linux|docker|api|git|nextjs|golang)\b/i.test(
    `${targetTitle} ${topicQuery} ${Array.from(targetTitleTokens).slice(0, 12).join(" ")}`
  )
  const queries = Array.from(
    new Set(
      [
        isDevChannel
          ? "programming software engineering explained"
          : topicQuery && topicQuery.split(/\s+/).length >= 2
          ? `${topicQuery.split(/\s+/).slice(0, 2).join(" ")} ${nicheBase}`
          : "",
        isDevChannel ? "web development coding tutorial news" : `${nicheBase} breakdown explainer`,
      ]
        .map((q) => q.trim().slice(0, 80))
        .filter((q) => q.length >= 4)
    )
  )

  const searchResults = await Promise.all(
    queries.map((q) =>
      fetchProtectedYouTubeApi({
        endpoint: "search",
        params: {
          part: "snippet",
          type: "video",
          q,
          order: "relevance",
          maxResults: "18",
          relevanceLanguage: "en",
          fields: "items(snippet(channelId,channelTitle,title))",
        },
        costUnits: 100,
        ttlSeconds: 3600,
      }).catch(() => null)
    )
  )

  const candidateHits = new Map<string, { count: number; title: string; titles: string[] }>()
  for (const res of searchResults) {
    for (const item of res?.data?.items || []) {
      const cid = String(item?.snippet?.channelId || "")
      const chTitle = String(item?.snippet?.channelTitle || "")
      if (!cid || cid === targetChannelId) continue
      // Filter out unrelated clip/reupload/legacy-TV news channels unless target matches
      if (
        !targetIsClips &&
        /\b(clips|highlights|reaction|daily dose|news desk|60 minutes|msnbc|ms now|cnn|fox news|bbc news|nbc news|cbs news|abc news|cnbc|bloomberg|reuters|associated press|pbs newshour|al jazeera|sky news|wion|the guardian|ndtv|telegraph)\b/i.test(
          chTitle
        )
      ) {
        continue
      }
      const prev = candidateHits.get(cid) || { count: 0, title: chTitle, titles: [] }
      prev.count += 1
      prev.titles.push(String(item?.snippet?.title || ""))
      candidateHits.set(cid, prev)
    }
  }

  const candidateIds = Array.from(candidateHits.keys()).slice(0, 20)
  if (candidateIds.length === 0) return []

  const chRes = await fetchProtectedYouTubeApi({
    endpoint: "channels",
    params: {
      part: "snippet,statistics,contentDetails",
      id: candidateIds.join(","),
      fields:
        "items(id,snippet(title,customUrl,description,thumbnails),statistics(subscriberCount,viewCount,videoCount),contentDetails(relatedPlaylists/uploads))",
    },
    costUnits: 1,
    ttlSeconds: 3600,
  }).catch(() => null)

  // Score candidates on TOPIC OVERLAP + SIZE PROXIMITY (avoid picking mega-channels 50× bigger!)
  const rankedCandidates = (chRes?.data?.items || [])
    .map((ch: any) => {
      const subs = parseInt(ch?.statistics?.subscriberCount || "0", 10)
      if (subs < 100) return null
      const sizeRatio = subs / safeTargetSubs
      const logDist = Math.abs(Math.log10(Math.max(0.01, sizeRatio)))
      const sizeScore = Math.max(0, 100 - logDist * 45)
      const hit = candidateHits.get(ch.id)
      const chText = `${ch?.snippet?.title || ""} ${ch?.snippet?.description || ""} ${(hit?.titles || []).join(" ")}`.toLowerCase()
      const detectedPeerNiche = detectChannelNiche(
        {
          title: ch?.snippet?.title,
          description: ch?.snippet?.description,
          handle: String(ch?.snippet?.customUrl || ""),
        },
        hit?.titles || []
      )
      const sameNicheBonus = detectedPeerNiche === primaryNiche ? 25 : 0
      const overlapCount = chText
        .split(/\W+/)
        .filter((w) => w.length >= 3 && targetTitleTokens.has(w)).length
      const relevanceScore =
        sizeScore * 0.45 +
        sameNicheBonus +
        Math.min(35, overlapCount * 7) +
        Math.min(15, (hit?.count || 0) * 5)
      return { ch, subs, sizeRatio, relevanceScore, overlapCount }
    })
    .filter((x: any): x is { ch: any; subs: number; sizeRatio: number; relevanceScore: number; overlapCount: number } => Boolean(x))
    .sort((a: { relevanceScore: number }, b: { relevanceScore: number }) => b.relevanceScore - a.relevanceScore)
    .slice(0, 4)

  const profiles = await Promise.all(
    rankedCandidates.map(async ({ ch, subs, sizeRatio, overlapCount }: { ch: any; subs: number; sizeRatio: number; overlapCount: number }): Promise<CompetitorProfile | null> => {
      const uploadsId = ch?.contentDetails?.relatedPlaylists?.uploads
      if (!uploadsId) return null
      try {
        const rawVids = await fetchChannelRecentVideos(uploadsId, 12)
        if (rawVids.length === 0) return null
        const enriched = enrichVideos(rawVids)
        const views = enriched.filter((v) => v.views > 0).map((v) => v.views)
        const med = Math.round(median(views))
        const avg = Math.round(mean(views))
        const cadence = computeUploadCadence(enriched.map((v) => v.publishedAt))
        const momentum = computeMomentum(enriched)
        const shortsCount = enriched.filter((v) => v.format === "short").length
        const breakouts = enriched.filter((v) => v.performanceMultiple >= 2.0)

        const tokenFreq = new Map<string, number>()
        const structFreq = new Map<string, number>()
        for (const v of enriched) {
          for (const t of new Set(v.topicTokens)) tokenFreq.set(t, (tokenFreq.get(t) || 0) + 1)
          structFreq.set(v.titleStructure, (structFreq.get(v.titleStructure) || 0) + 1)
        }
        const topTopics = Array.from(tokenFreq.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([t]) => t)
        const topTitlePatterns = Array.from(structFreq.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([s]) => s)

        const best = [...enriched].sort((a, b) => b.performanceMultiple - a.performanceMultiple)[0]
        const handle = String(ch.snippet?.customUrl || ch.snippet?.title || "")
          .replace(/^@/, "")
          .trim()

        const sizeNote =
          sizeRatio >= 0.3 && sizeRatio <= 3.5
            ? "Comparable channel size"
            : sizeRatio > 3.5
            ? `${round(sizeRatio, 1)}× larger (normalized per sub)`
            : `${round(1 / Math.max(0.01, sizeRatio), 1)}× smaller emerging peer`

        return {
          channelId: String(ch.id),
          title: String(ch.snippet?.title || "Creator"),
          handle: `@${handle}`,
          avatarUrl:
            ch.snippet?.thumbnails?.high?.url ||
            ch.snippet?.thumbnails?.medium?.url ||
            ch.snippet?.thumbnails?.default?.url ||
            "",
          subscriberCount: subs,
          totalViews: parseInt(ch.statistics?.viewCount || "0", 10),
          videoCount: parseInt(ch.statistics?.videoCount || "0", 10),
          primaryNiche: detectChannelNiche(
            { title: ch.snippet?.title, description: ch.snippet?.description, handle },
            enriched.map((v) => v.title),
            primaryNiche
          ),
          sizeRatioVsTarget: round(sizeRatio, 2),
          relevanceReason: `${sizeNote}${overlapCount > 0 ? ` · ${overlapCount} overlapping topic terms` : " · same niche search audience"}`,
          uploadsAnalyzed: enriched.length,
          uploadsPerMonth: cadence.uploadsPerMonth,
          medianViews: med,
          avgViews: avg,
          medianViewsPerSub: round(med / Math.max(100, subs), 3),
          recentMedianViews: momentum.recentMedian,
          breakoutRate: round((breakouts.length / Math.max(1, enriched.length)) * 100, 1),
          engagementRate: round(mean(enriched.filter((v) => v.views >= 50).map((v) => v.engagementRate)), 2),
          avgTitleLength: Math.round(mean(enriched.map((v) => v.titleLength))),
          shortsSharePct: Math.round((shortsCount / Math.max(1, enriched.length)) * 100),
          consistencyScore:
            cadence.consistencyCv !== null
              ? Math.round(Math.max(0, Math.min(100, 100 - cadence.consistencyCv * 48)))
              : 50,
          topTopics,
          topTitlePatterns,
          topVideo: best
            ? {
                videoId: best.videoId,
                title: best.title,
                thumbnailUrl: best.thumbnailUrl,
                views: best.views,
                multiple: best.performanceMultiple,
                format: best.format,
              }
            : null,
          sampleVideos: enriched.map((v) => ({
            videoId: v.videoId,
            title: v.title,
            views: v.views,
            publishedAt: v.publishedAt,
            ageDays: v.ageDays,
            format: v.format,
            topicTokens: v.topicTokens,
          })),
        }
      } catch {
        return null
      }
    })
  )

  return profiles.filter((p): p is CompetitorProfile => Boolean(p))
}

async function runFullAnalysis(
  rawInput: string,
  emit: (step: number, label: string) => void
): Promise<CreatorIntelligenceReport> {
  emit(1, "Analyzing channel identity...")
  const channel = await resolveTargetChannel(rawInput)
  if (!channel) {
    throw new Error("NOT_FOUND: No public YouTube channel found for that handle or URL.")
  }

  const sn = channel.snippet || {}
  const st = channel.statistics || {}
  const branding = channel.brandingSettings?.image || {}
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads || ""
  const channelId = String(channel.id)
  const title = String(sn.title || "YouTube Creator")
  const rawHandle = String(sn.customUrl || title).replace(/^@/, "").trim()
  const handle = `@${rawHandle}`
  const subscriberCount = parseInt(st.subscriberCount || "0", 10)
  const totalViews = parseInt(st.viewCount || "0", 10)
  const totalVideos = parseInt(st.videoCount || "0", 10)
  const createdAt = String(sn.publishedAt || "")
  const age = formatChannelAge(createdAt)

  emit(2, "Studying upload patterns...")
  const rawVideos = await fetchChannelRecentVideos(uploadsPlaylistId, 36)
  const videos = enrichVideos(rawVideos)

  const longVideos = videos.filter((v) => v.format === "long")
  const shortVideos = videos.filter((v) => v.format === "short")
  const longShare = videos.length > 0 ? Math.round((longVideos.length / videos.length) * 100) : 100
  const shortShare = videos.length > 0 ? 100 - longShare : 0
  const longMedian = longVideos.length > 0 ? Math.round(median(longVideos.map((v) => v.views))) : null
  const shortMedian = shortVideos.length > 0 ? Math.round(median(shortVideos.map((v) => v.views))) : null
  const durations = (longVideos.length >= 3 ? longVideos : videos)
    .map((v) => v.durationSeconds)
    .filter((d) => d > 0)
  const typicalDurationSec = Math.round(median(durations))

  const cadence = computeUploadCadence(videos.map((v) => v.publishedAt))
  const allViews = videos.filter((v) => v.views > 0).map((v) => v.views)
  const avgViews = Math.round(mean(allViews))
  const medViews = Math.round(median(allViews))

  emit(3, "Evaluating content performance...")
  const primaryNiche = detectChannelNiche(
    { title, description: sn.description, handle: rawHandle },
    videos.map((v) => v.title)
  )
  const topicQuery = extractChannelTopicQuery(
    { title, description: sn.description, handle: rawHandle },
    videos.map((v) => v.title)
  )
  const momentum = computeMomentum(videos)

  const sortedByMult = [...videos].sort((a, b) => b.performanceMultiple - a.performanceMultiple)
  const breakoutVideos = sortedByMult
    .filter((v) => v.performanceMultiple >= 1.6)
    .slice(0, 5)
  if (breakoutVideos.length === 0 && sortedByMult.length > 0) {
    breakoutVideos.push(...sortedByMult.slice(0, 2))
  }
  const breakoutIds = new Set(breakoutVideos.map((b) => b.videoId))
  const underperformingVideos = [...videos]
    .filter((v) => !breakoutIds.has(v.videoId) && v.ageDays >= 3)
    .sort((a, b) => a.performanceMultiple - b.performanceMultiple)
    .slice(0, 4)

  emit(4, "Analyzing titles and thumbnail signals...")
  const targetTitleTokens = new Set(videos.flatMap((v) => v.topicTokens))

  emit(5, "Mapping competitor strategies...")
  const competitors = await discoverComparableCompetitors({
    targetChannelId: channelId,
    targetTitle: title,
    targetSubs: subscriberCount,
    primaryNiche,
    topicQuery,
    targetTitleTokens,
  })

  emit(6, "Finding growth opportunities...")
  const topicComparisons = buildTopicGapComparisons(videos, subscriberCount, competitors)

  const scorecard = computeDimensionScorecard({
    videos,
    subscriberCount,
    uploadsPerMonth: cadence.uploadsPerMonth,
    consistencyCv: cadence.consistencyCv,
    longFormSharePct: longShare,
    shortsSharePct: shortShare,
    momentum,
    competitors,
  })

  const archetype = deriveCreatorArchetype({
    videos,
    primaryNiche,
    uploadsPerMonth: cadence.uploadsPerMonth,
    avgEngagementRate: scorecard.metrics.avgEngagementRate,
    breakoutFrequencyPct: scorecard.metrics.breakoutFrequencyPct,
    shortsSharePct: shortShare,
    typicalDurationSec,
  })

  emit(7, "Generating your Creator Report Card...")

  const sortedDims = [...scorecard.dimensions].sort((a, b) => b.score - a.score)
  const strongestDim = sortedDims[0]
  const weakestDim = sortedDims[sortedDims.length - 1]

  // Strict grounded AI synthesis (LLM NEVER invents numbers — receives deterministic ground truth)
  const compSummary =
    competitors
      .map(
        (c) =>
          `- ${c.title} (${formatCompact(c.subscriberCount)} subs, ${c.relevanceReason}): median ${formatCompact(c.medianViews)} views (${round(c.medianViewsPerSub * 100, 1)}% V/S), ${c.uploadsPerMonth}/mo cadence, ${c.breakoutRate}% breakout rate, ${c.avgTitleLength}c avg title, top topics: [${c.topTopics.join(", ")}], top video: "${c.topVideo?.title || "N/A"}" (${formatCompact(c.topVideo?.views || 0)} views)`
      )
      .join("\n") || "(No comparable competitors returned)"

  const breakoutSummary = breakoutVideos
    .map(
      (b) =>
        `- [${b.videoId}] "${b.title}" (${formatCompact(b.views)} views, ${b.performanceMultiple}× median, ${b.format}, ${b.durationFormatted}, ${b.ageDays}d old)`
    )
    .join("\n")

  const underSummary = underperformingVideos
    .map(
      (u) =>
        `- [${u.videoId}] "${u.title}" (${formatCompact(u.views)} views, ${u.performanceMultiple}× median, ${u.titleLength}c, ${u.format})`
    )
    .join("\n")

  const gapSummary =
    topicComparisons
      .map((g) => `- ${g.topic} (${g.verdict}): ${g.evidence}`)
      .join("\n") || "(No clear topic overlaps found)"

  const corePrompt = `You are a blunt YouTube strategist diagnosing "${title}" (${handle}).
RULES: NEVER invent numbers/CTR/revenue. Cite ONLY real titles & numbers below. No AI slop ("Complete Guide", "Ultimate Guide", "in 2026", "for Beginners"). Keep EVERY string concise (<= 16 words).

DATA:
- Niche: ${primaryNiche} | Age: ${age.label} | Subs: ${subscriberCount.toLocaleString()} | Views: ${totalViews.toLocaleString()}
- Uploads: ${videos.length} (${longShare}% long, ${shortShare}% Shorts) | Typical: ${formatDuration(typicalDurationSec)} | Cadence: ${cadence.uploadsPerMonth}/mo
- Median Views: ${medViews.toLocaleString()} | Avg: ${avgViews.toLocaleString()} | V/S: ${round(scorecard.metrics.viewsPerSubRatio * 100, 1)}% | Eng: ${scorecard.metrics.avgEngagementRate}% (${scorecard.metrics.avgCommentsPer1kViews} comments/1K)
- Momentum: ${momentum.trendDirection}${momentum.momentumPct !== null ? ` (${momentum.momentumPct}%)` : ""} | Archetype: ${archetype.name} | Score: ${scorecard.overallScore}/100
- Strongest: ${strongestDim.label} (${strongestDim.score}) | Weakest: ${weakestDim.label} (${weakestDim.score}) | Titles: ${scorecard.metrics.mobileSafePct}% <=52c, avg ${scorecard.metrics.avgTitleLength}c

BREAKOUTS:
${breakoutSummary || "(none)"}

UNDERPERFORMERS:
${underSummary || "(none)"}

Return ONLY valid JSON:
{
  "secondary_niches": ["niche 1", "niche 2"],
  "channel_dna": {
    "dominant_themes": ["theme 1", "theme 2", "theme 3"],
    "emotional_triggers": ["trigger 1", "trigger 2", "trigger 3"],
    "winning_formats": ["format 1", "format 2"],
    "winning_title_patterns": ["pattern 1", "pattern 2"],
    "winning_thumbnail_patterns": ["visual pattern 1", "pattern 2"],
    "audience_appeal": "1 crisp sentence",
    "content_personality": "1 crisp sentence",
    "strongest_publishing_format": "long-form / Shorts / hybrid + reason"
  },
  "strengths": ["specific strength 1", "strength 2", "strength 3"],
  "weaknesses": ["specific weakness 1", "weakness 2", "weakness 3"],
  "priorities": ["priority 1", "priority 2", "priority 3"],
  "surprise_insight": "1 surprising non-obvious pattern from the numbers (<= 18 words)",
  "bottlenecks": [
    { "title": "name", "severity": "critical", "evidence": "exact data", "why_it_matters": "impact", "solution": "fix" },
    { "title": "name", "severity": "high", "evidence": "exact data", "why_it_matters": "impact", "solution": "fix" },
    { "title": "name", "severity": "medium", "evidence": "exact data", "why_it_matters": "impact", "solution": "fix" }
  ],
  "breakout_reasons": [{ "videoId": "exact id", "reasons": ["correlation reason"] }],
  "underperform_reasons": [{ "videoId": "exact id", "reasons": ["weakness reason"] }]
}`

  const growthPrompt = `You are a blunt YouTube competitive strategist advising "${title}" (${handle}) in ${primaryNiche}.
RULES: NEVER invent numbers. Reference real peers & gaps below. Titles MUST be <= 52 chars, original, sharp. Thumb text 2-4 bold words NOT duplicating title. Keep strings concise (<= 16 words).

TARGET: ${formatCompact(subscriberCount)} subs | Median ${formatCompact(medViews)} views (${round(scorecard.metrics.viewsPerSubRatio * 100, 1)}% V/S) | ${cadence.uploadsPerMonth}/mo | ${longShare}% long-form.
PEERS (normalized/sub):
${compSummary}

TOPIC GAPS:
${gapSummary}

Return ONLY valid JSON:
{
  "why_competitors_outperform": [
    { "title": "sharp advantage", "evidence": "target vs peer numbers", "competitor_name": "name", "metric_comparison": "e.g. 42K vs 11K", "confidence": "high" },
    { "title": "advantage 2", "evidence": "evidence", "competitor_name": "name", "metric_comparison": "numbers", "confidence": "medium" },
    { "title": "advantage 3", "evidence": "evidence", "competitor_name": "name", "metric_comparison": "numbers", "confidence": "medium" }
  ],
  "competitor_winning_strategies": ["strategy 1", "strategy 2", "strategy 3"],
  "how_to_beat_competitors": ["action 1", "action 2", "action 3", "action 4"],
  "positioning_summary": "1 sharp sentence on position vs peers",
  "opportunities": [
    { "title": "<=52c original title", "thumbnail_concept": "visual respecting bottom-right 24x26%", "thumb_text": "2-4 WORDS", "opening_hook": "10s spoken hook", "recommended_format": "format", "why_it_fits": "fit", "evidence": "gap signal", "opportunity_score": 86 },
    { "title": "<=52c", "thumbnail_concept": "visual", "thumb_text": "2-4 WORDS", "opening_hook": "hook", "recommended_format": "format", "why_it_fits": "fit", "evidence": "signal", "opportunity_score": 82 },
    { "title": "<=52c", "thumbnail_concept": "visual", "thumb_text": "2-4 WORDS", "opening_hook": "hook", "recommended_format": "format", "why_it_fits": "fit", "evidence": "signal", "opportunity_score": 79 },
    { "title": "<=52c", "thumbnail_concept": "visual", "thumb_text": "2-4 WORDS", "opening_hook": "hook", "recommended_format": "format", "why_it_fits": "fit", "evidence": "signal", "opportunity_score": 76 },
    { "title": "<=52c", "thumbnail_concept": "visual", "thumb_text": "2-4 WORDS", "opening_hook": "hook", "recommended_format": "format", "why_it_fits": "fit", "evidence": "signal", "opportunity_score": 74 }
  ],
  "action_plan": {
    "recommended_cadence": "realistic cadence",
    "weeks": [
      { "week": 1, "theme": "Packaging & Topic Strategy", "goal": "1 line", "tasks": ["task 1", "task 2"], "experiments": ["exp"], "kpis": ["kpi"] },
      { "week": 2, "theme": "Content Format Experiments", "goal": "1 line", "tasks": ["task 1", "task 2"], "experiments": ["exp"], "kpis": ["kpi"] },
      { "week": 3, "theme": "Competitor Gap Exploitation", "goal": "1 line", "tasks": ["task 1", "task 2"], "experiments": ["exp"], "kpis": ["kpi"] },
      { "week": 4, "theme": "Performance Review & Iteration", "goal": "1 line", "tasks": ["task 1", "task 2"], "experiments": ["exp"], "kpis": ["kpi"] }
    ]
  },
  "share_card": {
    "headline_strength": "max 9 words",
    "headline_weakness": "max 9 words",
    "surprise_insight": "max 14 words",
    "competitor_position": "max 12 words",
    "top_opportunity": "max 12 words"
  }
}`

  const [coreRes, growthRes] = await Promise.all([
    callGeminiJson<AiSynthesisPayload>({
      prompt: corePrompt,
      temperature: 0.35,
      timeoutMs: 18000,
      perAttemptTimeoutMs: 12000,
    }),
    callGeminiJson<AiSynthesisPayload>({
      prompt: growthPrompt,
      temperature: 0.45,
      timeoutMs: 18000,
      perAttemptTimeoutMs: 12000,
    }),
  ])

  const aiOk = coreRes.ok || growthRes.ok
  const aiErrorReason = !coreRes.ok ? coreRes.reason : !growthRes.ok ? growthRes.reason : null
  if (!coreRes.ok) console.warn("[creator-intelligence] core AI fallback:", coreRes.reason, coreRes.error)
  if (!growthRes.ok) console.warn("[creator-intelligence] growth AI fallback:", growthRes.reason, growthRes.error)

  const aiData: AiSynthesisPayload | null = aiOk
    ? { ...(coreRes.ok ? coreRes.data : {}), ...(growthRes.ok ? growthRes.data : {}) }
    : null
  const ai = { ok: aiOk, reason: aiErrorReason }
  const breakoutReasonMap = new Map<string, string[]>()
  for (const item of aiData?.breakout_reasons || []) {
    if (item?.videoId && Array.isArray(item.reasons)) {
      breakoutReasonMap.set(item.videoId, item.reasons.slice(0, 3).map(String))
    }
  }
  const underReasonMap = new Map<string, string[]>()
  for (const item of aiData?.underperform_reasons || []) {
    if (item?.videoId && Array.isArray(item.reasons)) {
      underReasonMap.set(item.videoId, item.reasons.slice(0, 3).map(String))
    }
  }

  const enrichedBreakouts = breakoutVideos.map((v) => ({
    ...v,
    reasons:
      breakoutReasonMap.get(v.videoId) || [
        `Correlates with ${v.titleStructure.toLowerCase()} framing and ${v.isMobileSafe ? "mobile-safe title length" : "front-loaded topic terms"}.`,
        `Reached ${v.performanceMultiple}× this channel's typical upload (correlation, not proven causation).`,
      ],
  }))

  const enrichedUnder = underperformingVideos.map((v) => ({
    ...v,
    reasons:
      underReasonMap.get(v.videoId) || [
        v.isMobileSafe
          ? `Lower relative velocity (${v.performanceMultiple}× median) — topic or visual contrast may have lagged winners.`
          : `Title length (${v.titleLength} chars) risks mobile cutoff around char 50–52.`,
      ],
  }))

  const fallbackOutperform: CompetitorOutperformanceItem[] = topicComparisons
    .filter((g) => g.verdict !== "target_edge")
    .slice(0, 3)
    .map((g) => ({
      title:
        g.verdict === "untapped_gap"
          ? `Untapped topic cluster: "${g.topic}"`
          : `Stronger traction on "${g.topic}"`,
      evidence: g.evidence,
      competitorName: g.competitorChannels[0] || "Comparable peers",
      metricComparison:
        g.targetMedianViews !== null
          ? `${formatCompact(g.competitorMedianViews)} vs ${formatCompact(g.targetMedianViews)} median`
          : `${formatCompact(g.competitorMedianViews)} median`,
      confidence: g.competitorVideoCount >= 3 ? "high" : "medium",
    }))

  const aiOutperform: CompetitorOutperformanceItem[] = Array.isArray(aiData?.why_competitors_outperform)
    ? aiData!.why_competitors_outperform.slice(0, 4).map((x) => ({
        title: String(x.title || "Competitive Advantage"),
        evidence: String(x.evidence || ""),
        competitorName: String(x.competitor_name || competitors[0]?.title || "Peer"),
        metricComparison: String(x.metric_comparison || ""),
        confidence: x.confidence === "high" ? "high" : "medium",
      }))
    : []
  const whyOutperforming: CompetitorOutperformanceItem[] = [
    ...aiOutperform,
    ...fallbackOutperform.filter(
      (f) => !aiOutperform.some((a) => a.title.toLowerCase() === f.title.toLowerCase())
    ),
  ].slice(0, 4)

  const aiBottlenecks: BottleneckItem[] = Array.isArray(aiData?.bottlenecks)
    ? aiData!.bottlenecks.slice(0, 3).map((b, i) => ({
        title: String(b.title || `Bottleneck #${i + 1}`),
        severity: b.severity === "critical" || b.severity === "high" ? b.severity : "medium",
        evidence: String(b.evidence || ""),
        whyItMatters: String(b.why_it_matters || ""),
        solution: String(b.solution || ""),
      }))
    : []
  const fallbackBottlenecks: BottleneckItem[] = [...scorecard.dimensions]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((dim) => ({
      title: `${dim.label} drag (${dim.score}/100)`,
      severity: dim.score < 50 ? "critical" : dim.score < 65 ? "high" : "medium",
      evidence: dim.summary,
      whyItMatters: `One of the lowest scoring pillars across your 8 diagnostic dimensions.`,
      solution: `Target ${dim.label.toLowerCase()} improvements across your next 4 uploads.`,
    }))
  const bottlenecks: BottleneckItem[] = [
    ...aiBottlenecks,
    ...fallbackBottlenecks.filter(
      (f) => !aiBottlenecks.some((a) => a.title.toLowerCase().includes(f.title.split(" ")[0].toLowerCase()))
    ),
  ].slice(0, 3)

  const aiOpportunities: OpportunityIdea[] = Array.isArray(aiData?.opportunities)
    ? aiData!.opportunities.slice(0, 5).map((o, idx) => ({
        title: String(o.title || `Opportunity #${idx + 1}`).slice(0, 52),
        thumbnailConcept: String(o.thumbnail_concept || "High-contrast focal subject with clean bottom-right duration zone."),
        thumbText: String(o.thumb_text || "WATCH THIS")
          .split(/\s+/)
          .slice(0, 4)
          .join(" ")
          .toUpperCase(),
        openingHook: String(o.opening_hook || ""),
        recommendedFormat: String(o.recommended_format || (longShare >= 50 ? "Long-form breakdown" : "High-retention Short")),
        whyItFits: String(o.why_it_fits || ""),
        evidence: String(o.evidence || "Derived from peer gaps & breakout patterns."),
        opportunityScore: Math.max(50, Math.min(96, Math.round(Number(o.opportunity_score || 78)))),
      }))
    : []
  const fallbackOpportunities: OpportunityIdea[] = topicComparisons.slice(0, 5).map((g, i) => ({
    title: `Why ${g.topic} Changes Everything`.slice(0, 52),
    thumbnailConcept: `Single focal subject centered left, uncluttered bottom-right duration zone (~24% × 26%).`,
    thumbText: `${g.topic.toUpperCase().slice(0, 12)} PROOF`,
    openingHook: `"Most creators miss the real lever behind ${g.topic} — here's the exact breakdown."`,
    recommendedFormat: longShare >= 50 ? "Long-form breakdown" : "Short",
    whyItFits: `Targets an active ${primaryNiche} topic gap without copying peers verbatim.`,
    evidence: g.evidence,
    opportunityScore: Math.max(60, 82 - i * 4),
  }))
  const opportunities: OpportunityIdea[] = [
    ...aiOpportunities,
    ...fallbackOpportunities.filter(
      (f) => !aiOpportunities.some((a) => a.title.toLowerCase() === f.title.toLowerCase())
    ),
  ].slice(0, 5)

  const defaultWeeks: ActionPlanWeek[] = [
    {
      week: 1,
      theme: "Packaging & Topic Strategy",
      goal: "Tighten title clarity under 52 chars and align with proven breakout clusters.",
      tasks: ["Audit your next 2 titles for mobile cutoff.", "Draft 3 thumbnail concepts keeping bottom-right corner clear."],
      experiments: ["Test one tension/curiosity framing vs your usual title style."],
      kpis: ["Mobile-safe titles ≥ 80%", "Early 24h velocity vs median"],
    },
    {
      week: 2,
      theme: "Content Format Experiments",
      goal: "Double down on your highest-performing format and duration band.",
      tasks: ["Produce 1 video modeled on your top breakout structure.", "Tighten opening 15 seconds to verify the title promise immediately."],
      experiments: ["Compare opening pacing against your top breakout video."],
      kpis: ["Engagement rate vs channel avg", "Comments per 1K views"],
    },
    {
      week: 3,
      theme: "Competitor Gap Exploitation",
      goal: "Capture high-performing topic clusters peers own or overlook.",
      tasks: ["Script 1 video targeting a top untapped topic gap.", "Differentiate thumbnail color contrast from peer feeds."],
      experiments: ["Publish one contrarian/evidence-backed take on a rising niche theme."],
      kpis: ["Views/subscriber ratio vs peers", "7-day multiple vs median"],
    },
    {
      week: 4,
      theme: "Performance Review & Iteration",
      goal: "Review real Studio CTR/AVD data and lock in winning pillars.",
      tasks: ["Export YouTube Studio CSV into PreYT to diagnose CTR vs AVD.", "Repackage your 2 lowest-ratio uploads from this month."],
      experiments: ["Swap title + thumbnail on 1 underperformer with strong retention."],
      kpis: ["Median views trend", "Number of ≥2× breakouts"],
    },
  ]

  const actionWeeks: ActionPlanWeek[] =
    Array.isArray(aiData?.action_plan?.weeks) && aiData!.action_plan!.weeks.length === 4
      ? aiData!.action_plan!.weeks.map((w, idx) => ({
          week: idx + 1,
          theme: String(w.theme || defaultWeeks[idx].theme),
          goal: String(w.goal || defaultWeeks[idx].goal),
          tasks: Array.isArray(w.tasks) ? w.tasks.slice(0, 4).map(String) : defaultWeeks[idx].tasks,
          experiments: Array.isArray(w.experiments) ? w.experiments.slice(0, 3).map(String) : defaultWeeks[idx].experiments,
          kpis: Array.isArray(w.kpis) ? w.kpis.slice(0, 3).map(String) : defaultWeeks[idx].kpis,
        }))
      : defaultWeeks

  const dominantTopics = Array.from(
    videos.reduce((acc, v) => {
      for (const t of new Set(v.topicTokens)) acc.set(t, (acc.get(t) || 0) + 1)
      return acc
    }, new Map<string, number>()).entries()
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([t]) => t)

  const reportSlug = normalizeReportSlug(rawHandle || title)
  const reportId = `ci_${reportSlug}_${crypto.randomBytes(3).toString("hex")}`
  const nowIso = new Date().toISOString()
  const freshUntil = new Date(Date.now() + REPORT_TTL_MS).toISOString()

  const confidence: CreatorIntelligenceReport["confidence"] =
    videos.length >= 16 && competitors.length >= 2
      ? "high"
      : videos.length >= 6
      ? "medium"
      : "low"

  const surpriseText =
    aiData?.surprise_insight ||
    (breakoutVideos[0]
      ? `Top breakout hit ${breakoutVideos[0].performanceMultiple}× median views using "${breakoutVideos[0].titleStructure}" framing.`
      : `${scorecard.metrics.mobileSafePct}% of recent titles fit cleanly inside the 52-char mobile feed window.`)

  const positioningText =
    aiData?.positioning_summary ||
    (competitors.length > 0
      ? `Ranked #${scorecard.metrics.targetPositionRank} of ${competitors.length + 1} comparable peers on normalized views per subscriber.`
      : `Baseline established across ${videos.length} recent uploads.`)

  const report: CreatorIntelligenceReport = {
    id: reportId,
    slug: reportSlug,
    generatedAt: nowIso,
    dataFreshUntil: freshUntil,
    aiPowered: ai.ok,
    aiStatusNote: ai.ok
      ? null
      : `Deep narrative synthesis is temporarily unavailable (${ai.reason}); all scores, benchmarks, and competitor metrics are live from YouTube.`,
    confidence,
    confidenceNote:
      videos.length < 10
        ? `Only ${videos.length} public upload(s) found — score confidence is lower than channels with 16+ uploads.`
        : competitors.length < 2
        ? "Few closely sized peers returned for this niche query; competitor benchmarks may be partial."
        : null,
    privateMetricsNote:
      "Impressions, CTR, AVD, retention, and traffic sources are private YouTube Analytics metrics and are never estimated here. Connect YouTube Studio CSV inside PreYT Dashboard to inspect them.",
    identity: {
      channelId,
      title,
      handle,
      customUrl: String(sn.customUrl || ""),
      description: String(sn.description || "").slice(0, 600),
      avatarUrl:
        sn.thumbnails?.high?.url ||
        sn.thumbnails?.medium?.url ||
        sn.thumbnails?.default?.url ||
        "",
      bannerUrl: branding?.bannerExternalUrl || null,
      country: sn.country || null,
      createdAt,
      channelAgeLabel: age.label,
      channelAgeDays: age.days,
      subscriberCount,
      totalViews,
      totalVideos,
      uploadsAnalyzed: videos.length,
      primaryNiche,
      secondaryNiches: aiData?.secondary_niches?.slice(0, 3).map(String) || [],
      uploadsPerMonth: cadence.uploadsPerMonth,
      avgUploadGapDays: cadence.avgGapDays,
      avgViews,
      medianViews: medViews,
      longFormCount: longVideos.length,
      shortsCount: shortVideos.length,
      longFormSharePct: longShare,
      shortsSharePct: shortShare,
      longFormMedianViews: longMedian,
      shortsMedianViews: shortMedian,
      typicalDurationSeconds: typicalDurationSec,
      typicalDurationFormatted: formatDuration(typicalDurationSec),
    },
    archetype,
    scorecard: {
      overallScore: scorecard.overallScore,
      grade: scorecard.grade,
      dimensions: scorecard.dimensions,
      strengths: aiData?.strengths?.slice(0, 4).map(String) || [
        `${strongestDim.label}: ${strongestDim.summary}`,
        `${breakoutVideos.length} breakout video(s) beating 1.6× channel median.`,
      ],
      weaknesses: aiData?.weaknesses?.slice(0, 4).map(String) || [
        `${weakestDim.label}: ${weakestDim.summary}`,
        ...(scorecard.metrics.mobileSafePct < 60
          ? [`Only ${scorecard.metrics.mobileSafePct}% of titles fit under 52 chars on mobile feeds.`]
          : []),
      ],
      priorities: aiData?.priorities?.slice(0, 4).map(String) || [
        `Lift ${weakestDim.label} from ${weakestDim.score}/100 across next 4 uploads.`,
        opportunities[0] ? `Test opportunity: "${opportunities[0].title}"` : "Double down on breakout topic clusters.",
      ],
      surpriseInsight: surpriseText,
    },
    channelDna: {
      dominantThemes: aiData?.channel_dna?.dominant_themes?.slice(0, 5).map(String) || dominantTopics.slice(0, 4),
      emotionalTriggers: aiData?.channel_dna?.emotional_triggers?.slice(0, 4).map(String) || ["Curiosity", "Specificity", "Contrast"],
      winningFormats: aiData?.channel_dna?.winning_formats?.slice(0, 4).map(String) || [longShare >= 50 ? "Long-form Deep Dive" : "High-Velocity Shorts"],
      winningTitlePatterns:
        aiData?.channel_dna?.winning_title_patterns?.slice(0, 4).map(String) ||
        Array.from(new Set(breakoutVideos.map((b) => b.titleStructure))).slice(0, 3),
      winningThumbnailPatterns:
        aiData?.channel_dna?.winning_thumbnail_patterns?.slice(0, 4).map(String) || [
          "High contrast focal subject separated from dark feed chrome",
          "2–4 word complementary overlay text away from bottom-right duration pill",
        ],
      mostSuccessfulTopics: dominantTopics,
      audienceAppeal:
        aiData?.channel_dna?.audience_appeal ||
        `Viewers seeking ${primaryNiche.toLowerCase()} content with clear payoff and focused themes.`,
      contentPersonality:
        aiData?.channel_dna?.content_personality ||
        `${archetype.name}: ${archetype.tagline}`,
      typicalVideoLength: formatDuration(typicalDurationSec),
      strongestPublishingFormat:
        aiData?.channel_dna?.strongest_publishing_format ||
        (longShare >= 65
          ? "Long-form primary (≥65% of uploads)"
          : shortShare >= 65
          ? "Shorts-led velocity (≥65% of uploads)"
          : "Hybrid long-form + Shorts mix"),
      thumbnailSummary:
        "Live browser-side pixel CV scans contrast, brightness, edge hierarchy, and bottom-right duration safe-zone clutter when opened in the report. CTR is never guessed.",
      radarAxes: scorecard.dimensions.map((d) => ({
        label: d.shortLabel,
        score: d.score,
      })),
    },
    performance: {
      videos,
      breakoutVideos: enrichedBreakouts,
      underperformingVideos: enrichedUnder,
      trendDirection: momentum.trendDirection,
      recentMedianViews: momentum.recentMedian,
      historicalMedianViews: momentum.historicalMedian,
      momentumPct: momentum.momentumPct,
      breakoutFrequencyPct: scorecard.metrics.breakoutFrequencyPct,
      avgEngagementRate: scorecard.metrics.avgEngagementRate,
      avgLikesPer1kViews: scorecard.metrics.avgLikesPer1kViews,
      avgCommentsPer1kViews: scorecard.metrics.avgCommentsPer1kViews,
      viewsPerSubRatio: scorecard.metrics.viewsPerSubRatio,
      consistencyCv: cadence.consistencyCv,
      titleDiversityScore: scorecard.metrics.titleDiversityScore,
      mobileSafePct: scorecard.metrics.mobileSafePct,
      avgTitleLength: scorecard.metrics.avgTitleLength,
    },
    competitors: {
      list: competitors,
      selectionCriteria:
        "Selected via overlapping niche search queries and weighted for comparable subscriber tier (normalizing views/subscriber so mega-channels don't skew benchmarks).",
      targetPositionRank: scorecard.metrics.targetPositionRank,
      totalCompared: competitors.length + 1,
      targetNormalizedViewsPerSub: scorecard.metrics.targetNormalizedViewsPerSub,
      peerMedianViewsPerSub: scorecard.metrics.peerMedianViewsPerSub,
      topicComparisons,
      whyOutperforming,
      winningStrategies: aiData?.competitor_winning_strategies?.slice(0, 4).map(String) || [],
      howToBeatThem: aiData?.how_to_beat_competitors?.slice(0, 5).map(String) || [],
      positioningSummary: positioningText,
    },
    opportunities,
    bottlenecks,
    actionPlan: {
      recommendedCadence:
        aiData?.action_plan?.recommended_cadence ||
        `${Math.max(1, Math.min(12, Math.round(cadence.uploadsPerMonth || 4)))} uploads/month (sustainable consistency)`,
      weeks: actionWeeks,
      disclaimer:
        "Action plan recommendations are strategic experiments grounded in observed public signals — not guarantees of views, subscriber growth, or viral reach.",
    },
    shareCard: {
      headlineStrength:
        aiData?.share_card?.headline_strength || `${strongestDim.label} (${strongestDim.score}/100)`,
      headlineWeakness:
        aiData?.share_card?.headline_weakness || `${weakestDim.label} (${weakestDim.score}/100)`,
      surpriseInsight: aiData?.share_card?.surprise_insight || surpriseText.slice(0, 95),
      competitorPosition: aiData?.share_card?.competitor_position || positioningText.slice(0, 85),
      topOpportunity:
        aiData?.share_card?.top_opportunity ||
        (opportunities[0]?.title ? `Test: "${opportunities[0].title}"` : "Sharpen mobile-safe title hooks"),
    },
  }

  savePublicCreatorReport(report)
  return report
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a valid YouTube channel handle or URL." },
      { status: 400 }
    )
  }

  const { input, refresh, stream: wantStream } = parsed.data
  const parsedId = parseChannelIdentifier(input)
  const cacheSlug = normalizeReportSlug(parsedId.value || input)

  // Optional non-streaming JSON mode (bulletproof fallback for strict proxies / VPNs)
  if (!wantStream) {
    if (!refresh) {
      const cached = getPublicCreatorReport(cacheSlug, false)
      if (cached) {
        return NextResponse.json({ type: "complete", report: cached, fromCache: true })
      }
    }
    try {
      const report = await runFullAnalysis(input, () => {})
      return NextResponse.json({ type: "complete", report, fromCache: false })
    } catch (err: any) {
      const msg = String(err?.message || "Failed to analyze channel.")
      const isNotFound = msg.startsWith("NOT_FOUND:")
      const isQuota = /quota/i.test(msg)
      return NextResponse.json(
        {
          error: isNotFound
            ? msg.replace("NOT_FOUND:", "").trim()
            : isQuota
            ? "YouTube API quota limit reached temporarily. Please try again shortly."
            : "Could not complete channel analysis right now. Please retry.",
        },
        { status: isNotFound ? 404 : isQuota ? 429 : 500 }
      )
    }
  }

  // Fast cache check (24h fresh public reports protect YouTube quota!)
  if (!refresh) {
    const cached = getPublicCreatorReport(cacheSlug, false)
    if (cached) {
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(
            encoder.encode(
              JSON.stringify({
                type: "progress",
                step: 7,
                totalSteps: 7,
                label: "Loaded fresh cached report...",
              }) + "\n"
            )
          )
          controller.enqueue(
            encoder.encode(JSON.stringify({ type: "complete", report: cached, fromCache: true }) + "\n")
          )
          controller.close()
        },
      })
      return new NextResponse(stream, {
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-store, max-age=0",
        },
      })
    }
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false
      let lastStep = 1
      let lastLabel = "Analyzing channel identity..."

      const send = (payload: Record<string, unknown>) => {
        if (closed) return
        try {
          controller.enqueue(encoder.encode(JSON.stringify(payload) + "\n"))
        } catch {}
      }

      // Send keepalive progress heartbeat every 2.5s so proxies/browsers never close idle connections
      const heartbeat = setInterval(() => {
        send({ type: "progress", step: lastStep, totalSteps: 7, label: lastLabel, keepalive: true })
      }, 2500)

      try {
        const existingFlight = getInFlightAnalysis(cacheSlug)
        let report: CreatorIntelligenceReport
        if (existingFlight && !refresh) {
          lastStep = 4
          lastLabel = "Joining in-progress analysis..."
          send({ type: "progress", step: lastStep, totalSteps: 7, label: lastLabel })
          report = await existingFlight
        } else {
          const promise = runFullAnalysis(input, (step, label) => {
            lastStep = step
            lastLabel = label
            send({ type: "progress", step, totalSteps: 7, label })
          })
          setInFlightAnalysis(cacheSlug, promise)
          report = await promise
        }

        clearInterval(heartbeat)
        send({ type: "complete", report, fromCache: false })
      } catch (err: any) {
        clearInterval(heartbeat)
        const msg = String(err?.message || "Failed to analyze channel.")
        const isNotFound = msg.startsWith("NOT_FOUND:")
        const isQuota = /quota/i.test(msg)
        // Fall back to stale cached report if YouTube quota hit
        if (isQuota) {
          const stale = getPublicCreatorReport(cacheSlug, true)
          if (stale) {
            send({ type: "complete", report: stale, fromCache: true, staleWarning: "Served recent cached report due to API quota limits." })
            closed = true
            controller.close()
            return
          }
        }
        send({
          type: "error",
          status: isNotFound ? 404 : isQuota ? 429 : 500,
          error: isNotFound
            ? msg.replace("NOT_FOUND:", "").trim()
            : isQuota
            ? "YouTube API quota limit reached temporarily. Please try again shortly."
            : "Could not complete channel analysis right now. Please double-check the handle and retry.",
        })
      } finally {
        clearInterval(heartbeat)
        closed = true
        try {
          controller.close()
        } catch {}
      }
    },
  })

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform, max-age=0",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}
