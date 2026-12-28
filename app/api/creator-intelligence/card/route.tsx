import fs from "fs"
import path from "path"
import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { detectChannelNiche, extractChannelTopicQuery } from "@/lib/channel-niche"
import {
  buildTopicGapComparisons,
  computeDimensionScorecard,
  computeMomentum,
  computeUploadCadence,
  deriveCreatorArchetype,
  enrichVideos,
  formatCompact,
  median,
  parseIsoDurationSeconds,
  round,
} from "@/lib/creator-intelligence/scoring"
import type { CompetitorProfile } from "@/lib/creator-intelligence/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type CardTheme = "obsidian" | "cream" | "blueprint"
type CardPage = 1 | 2

// ── Cached Real PreYT Logos (base64 data URIs from public/landing) ──
let darkLogoCache: string | null = null
let lightLogoCache: string | null = null

function getBrandLogoDataUri(mode: "dark" | "light"): string | null {
  try {
    if (mode === "dark") {
      if (darkLogoCache) return darkLogoCache
      const buf = fs.readFileSync(
        path.join(process.cwd(), "public", "landing", "preyt-logo-dark-bg.png")
      )
      darkLogoCache = `data:image/png;base64,${buf.toString("base64")}`
      return darkLogoCache
    }
    if (lightLogoCache) return lightLogoCache
    const buf = fs.readFileSync(
      path.join(process.cwd(), "public", "landing", "preyt-logo-light.png")
    )
    lightLogoCache = `data:image/png;base64,${buf.toString("base64")}`
    return lightLogoCache
  } catch {
    return null
  }
}

// ── Cached Display & Mono Fonts (TTF from Google Fonts) ──
let fontBuffersPromise: Promise<
  Array<{ name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: "normal" }>
> | null = null

async function loadCardFonts() {
  if (fontBuffersPromise) return fontBuffersPromise
  fontBuffersPromise = (async () => {
    const out: Array<{ name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: "normal" }> = []
    const fetchTtf = async (cssUrl: string): Promise<ArrayBuffer | null> => {
      try {
        const cssRes = await fetch(cssUrl, {
          headers: { "User-Agent": "Mozilla/5.0 (compatible; Satori)" },
          signal: AbortSignal.timeout(4000),
        })
        if (!cssRes.ok) return null
        const css = await cssRes.text()
        const match = css.match(/src:\s*url\((https:[^)]+\.(?:ttf|otf|woff))\)/i)
        if (!match?.[1]) return null
        const fontRes = await fetch(match[1], { signal: AbortSignal.timeout(4000) })
        if (!fontRes.ok) return null
        return await fontRes.arrayBuffer()
      } catch {
        return null
      }
    }

    const [displayBold, displayRegular, monoBold] = await Promise.all([
      fetchTtf("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&display=swap"),
      fetchTtf("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400&display=swap"),
      fetchTtf("https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@700&display=swap"),
    ])

    if (displayRegular) out.push({ name: "SpaceGrotesk", data: displayRegular, weight: 400, style: "normal" })
    if (displayBold) {
      out.push({ name: "SpaceGrotesk", data: displayBold, weight: 700, style: "normal" })
      out.push({ name: "SpaceGrotesk", data: displayBold, weight: 800, style: "normal" })
    }
    if (monoBold) out.push({ name: "JetBrainsMono", data: monoBold, weight: 700, style: "normal" })
    return out
  })()
  return fontBuffersPromise
}

function getArchetypeAccent(archetype: string, theme: CardTheme): { hex: string; softBg: string } {
  const lower = archetype.toLowerCase()
  let hex = "#EF4444"
  if (lower.includes("story")) hex = theme === "cream" ? "#B45309" : "#F59E0B"
  else if (lower.includes("educational")) hex = theme === "cream" ? "#0369A1" : "#38BDF8"
  else if (lower.includes("entertainment")) hex = theme === "cream" ? "#047857" : "#10B981"
  else if (lower.includes("experimenter")) hex = theme === "cream" ? "#6D28D9" : "#A78BFA"
  else if (lower.includes("community")) hex = theme === "cream" ? "#BE123C" : "#FB7185"
  else if (lower.includes("trend")) hex = theme === "cream" ? "#C2410C" : "#FB923C"
  else if (lower.includes("specialist")) hex = theme === "cream" ? "#0F766E" : "#2DD4BF"
  else hex = theme === "cream" ? "#DC2626" : "#EF4444"

  const softBg = theme === "cream" ? `${hex}14` : theme === "blueprint" ? `${hex}22` : `${hex}1E`
  return { hex, softBg }
}

function getThemeTokens(theme: CardTheme) {
  if (theme === "cream") {
    return {
      bg: "#F4F0E6",
      bgImage:
        "radial-gradient(circle at 88% 8%, rgba(220,38,38,0.07), transparent 36%), radial-gradient(circle at 10% 92%, rgba(15,23,42,0.05), transparent 40%)",
      ink: "#0F1115",
      muted: "#57534E",
      subtle: "#78716C",
      line: "rgba(15,17,21,0.14)",
      lineStrong: "rgba(15,17,21,0.28)",
      surface: "rgba(255,255,255,0.58)",
      track: "rgba(15,17,21,0.10)",
      barNormal: "#1C1917",
      barWeak: "#C2B9A9",
      barBreak: "#047857",
      superCol: "#047857",
      blindCol: "#B45309",
      ctaBg: "#0F1115",
      ctaInk: "#FFFFFF",
      logoMode: "light" as const,
    }
  }
  if (theme === "blueprint") {
    return {
      bg: "#071426",
      bgImage:
        "linear-gradient(rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.07) 1px, transparent 1px), radial-gradient(circle at 85% 12%, rgba(14,165,233,0.18), transparent 42%)",
      bgSize: "40px 40px, 40px 40px, 100% 100%",
      ink: "#F0F9FF",
      muted: "#93C5FD",
      subtle: "#60A5FA",
      line: "rgba(56,189,248,0.22)",
      lineStrong: "rgba(56,189,248,0.45)",
      surface: "rgba(10,30,56,0.68)",
      track: "rgba(147,197,253,0.14)",
      barNormal: "#60A5FA",
      barWeak: "rgba(147,197,253,0.28)",
      barBreak: "#34D399",
      superCol: "#34D399",
      blindCol: "#FBBF24",
      ctaBg: "#38BDF8",
      ctaInk: "#071426",
      logoMode: "dark" as const,
    }
  }
  return {
    bg: "#08090C",
    bgImage:
      "radial-gradient(circle at 88% 10%, rgba(239,68,68,0.12), transparent 36%), radial-gradient(circle at 12% 85%, rgba(16,185,129,0.08), transparent 38%)",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    subtle: "#64748B",
    line: "rgba(255,255,255,0.11)",
    lineStrong: "rgba(255,255,255,0.22)",
    surface: "rgba(255,255,255,0.03)",
    track: "rgba(255,255,255,0.10)",
    barNormal: "rgba(226,232,240,0.65)",
    barWeak: "rgba(148,163,184,0.25)",
    barBreak: "#10B981",
    superCol: "#10B981",
    blindCol: "#F59E0B",
    ctaBg: "#FFFFFF",
    ctaInk: "#08090C",
    logoMode: "dark" as const,
  }
}

function extractHandleCandidate(rawId: string): string {
  const clean = decodeURIComponent(rawId || "").trim()
  const ciMatch = clean.match(/^ci_(.+)_[a-f0-9]{6}$/i)
  if (ciMatch?.[1]) return ciMatch[1]
  return clean.replace(/^@/, "")
}

interface CardPeerRow {
  title: string
  subs: number
  medianViews: number
  vpsPct: number
  cadence: number
  topAngle: string
}

interface CardIdeaRow {
  title: string
  badgeText: string
  format: string
  metricValue: string
  metricLabel: string
}

interface CardAdvantageRow {
  title: string
  metric: string
  detail: string
}

interface CardRenderData {
  title: string
  handle: string
  avatarUrl: string
  primaryNiche: string
  subscriberCount: number
  medianViews: number
  targetVpsPct: number
  peakMultiple: number
  uploadsPerMonth: number
  overallScore: number
  grade: string
  archetypeName: string
  verdictLine: string
  dimensions: Array<{ key: string; label: string; shortLabel: string; score: number }>
  themes: string[]
  videoMultiples: number[]
  superpowerLabel: string
  superpowerText: string
  blindSpotLabel: string
  blindSpotText: string
  nextUnlockLabel: string
  nextUnlockText: string
  issueCode: string
  generatedLabel: string
  // Page 2 Playbook Data
  peers: CardPeerRow[]
  advantages: CardAdvantageRow[]
  ideasMode: "angles" | "breakouts"
  ideas: CardIdeaRow[]
  winningStrategies: string[]
  recommendedCadence: string
  weekOneMove: string
}

async function fetchQuickPeersForFallback(params: {
  targetChannelId: string
  targetTitle: string
  targetSubs: number
  primaryNiche: string
  topicQuery: string
  targetVideos: ReturnType<typeof enrichVideos>
}): Promise<CompetitorProfile[]> {
  const { targetChannelId, targetTitle, targetSubs, primaryNiche, topicQuery, targetVideos } = params
  const safeTargetSubs = Math.max(500, targetSubs)
  const targetIsClips = /\b(clips|highlights|moments)\b/i.test(targetTitle)
  const nicheBase = primaryNiche.split("&")[0].trim()
  const q = topicQuery.split(/\s+/).length >= 2
    ? `${topicQuery.split(/\s+/).slice(0, 2).join(" ")} ${nicheBase}`
    : `${nicheBase} breakdown`

  try {
    const sr = await fetchProtectedYouTubeApi({
      endpoint: "search",
      params: {
        part: "snippet",
        type: "video",
        q: q.slice(0, 70),
        order: "relevance",
        maxResults: "14",
        relevanceLanguage: "en",
        fields: "items(snippet(channelId,channelTitle,title))",
      },
      costUnits: 100,
      ttlSeconds: 3600,
    })
    const seen = new Map<string, string[]>()
    for (const item of sr.data?.items || []) {
      const cid = String(item?.snippet?.channelId || "")
      const ct = String(item?.snippet?.channelTitle || "")
      if (!cid || cid === targetChannelId) continue
      if (
        !targetIsClips &&
        /\b(clips|highlights|reaction|daily dose|news desk|60 minutes|msnbc|ms now|cnn|fox news|bbc news|nbc news|cbs news|abc news|cnbc|bloomberg|reuters|simplilearn|edureka|coursera|udemy|great learning|intellipaat)\b/i.test(ct)
      ) continue
      const prev = seen.get(cid) || []
      prev.push(String(item?.snippet?.title || ""))
      seen.set(cid, prev)
    }
    const ids = Array.from(seen.keys()).slice(0, 12)
    if (!ids.length) return []

    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "snippet,statistics,contentDetails",
        id: ids.join(","),
        fields: "items(id,snippet(title,customUrl,description,thumbnails),statistics(subscriberCount,viewCount,videoCount),contentDetails(relatedPlaylists/uploads))",
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })

    const targetTokens = new Set(targetVideos.flatMap((v) => v.topicTokens))
    const ranked = (chRes.data?.items || [])
      .map((ch: any) => {
        const subs = parseInt(ch?.statistics?.subscriberCount || "0", 10)
        if (subs < 100) return null
        const sizeRatio = subs / safeTargetSubs
        const sizeScore = Math.max(0, 100 - Math.abs(Math.log10(Math.max(0.01, sizeRatio))) * 45)
        const overlap = (seen.get(ch.id) || []).join(" ").toLowerCase().split(/\W+/).filter((w) => targetTokens.has(w)).length
        return { ch, subs, sizeRatio, score: sizeScore * 0.55 + Math.min(45, overlap * 9) }
      })
      .filter((x: any): x is { ch: any; subs: number; sizeRatio: number; score: number } => Boolean(x))
      .sort((a: { score: number }, b: { score: number }) => b.score - a.score)
      .slice(0, 6)

    const out = await Promise.all(
      ranked.map(async ({ ch, subs, sizeRatio }: { ch: any; subs: number; sizeRatio: number }): Promise<CompetitorProfile | null> => {
        const uId = ch?.contentDetails?.relatedPlaylists?.uploads
        if (!uId) return null
        const pl = await fetchProtectedYouTubeApi({
          endpoint: "playlistItems",
          params: { part: "contentDetails", playlistId: uId, maxResults: "10", fields: "items(contentDetails/videoId)" },
          costUnits: 1,
          ttlSeconds: 3600,
        }).catch(() => null)
        const vidsIds: string[] = (pl?.data?.items || []).map((x: any) => String(x?.contentDetails?.videoId || "")).filter(Boolean)
        if (!vidsIds.length) return null
        const vr = await fetchProtectedYouTubeApi({
          endpoint: "videos",
          params: { part: "snippet,statistics,contentDetails", id: vidsIds.join(","), fields: "items(id,snippet(title,publishedAt),statistics(viewCount,likeCount,commentCount),contentDetails(duration))" },
          costUnits: 1,
          ttlSeconds: 3600,
        }).catch(() => null)
        const enriched = enrichVideos(
          (vr?.data?.items || []).map((v: any) => ({
            videoId: String(v.id),
            title: String(v.snippet?.title || "Untitled"),
            description: "",
            thumbnailUrl: "",
            publishedAt: String(v.snippet?.publishedAt || ""),
            durationSeconds: parseIsoDurationSeconds(v.contentDetails?.duration || ""),
            views: parseInt(v.statistics?.viewCount || "0", 10),
            likes: parseInt(v.statistics?.likeCount || "0", 10),
            comments: parseInt(v.statistics?.commentCount || "0", 10),
          }))
        )
        if (!enriched.length) return null
        const med = Math.round(median(enriched.filter((v) => v.views > 0).map((v) => v.views)))
        if (med <= 0 || med / Math.max(100, subs) < 0.002) return null
        const cad = computeUploadCadence(enriched.map((v) => v.publishedAt))
        const best = [...enriched].sort((a, b) => b.performanceMultiple - a.performanceMultiple)[0]
        return {
          channelId: String(ch.id),
          title: String(ch.snippet?.title || "Peer"),
          handle: `@${String(ch.snippet?.customUrl || "").replace(/^@/, "")}`,
          avatarUrl: "",
          subscriberCount: subs,
          totalViews: parseInt(ch.statistics?.viewCount || "0", 10),
          videoCount: parseInt(ch.statistics?.videoCount || "0", 10),
          primaryNiche,
          sizeRatioVsTarget: round(sizeRatio, 2),
          relevanceReason: "Comparable niche peer",
          uploadsAnalyzed: enriched.length,
          uploadsPerMonth: cad.uploadsPerMonth,
          medianViews: med,
          avgViews: med,
          medianViewsPerSub: round(med / Math.max(100, subs), 3),
          recentMedianViews: med,
          breakoutRate: round((enriched.filter((v) => v.performanceMultiple >= 2).length / enriched.length) * 100, 1),
          engagementRate: 0,
          avgTitleLength: Math.round(median(enriched.map((v) => v.titleLength))),
          shortsSharePct: Math.round((enriched.filter((v) => v.format === "short").length / enriched.length) * 100),
          consistencyScore: 70,
          topTopics: Array.from(new Set(enriched.flatMap((v) => v.topicTokens))).slice(0, 4),
          topTitlePatterns: best ? [best.titleStructure] : [],
          topVideo: best
            ? { videoId: best.videoId, title: best.title, thumbnailUrl: "", views: best.views, multiple: best.performanceMultiple, format: best.format }
            : null,
          sampleVideos: enriched.map((v) => ({ videoId: v.videoId, title: v.title, views: v.views, publishedAt: v.publishedAt, ageDays: v.ageDays, format: v.format, topicTokens: v.topicTokens })),
        }
      })
    )
    return out.filter((x): x is CompetitorProfile => Boolean(x)).slice(0, 3)
  } catch {
    return []
  }
}

async function buildLiveFallbackCardData(rawId: string): Promise<CardRenderData | null> {
  const handle = extractHandleCandidate(rawId)
  if (!handle || handle.length < 2) return null

  try {
    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: { part: "snippet,statistics,contentDetails", forHandle: handle },
      costUnits: 1,
      ttlSeconds: 3600,
    })
    const ch = chRes.data?.items?.[0]
    if (!ch) return null

    const sn = ch.snippet || {}
    const st = ch.statistics || {}
    const uploadsId = ch.contentDetails?.relatedPlaylists?.uploads
    let rawVideos: any[] = []

    if (uploadsId) {
      const plRes = await fetchProtectedYouTubeApi({
        endpoint: "playlistItems",
        params: {
          part: "snippet,contentDetails",
          playlistId: uploadsId,
          maxResults: "36",
          fields: "items(contentDetails/videoId,snippet(title,publishedAt))",
        },
        costUnits: 1,
        ttlSeconds: 3600,
      }).catch(() => null)
      const ids: string[] = (plRes?.data?.items || [])
        .filter((it: any) => {
          const t = String(it?.snippet?.title || "")
          return t !== "Private video" && t !== "Deleted video" && Boolean(it?.contentDetails?.videoId)
        })
        .map((x: any) => String(x?.contentDetails?.videoId || ""))
        .filter(Boolean)
      if (ids.length > 0) {
        const vidRes = await fetchProtectedYouTubeApi({
          endpoint: "videos",
          params: {
            part: "snippet,statistics,contentDetails",
            id: ids.slice(0, 36).join(","),
            fields:
              "items(id,snippet(title,description,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))",
          },
          costUnits: 1,
          ttlSeconds: 3600,
        }).catch(() => null)
        rawVideos = (vidRes?.data?.items || []).map((v: any) => ({
          videoId: String(v.id),
          title: String(v.snippet?.title || "Untitled"),
          description: String(v.snippet?.description || "").slice(0, 200),
          thumbnailUrl: v.snippet?.thumbnails?.high?.url || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
          publishedAt: String(v.snippet?.publishedAt || ""),
          durationSeconds: parseIsoDurationSeconds(v.contentDetails?.duration || ""),
          views: parseInt(v.statistics?.viewCount || "0", 10),
          likes: parseInt(v.statistics?.likeCount || "0", 10),
          comments: parseInt(v.statistics?.commentCount || "0", 10),
        }))
      }
    }

    const enriched = enrichVideos(rawVideos)
    const subs = parseInt(st.subscriberCount || "0", 10)
    const medViews = Math.round(median(enriched.filter((v) => v.views > 0).map((v) => v.views)))
    const cadence = computeUploadCadence(enriched.map((v) => v.publishedAt))
    const momentum = computeMomentum(enriched)
    const longShare = enriched.length
      ? Math.round((enriched.filter((v) => v.format === "long").length / enriched.length) * 100)
      : 100
    const primaryNiche = detectChannelNiche(
      { title: sn.title, description: sn.description, handle },
      enriched.map((v) => v.title)
    )
    const topicQuery = extractChannelTopicQuery(
      { title: sn.title, description: sn.description, handle },
      enriched.map((v) => v.title)
    )

    // Fetch comparable peers on BOTH Page 1 & Page 2 so scores & tiers match identically
    const peersRaw = await fetchQuickPeersForFallback({
      targetChannelId: String(ch.id),
      targetTitle: String(sn.title || handle),
      targetSubs: subs,
      primaryNiche,
      topicQuery,
      targetVideos: enriched,
    })

    const gaps = peersRaw.length ? buildTopicGapComparisons(enriched, subs, peersRaw) : []

    const scorecard = computeDimensionScorecard({
      videos: enriched,
      subscriberCount: subs,
      uploadsPerMonth: cadence.uploadsPerMonth,
      consistencyCv: cadence.consistencyCv,
      longFormSharePct: longShare,
      shortsSharePct: 100 - longShare,
      momentum,
      competitors: peersRaw,
    })
    const arch = deriveCreatorArchetype({
      videos: enriched,
      primaryNiche,
      uploadsPerMonth: cadence.uploadsPerMonth,
      avgEngagementRate: scorecard.metrics.avgEngagementRate,
      breakoutFrequencyPct: scorecard.metrics.breakoutFrequencyPct,
      shortsSharePct: 100 - longShare,
      typicalDurationSec: Math.round(median(enriched.map((v) => v.durationSeconds).filter((d) => d > 0))),
    })
    const sortedDims = [...scorecard.dimensions].sort((a, b) => b.score - a.score)
    const best = sortedDims[0]
    const worst = sortedDims[sortedDims.length - 1]
    const peakVid = [...enriched].sort((a, b) => b.performanceMultiple - a.performanceMultiple)[0]
    const topTopics = Array.from(
      enriched.reduce((m, v) => {
        for (const t of new Set(v.topicTokens)) m.set(t, (m.get(t) || 0) + 1)
        return m
      }, new Map<string, number>()).entries()
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([t]) => t)

    const chrono = [...enriched]
      .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
      .slice(-14)
      .map((v) => v.performanceMultiple)

    const dateLabel = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase()
    const code = String(ch.id || handle).slice(-4).toUpperCase()

    // Real peer breakout videos (zero synthetic Mad-Libs titles on cold fallback)
    const peerBreakouts: CardIdeaRow[] = peersRaw
      .filter((p) => Boolean(p.topVideo?.title))
      .sort((a, b) => (b.topVideo?.multiple || 0) - (a.topVideo?.multiple || 0))
      .slice(0, 3)
      .map((p) => ({
        title: String(p.topVideo!.title),
        badgeText: `${p.title.toUpperCase()} · ${formatCompact(p.topVideo!.views)} VIEWS`,
        format: p.topVideo!.format === "short" ? "Short" : "Long-form",
        metricValue: `${p.topVideo!.multiple}×`,
        metricLabel: "VS PEER MED",
      }))

    const fallbackIdeas: CardIdeaRow[] =
      peerBreakouts.length > 0
        ? peerBreakouts
        : [...enriched]
            .sort((a, b) => b.performanceMultiple - a.performanceMultiple)
            .slice(0, 3)
            .map((v) => ({
              title: v.title,
              badgeText: `YOUR BREAKOUT · ${formatCompact(v.views)} VIEWS`,
              format: v.format === "short" ? "Short" : "Long-form",
              metricValue: `${v.performanceMultiple}×`,
              metricLabel: "VS MEDIAN",
            }))

    const peerMedCadence = peersRaw.length
      ? round(median(peersRaw.map((p) => p.uploadsPerMonth)), 1)
      : cadence.uploadsPerMonth
    const peerAvgBreakout = peersRaw.length
      ? round(median(peersRaw.map((p) => p.breakoutRate)), 0)
      : scorecard.metrics.breakoutFrequencyPct
    const peerAvgTitleLen = peersRaw.length
      ? Math.round(median(peersRaw.map((p) => p.avgTitleLength)))
      : scorecard.metrics.avgTitleLength

    const fallbackAdv: CardAdvantageRow[] = gaps
      .filter((g) => g.verdict !== "target_edge")
      .slice(0, 3)
      .map((g) => ({
        title: g.verdict === "untapped_gap" ? `Untapped topic: "${g.topic}"` : `Peer edge on "${g.topic}"`,
        metric:
          g.targetMedianViews !== null
            ? `${formatCompact(g.competitorMedianViews)} vs ${formatCompact(g.targetMedianViews)}`
            : `${formatCompact(g.competitorMedianViews)} MED`,
        detail: g.evidence,
      }))

    if (fallbackAdv.length < 3 && peersRaw.length > 0) {
      fallbackAdv.push({
        title:
          cadence.uploadsPerMonth >= peerMedCadence
            ? `Cadence ahead (${cadence.uploadsPerMonth}/mo)`
            : `Cadence gap vs peers`,
        metric: `${cadence.uploadsPerMonth} vs ${peerMedCadence}/MO`,
        detail:
          cadence.uploadsPerMonth >= peerMedCadence
            ? `Publishing faster than the peer median of ${peerMedCadence}/mo gives more breakout swings.`
            : `Peers ship ${peerMedCadence}/mo vs your ${cadence.uploadsPerMonth}/mo — extra shots lift breakout odds.`,
      })
    }
    if (fallbackAdv.length < 3) {
      fallbackAdv.push({
        title:
          scorecard.metrics.mobileSafePct >= 70
            ? `Clean mobile titles (${scorecard.metrics.mobileSafePct}%)`
            : `Mobile cutoff risk`,
        metric: `AVG ${scorecard.metrics.avgTitleLength}C · PEERS ${peerAvgTitleLen}C`,
        detail: `${scorecard.metrics.mobileSafePct}% of your titles fit ≤52 chars without mobile feed truncation.`,
      })
    }
    if (fallbackAdv.length < 3) {
      fallbackAdv.push({
        title:
          scorecard.metrics.breakoutFrequencyPct >= peerAvgBreakout
            ? `Strong hit rate (${scorecard.metrics.breakoutFrequencyPct}%)`
            : `Breakout rate gap`,
        metric: `${scorecard.metrics.breakoutFrequencyPct}% VS ${peerAvgBreakout}% PEER`,
        detail: `Videos hitting ≥2× median views signal packaging & topic resonance with Browse viewers.`,
      })
    }

    const peakTitleClip = peakVid
      ? peakVid.title.length <= 44
        ? peakVid.title
        : peakVid.title.slice(0, 43).replace(/\s+\S*$/, "") + "…"
      : ""

    return {
      title: String(sn.title || handle),
      handle: `@${String(sn.customUrl || handle).replace(/^@/, "")}`,
      avatarUrl: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || "",
      primaryNiche,
      subscriberCount: subs,
      medianViews: medViews,
      targetVpsPct: round(scorecard.metrics.viewsPerSubRatio * 100, 1),
      peakMultiple: peakVid ? peakVid.performanceMultiple : 1,
      uploadsPerMonth: cadence.uploadsPerMonth,
      overallScore: scorecard.overallScore,
      grade: scorecard.grade,
      archetypeName: arch.name,
      verdictLine: arch.tagline,
      dimensions: scorecard.dimensions.map((d) => ({
        key: d.key,
        label: d.label,
        shortLabel: d.shortLabel,
        score: d.score,
      })),
      themes: topTopics.length ? topTopics : [primaryNiche],
      videoMultiples: chrono.length ? chrono : [1],
      superpowerLabel: `${best.shortLabel.toUpperCase()} · ${best.score}`,
      superpowerText: best.summary,
      blindSpotLabel: `${worst.shortLabel.toUpperCase()} · ${worst.score}`,
      blindSpotText: worst.summary,
      nextUnlockLabel: "TOP BREAKOUT",
      nextUnlockText: peakVid
        ? `${peakVid.performanceMultiple}× median: "${peakTitleClip}"`
        : `Tighten titles under 52 chars so mobile feeds never cut off the hook.`,
      issueCode: `NO. ${code}`,
      generatedLabel: dateLabel,
      peers: peersRaw.map((p) => ({
        title: p.title,
        subs: p.subscriberCount,
        medianViews: p.medianViews,
        vpsPct: round(p.medianViewsPerSub * 100, 1),
        cadence: p.uploadsPerMonth,
        topAngle: p.topVideo?.title || `${p.topTopics.slice(0, 2).join(" / ")}`,
      })),
      advantages: fallbackAdv.slice(0, 3),
      ideasMode: "breakouts",
      ideas: fallbackIdeas,
      winningStrategies: peersRaw.slice(0, 3).map(
        (p) => `${p.title} averages ${formatCompact(p.medianViews)} median views with ${p.topTitlePatterns[0] || "consistent"} titles.`
      ),
      recommendedCadence: `${Math.max(1, Math.min(12, Math.round(cadence.uploadsPerMonth || 4)))} uploads/month`,
      weekOneMove: peakVid
        ? `Study top breakout "${peakTitleClip}" & tighten next 2 titles ≤52c.`
        : `Audit next 2 titles under 52 chars before publishing.`,
    }
  } catch (err) {
    console.warn("[creator-intelligence/card] Live fallback failed:", (err as Error)?.message)
    return null
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = (searchParams.get("id") || "").trim()
  const rawTheme = (searchParams.get("theme") || "obsidian").toLowerCase()
  const theme: CardTheme =
    rawTheme === "cream" || rawTheme === "blueprint" ? rawTheme : "obsidian"
  const page: CardPage = searchParams.get("page") === "2" ? 2 : 1

  const tokens = getThemeTokens(theme)
  const logoUri = getBrandLogoDataUri(tokens.logoMode)
  const fonts = await loadCardFonts()

  const report = id ? getPublicCreatorReport(id, true) : null

  const card: CardRenderData | null = report
    ? (() => {
        const sortedDims = [...report.scorecard.dimensions].sort((a, b) => b.score - a.score)
        const best = sortedDims[0]
        const worst = sortedDims[sortedDims.length - 1]
        const peakVid = [...report.performance.videos].sort(
          (a, b) => b.performanceMultiple - a.performanceMultiple
        )[0]
        const chrono = [...report.performance.videos]
          .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
          .slice(-14)
          .map((v) => v.performanceMultiple)
        const dateLabel = new Date(report.generatedAt)
          .toLocaleDateString("en-US", { month: "short", year: "numeric" })
          .toUpperCase()
        return {
          title: report.identity.title,
          handle: report.identity.handle,
          avatarUrl: report.identity.avatarUrl,
          primaryNiche: report.identity.primaryNiche,
          subscriberCount: report.identity.subscriberCount,
          medianViews: report.identity.medianViews,
          targetVpsPct: round(report.competitors.targetNormalizedViewsPerSub * 100, 1),
          peakMultiple: peakVid ? peakVid.performanceMultiple : 1,
          uploadsPerMonth: report.identity.uploadsPerMonth,
          overallScore: report.scorecard.overallScore,
          grade: report.scorecard.grade,
          archetypeName: report.archetype.name,
          verdictLine: report.archetype.tagline,
          dimensions: report.scorecard.dimensions.map((d) => ({
            key: d.key,
            label: d.label,
            shortLabel: d.shortLabel,
            score: d.score,
          })),
          themes: report.channelDna.dominantThemes.slice(0, 4),
          videoMultiples: chrono.length ? chrono : [1],
          superpowerLabel: `${best.shortLabel.toUpperCase()} · ${best.score}`,
          superpowerText: report.shareCard.headlineStrength || best.summary,
          blindSpotLabel: `${worst.shortLabel.toUpperCase()} · ${worst.score}`,
          blindSpotText: report.shareCard.headlineWeakness || worst.summary,
          nextUnlockLabel: "NEXT UNLOCK",
          nextUnlockText: report.shareCard.topOpportunity || report.scorecard.surpriseInsight,
          issueCode: `NO. ${report.id.slice(-4).toUpperCase()}`,
          generatedLabel: dateLabel,
          peers: report.competitors.list.slice(0, 3).map((p) => ({
            title: p.title,
            subs: p.subscriberCount,
            medianViews: p.medianViews,
            vpsPct: round(p.medianViewsPerSub * 100, 1),
            cadence: p.uploadsPerMonth,
            topAngle: p.topVideo?.title || p.topTopics.slice(0, 2).join(" / "),
          })),
          advantages: report.competitors.whyOutperforming.slice(0, 3).map((w) => ({
            title: w.title,
            metric: w.metricComparison || w.competitorName,
            detail: w.evidence,
          })),
          ideasMode: "angles",
          ideas: report.opportunities.slice(0, 3).map((o) => ({
            title: o.title,
            badgeText: `THUMB: ${o.thumbText}`,
            format: o.recommendedFormat,
            metricValue: String(o.opportunityScore),
            metricLabel: "EST",
          })),
          winningStrategies: report.competitors.winningStrategies.slice(0, 3),
          recommendedCadence: report.actionPlan.recommendedCadence,
          weekOneMove:
            report.actionPlan.weeks[0]?.tasks?.[0] ||
            report.competitors.howToBeatThem[0] ||
            "Ship your top opportunity angle with a mobile-safe title under 52 chars.",
        }
      })()
    : id
    ? await buildLiveFallbackCardData(id)
    : null

  const monoFont = fonts.some((f) => f.name === "JetBrainsMono") ? "JetBrainsMono, monospace" : "monospace"
  const displayFont = fonts.some((f) => f.name === "SpaceGrotesk") ? "SpaceGrotesk, sans-serif" : "sans-serif"

  if (!card) {
    return new ImageResponse(
      (
        <div
          style={{
            width: 1200,
            height: 1350,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: tokens.bg,
            color: tokens.ink,
            fontFamily: displayFont,
            padding: 80,
          }}
        >
          {logoUri && <img src={logoUri} height={54} style={{ objectFit: "contain" }} />}
          <div style={{ fontSize: 54, fontWeight: 700, marginTop: 40, textAlign: "center", letterSpacing: -1.5 }}>
            Creator Intelligence Report Card
          </div>
          <div style={{ fontSize: 24, color: tokens.muted, marginTop: 18 }}>
            preyt.integralgroups.in/report/@handle
          </div>
        </div>
      ),
      { width: 1200, height: 1350, fonts }
    )
  }

  const accent = getArchetypeAccent(card.archetypeName, theme)
  const clip = (str: string, max: number) =>
    str.length <= max ? str : str.slice(0, max - 1).replace(/\s+\S*$/, "") + "…"

  // ══════════════════════════════════════════════════════════════
  // PAGE 2: COMPETITOR & GROWTH PLAYBOOK CARD (1200 × 1350)
  // ══════════════════════════════════════════════════════════════
  if (page === 2) {
    const maxVps = Math.max(
      1,
      card.targetVpsPct,
      ...card.peers.map((p) => p.vpsPct)
    )

    return new ImageResponse(
      (
        <div
          style={{
            width: 1200,
            height: 1350,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: tokens.bg,
            backgroundImage: tokens.bgImage,
            backgroundSize: (tokens as any).bgSize || "100% 100%",
            color: tokens.ink,
            fontFamily: displayFont,
            padding: "46px 56px 44px 56px",
          }}
        >
          {/* MASTHEAD */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 20,
              borderBottom: `1px solid ${tokens.lineStrong}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              {logoUri ? (
                <img src={logoUri} height={32} style={{ objectFit: "contain" }} />
              ) : (
                <span style={{ fontSize: 26, fontWeight: 700 }}>preYT</span>
              )}
              <div style={{ width: 1, height: 22, backgroundColor: tokens.lineStrong, display: "flex" }} />
              <span style={{ fontFamily: monoFont, fontSize: 13, letterSpacing: 2.4, color: tokens.muted, fontWeight: 700 }}>
                GROWTH PLAYBOOK · PAGE 02 / 02
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: monoFont, fontSize: 13, fontWeight: 700, letterSpacing: 1.8 }}>
              <span style={{ color: accent.hex }}>{card.handle.toUpperCase()}</span>
              <span style={{ color: tokens.subtle }}>/</span>
              <span style={{ color: tokens.muted }}>{card.overallScore} · TIER {card.grade}</span>
            </div>
          </div>

          {/* MINI CHANNEL IDENTITY BAR */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "22px 0",
              borderBottom: `1px solid ${tokens.line}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              {card.avatarUrl ? (
                <img src={card.avatarUrl} width={60} height={60} style={{ borderRadius: 999, border: `2px solid ${accent.hex}`, objectFit: "cover" }} />
              ) : (
                <div style={{ width: 60, height: 60, borderRadius: 999, backgroundColor: accent.softBg, color: accent.hex, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700 }}>
                  {card.title.charAt(0)}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -1, lineHeight: 1.05 }}>
                  {clip(card.title, 26)} — Playbook
                </span>
                <span style={{ fontFamily: monoFont, fontSize: 13, color: tokens.muted, marginTop: 4 }}>
                  {card.primaryNiche.toUpperCase()} · {formatCompact(card.medianViews)} MEDIAN VIEWS · {card.uploadsPerMonth}/MO CADENCE
                </span>
              </div>
            </div>
          </div>

          {/* 01. WHAT'S WORKING FOR COMPETITORS */}
          <div style={{ display: "flex", flexDirection: "column", padding: "24px 0", borderBottom: `1px solid ${tokens.line}`, gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.2, color: accent.hex, fontWeight: 700 }}>
                01 · WHAT&apos;S WORKING FOR COMPARABLE COMPETITORS
              </span>
              <span style={{ fontFamily: monoFont, fontSize: 11, color: tokens.subtle }}>
                VIEWS / SUBSCRIBER (NORMALIZED)
              </span>
            </div>

            {/* Target row */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 0" }}>
              <span style={{ width: 220, fontSize: 17, fontWeight: 700, color: tokens.ink }}>
                {clip(card.title, 19)} (You)
              </span>
              <div style={{ flex: 1, height: 12, backgroundColor: tokens.track, borderRadius: 999, display: "flex" }}>
                <div style={{ width: `${Math.max(5, Math.min(100, (card.targetVpsPct / maxVps) * 100))}%`, height: 12, borderRadius: 999, backgroundColor: accent.hex, display: "flex" }} />
              </div>
              <span style={{ width: 92, textAlign: "right", fontFamily: monoFont, fontSize: 15, fontWeight: 700, color: accent.hex }}>
                {card.targetVpsPct}%
              </span>
              <span style={{ width: 290, fontSize: 13, color: tokens.muted }}>
                Med {formatCompact(card.medianViews)} · {card.uploadsPerMonth}/mo
              </span>
            </div>

            {card.peers.length > 0 ? (
              card.peers.map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 0", borderTop: `1px solid ${tokens.line}` }}>
                  <span style={{ width: 220, fontSize: 17, fontWeight: 700, color: tokens.muted }}>
                    {clip(p.title, 20)}
                  </span>
                  <div style={{ flex: 1, height: 10, backgroundColor: tokens.track, borderRadius: 999, display: "flex" }}>
                    <div style={{ width: `${Math.max(4, Math.min(100, (p.vpsPct / maxVps) * 100))}%`, height: 10, borderRadius: 999, backgroundColor: tokens.barNormal, display: "flex" }} />
                  </div>
                  <span style={{ width: 92, textAlign: "right", fontFamily: monoFont, fontSize: 15, fontWeight: 700, color: tokens.ink }}>
                    {p.vpsPct}%
                  </span>
                  <span style={{ width: 290, fontSize: 13, color: tokens.subtle }}>
                    {clip(`Top: ${p.topAngle}`, 38)}
                  </span>
                </div>
              ))
            ) : (
              <span style={{ fontSize: 16, color: tokens.muted }}>
                Open full report to inspect live peer benchmarks for this channel.
              </span>
            )}
          </div>

          {/* 02. WHY THEY'RE OUTPERFORMING YOU */}
          <div style={{ display: "flex", flexDirection: "column", padding: "24px 0", borderBottom: `1px solid ${tokens.line}`, gap: 14 }}>
            <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.2, color: tokens.blindCol, fontWeight: 700 }}>
              02 · KEY GAPS &amp; COMPETITIVE ADVANTAGES
            </span>
            <div style={{ display: "flex", gap: 24 }}>
              {(card.advantages.length ? card.advantages : [{ title: "Tighten mobile titles", metric: "≤52c", detail: "Keep core hook visible before phone feed truncation." }]).slice(0, 3).map((adv, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    paddingLeft: i === 0 ? 0 : 24,
                    borderLeft: i === 0 ? "none" : `1px solid ${tokens.line}`,
                  }}
                >
                  <span style={{ fontFamily: monoFont, fontSize: 11, color: tokens.blindCol, fontWeight: 700, marginBottom: 6 }}>
                    {clip(adv.metric, 24).toUpperCase()}
                  </span>
                  <span style={{ fontSize: 19, fontWeight: 700, color: tokens.ink, lineHeight: 1.24 }}>
                    {clip(adv.title, 44)}
                  </span>
                  <span style={{ fontSize: 14, color: tokens.muted, marginTop: 8, lineHeight: 1.38 }}>
                    {clip(adv.detail, 122)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 03. WHAT WILL ACTUALLY WORK FOR YOU (AI ANGLES OR REAL PEER BREAKOUTS) */}
          <div style={{ display: "flex", flexDirection: "column", padding: "24px 0", borderBottom: `1px solid ${tokens.line}`, gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.2, color: tokens.superCol, fontWeight: 700 }}>
                {card.ideasMode === "angles"
                  ? `03 · 3 VIDEO ANGLES BUILT FOR ${card.handle.toUpperCase()}`
                  : "03 · TOP COMPETITOR BREAKOUTS TO ADAPT"}
              </span>
              <span style={{ fontFamily: monoFont, fontSize: 11, color: tokens.subtle }}>
                {card.ideasMode === "angles" ? "EST. OPPORTUNITY SCORE" : "REAL PERFORMANCE VS MEDIAN"}
              </span>
            </div>

            {card.ideas.slice(0, 3).map((idea, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 20px",
                  borderRadius: 14,
                  backgroundColor: tokens.surface,
                  border: `1px solid ${tokens.line}`,
                  gap: 20,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                  <span style={{ fontSize: 21, fontWeight: 700, color: tokens.ink, lineHeight: 1.2 }}>
                    {clip(idea.title, 60)}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: 6,
                        backgroundColor: accent.softBg,
                        color: accent.hex,
                        fontFamily: monoFont,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {clip(idea.badgeText, 38)}
                    </span>
                    <span style={{ fontFamily: monoFont, fontSize: 11, color: tokens.subtle }}>
                      {clip(idea.format, 24).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 96,
                    height: 64,
                    borderRadius: 12,
                    border: `1.5px solid ${tokens.superCol}`,
                  }}
                >
                  <span style={{ fontFamily: monoFont, fontSize: 24, fontWeight: 700, color: tokens.superCol, lineHeight: 1 }}>
                    {idea.metricValue}
                  </span>
                  <span style={{ fontFamily: monoFont, fontSize: 9, color: tokens.subtle, marginTop: 3 }}>
                    {idea.metricLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* 04. 30-DAY FOCUS */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0", gap: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <span style={{ fontFamily: monoFont, fontSize: 11, letterSpacing: 2, color: tokens.subtle, fontWeight: 700 }}>
                04 · FIRST MOVE (WEEK 1)
              </span>
              <span style={{ fontSize: 18, fontWeight: 700, color: tokens.ink, marginTop: 6 }}>
                {clip(card.weekOneMove, 82)}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", paddingLeft: 24, borderLeft: `1px solid ${tokens.line}` }}>
              <span style={{ fontFamily: monoFont, fontSize: 11, letterSpacing: 2, color: tokens.subtle, fontWeight: 700 }}>
                TARGET CADENCE
              </span>
              <span style={{ fontFamily: monoFont, fontSize: 20, fontWeight: 700, color: accent.hex, marginTop: 4 }}>
                {clip(card.recommendedCadence, 24)}
              </span>
            </div>
          </div>

          {/* FOOTER */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 20,
              borderTop: `2px solid ${accent.hex}`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: monoFont, fontSize: 18, fontWeight: 700, color: tokens.ink }}>
                preyt.integralgroups.in/report/{card.handle}
              </span>
              <span style={{ fontSize: 13, color: tokens.subtle }}>
                Opportunity scores are estimates from public data — not guaranteed views
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "13px 24px",
                borderRadius: 999,
                backgroundColor: tokens.ctaBg,
                color: tokens.ctaInk,
                fontFamily: monoFont,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: 0.8,
              }}
            >
              OPEN FULL REPORT →
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 1350,
        fonts,
        headers: { "Cache-Control": "public, max-age=1800, s-maxage=1800" },
      }
    )
  }

  // ══════════════════════════════════════════════════════════════
  // PAGE 1: CREATOR TRADING CARD (1200 × 1350)
  // ══════════════════════════════════════════════════════════════
  const gSize = 216
  const gR = 88
  const gCirc = 2 * Math.PI * gR
  const arcLen = gCirc * 0.75
  const filledLen = Math.max(8, (Math.min(100, Math.max(0, card.overallScore)) / 100) * arcLen)

  const rW = 460
  const rH = 380
  const rCx = rW / 2
  const rCy = rH / 2
  const rMax = 118
  const axes = card.dimensions.slice(0, 8)
  const ptAt = (i: number, radius: number) => {
    const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2
    return { x: rCx + Math.cos(a) * radius, y: rCy + Math.sin(a) * radius }
  }
  const polyStr = (radiusFn: (i: number) => number) =>
    axes.map((_, i) => ptAt(i, radiusFn(i))).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
  const dataPoly = polyStr((i) => (Math.max(12, axes[i].score) / 100) * rMax)
  const labelPositions = axes.map((ax, i) => {
    const p = ptAt(i, rMax + 46)
    return { ...ax, left: p.x, top: p.y }
  })

  const maxMult = Math.max(2.2, ...card.videoMultiples)
  const medLineBottom = Math.min(92, (1 / maxMult) * 100)

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 1350,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: tokens.bg,
          backgroundImage: tokens.bgImage,
          backgroundSize: (tokens as any).bgSize || "100% 100%",
          color: tokens.ink,
          fontFamily: displayFont,
          padding: "48px 56px 46px 56px",
        }}
      >
        {/* 1. MASTHEAD */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 22,
            borderBottom: `1px solid ${tokens.lineStrong}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {logoUri ? (
              <img src={logoUri} height={34} style={{ objectFit: "contain" }} />
            ) : (
              <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: -1 }}>preYT</span>
            )}
            <div style={{ width: 1, height: 22, backgroundColor: tokens.lineStrong, display: "flex" }} />
            <span style={{ fontFamily: monoFont, fontSize: 13, letterSpacing: 2.4, color: tokens.muted, fontWeight: 700 }}>
              CREATOR DOSSIER · PAGE 01 / 02
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: monoFont, fontSize: 13, fontWeight: 700, letterSpacing: 2, color: tokens.muted }}>
            <span style={{ color: accent.hex }}>{card.primaryNiche.toUpperCase()}</span>
            <span>/</span>
            <span>{card.generatedLabel}</span>
          </div>
        </div>

        {/* 2. HERO IDENTITY + 270° SCORE GAUGE */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "36px 0 32px 0",
            borderBottom: `1px solid ${tokens.line}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 30, maxWidth: 800 }}>
            <div style={{ display: "flex", padding: 5, borderRadius: 999, border: `3px solid ${accent.hex}`, backgroundColor: tokens.bg }}>
              {card.avatarUrl ? (
                <img src={card.avatarUrl} width={124} height={124} style={{ borderRadius: 999, objectFit: "cover" }} />
              ) : (
                <div style={{ width: 124, height: 124, borderRadius: 999, backgroundColor: accent.softBg, color: accent.hex, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, fontWeight: 700 }}>
                  {card.title.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <span style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: accent.softBg, border: `1px solid ${accent.hex}66`, color: accent.hex, fontFamily: monoFont, fontSize: 13, fontWeight: 700, letterSpacing: 1.8 }}>
                  {card.archetypeName.toUpperCase()}
                </span>
              </div>
              <span style={{ fontSize: card.title.length > 18 ? 48 : 60, fontWeight: 700, letterSpacing: -2, lineHeight: 1.0 }}>
                {clip(card.title, 24)}
              </span>
              <span style={{ fontFamily: monoFont, fontSize: 20, color: tokens.muted, marginTop: 10 }}>
                {card.handle}
              </span>
              <span style={{ fontSize: 19, color: tokens.subtle, marginTop: 10, maxWidth: 580, lineHeight: 1.32 }}>
                {clip(card.verdictLine, 84)}
              </span>
            </div>
          </div>

          <div style={{ position: "relative", width: gSize, height: gSize, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={gSize} height={gSize} viewBox={`0 0 ${gSize} ${gSize}`}>
              <circle cx={gSize / 2} cy={gSize / 2} r={gR} fill="none" stroke={tokens.track} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${arcLen} ${gCirc}`} transform={`rotate(135 ${gSize / 2} ${gSize / 2})`} />
              <circle cx={gSize / 2} cy={gSize / 2} r={gR} fill="none" stroke={accent.hex} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${filledLen} ${gCirc}`} transform={`rotate(135 ${gSize / 2} ${gSize / 2})`} />
            </svg>
            <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", marginTop: 8 }}>
              <span style={{ fontFamily: monoFont, fontSize: 66, fontWeight: 700, color: tokens.ink, lineHeight: 0.95, letterSpacing: -3 }}>
                {card.overallScore}
              </span>
              <span style={{ fontFamily: monoFont, fontSize: 13, letterSpacing: 2.2, color: accent.hex, fontWeight: 700, marginTop: 6 }}>
                TIER {card.grade}
              </span>
            </div>
          </div>
        </div>

        {/* 3. BIG 4 KPI STRIP */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 0", borderBottom: `1px solid ${tokens.line}` }}>
          {[
            { label: "SUBSCRIBERS", val: formatCompact(card.subscriberCount) },
            { label: "MEDIAN VIEWS", val: formatCompact(card.medianViews) },
            { label: "PEAK BREAKOUT", val: `${card.peakMultiple.toFixed(1)}×` },
            { label: "UPLOAD CADENCE", val: `${card.uploadsPerMonth}/MO` },
          ].map((k, idx) => (
            <div key={k.label} style={{ flex: 1, display: "flex", flexDirection: "column", paddingLeft: idx === 0 ? 0 : 28, borderLeft: idx === 0 ? "none" : `1px solid ${tokens.line}` }}>
              <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.2, color: tokens.subtle, fontWeight: 700 }}>{k.label}</span>
              <span style={{ fontFamily: monoFont, fontSize: 40, fontWeight: 700, color: idx === 2 ? accent.hex : tokens.ink, marginTop: 4, letterSpacing: -1.5 }}>{k.val}</span>
            </div>
          ))}
        </div>

        {/* 4. RADAR + SPARKLINE */}
        <div style={{ display: "flex", gap: 36, padding: "30px 0", borderBottom: `1px solid ${tokens.line}`, alignItems: "center" }}>
          <div style={{ width: rW, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.4, color: tokens.subtle, fontWeight: 700, marginBottom: 8 }}>
              8-AXIS CHANNEL DNA RADAR
            </span>
            <div style={{ position: "relative", width: rW, height: rH, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={rW} height={rH} viewBox={`0 0 ${rW} ${rH}`}>
                {[0.25, 0.5, 0.75, 1].map((frac) => (
                  <polygon key={frac} points={polyStr(() => frac * rMax)} fill="none" stroke={tokens.line} strokeWidth={frac === 1 ? "1.6" : "1"} />
                ))}
                {axes.map((_, i) => {
                  const p = ptAt(i, rMax)
                  return <line key={i} x1={rCx} y1={rCy} x2={p.x} y2={p.y} stroke={tokens.line} strokeWidth="1" />
                })}
                <polygon points={dataPoly} fill={accent.hex} fillOpacity="0.22" stroke={accent.hex} strokeWidth="2.8" />
                {axes.map((ax, i) => {
                  const p = ptAt(i, (Math.max(12, ax.score) / 100) * rMax)
                  return <circle key={ax.key} cx={p.x} cy={p.y} r="5" fill={accent.hex} stroke={tokens.bg} strokeWidth="2" />
                })}
              </svg>
              {labelPositions.map((lp) => (
                <div key={lp.key} style={{ position: "absolute", left: Math.round(lp.left - 58), top: Math.round(lp.top - 18), width: 116, display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <span style={{ fontFamily: monoFont, fontSize: 11, letterSpacing: 1.2, color: tokens.muted, fontWeight: 700, textAlign: "center" }}>
                    {lp.shortLabel.toUpperCase()}
                  </span>
                  <span style={{ fontFamily: monoFont, fontSize: 15, fontWeight: 700, color: lp.score >= 75 ? accent.hex : tokens.ink }}>
                    {lp.score}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", height: 360, paddingLeft: 32, borderLeft: `1px solid ${tokens.line}` }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.4, color: tokens.subtle, fontWeight: 700 }}>RECENT VELOCITY VS MEDIAN</span>
                <span style={{ fontFamily: monoFont, fontSize: 11, color: tokens.barBreak, fontWeight: 700 }}>● ≥2× BREAKOUT</span>
              </div>
              <div style={{ position: "relative", height: 170, display: "flex", alignItems: "flex-end", gap: 10, marginTop: 18, paddingBottom: 6, borderBottom: `1px solid ${tokens.lineStrong}` }}>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: `${medLineBottom}%`, borderTop: `1.5px dashed ${tokens.subtle}`, display: "flex" }} />
                {card.videoMultiples.map((m, idx) => {
                  const pct = Math.max(8, Math.min(100, (m / maxMult) * 100))
                  const barColor = m >= 2.0 ? tokens.barBreak : m < 0.7 ? tokens.barWeak : tokens.barNormal
                  return <div key={idx} style={{ flex: 1, height: `${pct}%`, borderRadius: "4px 4px 0 0", backgroundColor: barColor, display: "flex" }} />
                })}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: monoFont, fontSize: 11, color: tokens.subtle, marginTop: 8 }}>
                <span>OLDER UPLOADS</span>
                <span>LATEST →</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", paddingTop: 18, borderTop: `1px solid ${tokens.line}`, gap: 12 }}>
              <span style={{ fontFamily: monoFont, fontSize: 12, letterSpacing: 2.4, color: tokens.subtle, fontWeight: 700 }}>
                DOMINANT TOPIC SIGNATURE
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {card.themes.map((t, i) => (
                  <span key={i} style={{ padding: "8px 16px", borderRadius: 8, backgroundColor: tokens.surface, border: `1px solid ${tokens.lineStrong}`, fontFamily: monoFont, fontSize: 15, fontWeight: 700, color: tokens.ink }}>
                    #{t.toUpperCase().replace(/\s+/g, "_").slice(0, 16)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 5. 3-COLUMN DIAGNOSIS */}
        <div style={{ display: "flex", padding: "28px 0", gap: 28 }}>
          {[
            { num: "01", tag: card.superpowerLabel, heading: "SUPERPOWER", text: card.superpowerText, col: tokens.superCol },
            { num: "02", tag: card.blindSpotLabel, heading: "BLIND SPOT", text: card.blindSpotText, col: tokens.blindCol },
            { num: "03", tag: card.nextUnlockLabel, heading: "NEXT UNLOCK", text: card.nextUnlockText, col: accent.hex },
          ].map((item, idx) => (
            <div key={item.num} style={{ flex: 1, display: "flex", flexDirection: "column", paddingLeft: idx === 0 ? 0 : 28, borderLeft: idx === 0 ? "none" : `1px solid ${tokens.line}` }}>
              <span style={{ fontFamily: monoFont, fontSize: 12, fontWeight: 700, letterSpacing: 2, color: item.col, marginBottom: 10 }}>
                {item.num} · {item.heading}
              </span>
              <span style={{ fontSize: 20, fontWeight: 700, color: tokens.ink, lineHeight: 1.32 }}>
                {clip(item.text, 76)}
              </span>
              <span style={{ fontFamily: monoFont, fontSize: 12, color: tokens.subtle, marginTop: 10 }}>
                {item.tag}
              </span>
            </div>
          ))}
        </div>

        {/* 6. FOOTER */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 22, borderTop: `2px solid ${accent.hex}` }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontFamily: monoFont, fontSize: 18, fontWeight: 700, color: tokens.ink }}>
              preyt.integralgroups.in/report/{card.handle}
            </span>
            <span style={{ fontSize: 13, color: tokens.subtle }}>
              Swipe to Page 02 for Competitors &amp; Video Playbook · Zero fabricated CTR
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", padding: "13px 24px", borderRadius: 999, backgroundColor: tokens.ctaBg, color: tokens.ctaInk, fontFamily: monoFont, fontSize: 14, fontWeight: 700, letterSpacing: 0.8 }}>
            GET YOUR FREE CARD →
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 1350,
      fonts,
      headers: { "Cache-Control": "public, max-age=1800, s-maxage=1800" },
    }
  )
}
