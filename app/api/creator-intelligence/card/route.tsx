import fs from "fs"
import path from "path"
import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { detectChannelNiche } from "@/lib/channel-niche"
import {
  computeDimensionScorecard,
  computeMomentum,
  computeUploadCadence,
  deriveCreatorArchetype,
  enrichVideos,
  formatCompact,
  median,
  parseIsoDurationSeconds,
} from "@/lib/creator-intelligence/scoring"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type CardTheme = "obsidian" | "cream" | "blueprint"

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

  const softBg =
    theme === "cream"
      ? `${hex}14`
      : theme === "blueprint"
      ? `${hex}22`
      : `${hex}1E`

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
      surface: "rgba(255,255,255,0.55)",
      track: "rgba(15,17,21,0.10)",
      barNormal: "#1C1917",
      barWeak: "#C2B9A9",
      barBreak: "#059669",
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

interface CardRenderData {
  title: string
  handle: string
  avatarUrl: string
  primaryNiche: string
  subscriberCount: number
  medianViews: number
  peakMultiple: number
  uploadsPerMonth: number
  overallScore: number
  grade: string
  archetypeName: string
  verdictLine: string
  dimensions: Array<{ key: string; label: string; shortLabel: string; score: number }>
  themes: string[]
  videoMultiples: number[] // last 14 chronological uploads (views / median)
  superpowerLabel: string
  superpowerText: string
  blindSpotLabel: string
  blindSpotText: string
  nextUnlockLabel: string
  nextUnlockText: string
  issueCode: string
  generatedLabel: string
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
    const scorecard = computeDimensionScorecard({
      videos: enriched,
      subscriberCount: subs,
      uploadsPerMonth: cadence.uploadsPerMonth,
      consistencyCv: cadence.consistencyCv,
      longFormSharePct: longShare,
      shortsSharePct: 100 - longShare,
      momentum,
      competitors: [],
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

    return {
      title: String(sn.title || handle),
      handle: `@${String(sn.customUrl || handle).replace(/^@/, "")}`,
      avatarUrl: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || "",
      primaryNiche,
      subscriberCount: subs,
      medianViews: medViews,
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
      nextUnlockLabel: "PEAK LEVER",
      nextUnlockText: peakVid
        ? `Repeat "${peakVid.titleStructure}" framing — hit ${peakVid.performanceMultiple}× median views.`
        : `Tighten titles under 52 chars so mobile feeds never cut off the hook.`,
      issueCode: `NO. ${code}`,
      generatedLabel: dateLabel,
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
        }
      })()
    : id
    ? await buildLiveFallbackCardData(id)
    : null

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
            fontFamily: "SpaceGrotesk, sans-serif",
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
  const monoFont = fonts.some((f) => f.name === "JetBrainsMono") ? "JetBrainsMono, monospace" : "monospace"
  const displayFont = fonts.some((f) => f.name === "SpaceGrotesk") ? "SpaceGrotesk, sans-serif" : "sans-serif"

  // ── 270° Radial Score Gauge SVG Math ──
  const gSize = 216
  const gR = 88
  const gCirc = 2 * Math.PI * gR
  const arcLen = gCirc * 0.75
  const filledLen = Math.max(8, (Math.min(100, Math.max(0, card.overallScore)) / 100) * arcLen)

  // ── 8-Axis Radar SVG Math ──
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

  // ── Sparkline Bars (last 14 uploads vs median line) ──
  const maxMult = Math.max(2.2, ...card.videoMultiples)
  const medLineBottom = Math.min(92, (1 / maxMult) * 100)

  const clip = (str: string, max: number) =>
    str.length <= max ? str : str.slice(0, max - 1).replace(/\s+\S*$/, "") + "…"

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
        {/* ═══ 1. EDITORIAL MASTHEAD ═══ */}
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
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 13,
                letterSpacing: 2.6,
                color: tokens.muted,
                fontWeight: 700,
              }}
            >
              CREATOR DOSSIER · {card.issueCode}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: monoFont,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2,
              color: tokens.muted,
            }}
          >
            <span style={{ color: accent.hex }}>{card.primaryNiche.toUpperCase()}</span>
            <span>/</span>
            <span>{card.generatedLabel}</span>
          </div>
        </div>

        {/* ═══ 2. HERO IDENTITY + 270° SCORE GAUGE ═══ */}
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
            <div
              style={{
                display: "flex",
                padding: 5,
                borderRadius: 999,
                border: `3px solid ${accent.hex}`,
                backgroundColor: tokens.bg,
              }}
            >
              {card.avatarUrl ? (
                <img
                  src={card.avatarUrl}
                  width={124}
                  height={124}
                  style={{ borderRadius: 999, objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    width: 124,
                    height: 124,
                    borderRadius: 999,
                    backgroundColor: accent.softBg,
                    color: accent.hex,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 52,
                    fontWeight: 700,
                  }}
                >
                  {card.title.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <span
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    backgroundColor: accent.softBg,
                    border: `1px solid ${accent.hex}66`,
                    color: accent.hex,
                    fontFamily: monoFont,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: 1.8,
                  }}
                >
                  {card.archetypeName.toUpperCase()}
                </span>
              </div>
              <span
                style={{
                  fontSize: card.title.length > 18 ? 48 : 60,
                  fontWeight: 700,
                  letterSpacing: -2,
                  lineHeight: 1.0,
                }}
              >
                {clip(card.title, 24)}
              </span>
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 20,
                  color: tokens.muted,
                  marginTop: 10,
                }}
              >
                {card.handle}
              </span>
              <span
                style={{
                  fontSize: 19,
                  color: tokens.subtle,
                  marginTop: 10,
                  maxWidth: 580,
                  lineHeight: 1.32,
                }}
              >
                {clip(card.verdictLine, 84)}
              </span>
            </div>
          </div>

          {/* 270° Radial Score Arc */}
          <div
            style={{
              position: "relative",
              width: gSize,
              height: gSize,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width={gSize} height={gSize} viewBox={`0 0 ${gSize} ${gSize}`}>
              <circle
                cx={gSize / 2}
                cy={gSize / 2}
                r={gR}
                fill="none"
                stroke={tokens.track}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${arcLen} ${gCirc}`}
                transform={`rotate(135 ${gSize / 2} ${gSize / 2})`}
              />
              <circle
                cx={gSize / 2}
                cy={gSize / 2}
                r={gR}
                fill="none"
                stroke={accent.hex}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${filledLen} ${gCirc}`}
                transform={`rotate(135 ${gSize / 2} ${gSize / 2})`}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 8,
              }}
            >
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 66,
                  fontWeight: 700,
                  color: tokens.ink,
                  lineHeight: 0.95,
                  letterSpacing: -3,
                }}
              >
                {card.overallScore}
              </span>
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 13,
                  letterSpacing: 2.2,
                  color: accent.hex,
                  fontWeight: 700,
                  marginTop: 6,
                }}
              >
                TIER {card.grade}
              </span>
            </div>
          </div>
        </div>

        {/* ═══ 3. BIG 4 KPI TICKER STRIP ═══ */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 0",
            borderBottom: `1px solid ${tokens.line}`,
          }}
        >
          {[
            { label: "SUBSCRIBERS", val: formatCompact(card.subscriberCount) },
            { label: "MEDIAN VIEWS", val: formatCompact(card.medianViews) },
            { label: "PEAK BREAKOUT", val: `${card.peakMultiple.toFixed(1)}×` },
            { label: "UPLOAD CADENCE", val: `${card.uploadsPerMonth}/MO` },
          ].map((k, idx) => (
            <div
              key={k.label}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                paddingLeft: idx === 0 ? 0 : 28,
                borderLeft: idx === 0 ? "none" : `1px solid ${tokens.line}`,
              }}
            >
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 12,
                  letterSpacing: 2.2,
                  color: tokens.subtle,
                  fontWeight: 700,
                }}
              >
                {k.label}
              </span>
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 40,
                  fontWeight: 700,
                  color: idx === 2 ? accent.hex : tokens.ink,
                  marginTop: 4,
                  letterSpacing: -1.5,
                }}
              >
                {k.val}
              </span>
            </div>
          ))}
        </div>

        {/* ═══ 4. CENTERPIECE: 8-AXIS RADAR + VELOCITY SPARKLINE ═══ */}
        <div
          style={{
            display: "flex",
            gap: 36,
            padding: "30px 0",
            borderBottom: `1px solid ${tokens.line}`,
            alignItems: "center",
          }}
        >
          {/* Left: Real 8-Axis Channel DNA Radar */}
          <div
            style={{
              width: rW,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 12,
                letterSpacing: 2.4,
                color: tokens.subtle,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              8-AXIS CHANNEL DNA RADAR
            </span>
            <div
              style={{
                position: "relative",
                width: rW,
                height: rH,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={rW} height={rH} viewBox={`0 0 ${rW} ${rH}`}>
                {[0.25, 0.5, 0.75, 1].map((frac) => (
                  <polygon
                    key={frac}
                    points={polyStr(() => frac * rMax)}
                    fill="none"
                    stroke={tokens.line}
                    strokeWidth={frac === 1 ? "1.6" : "1"}
                  />
                ))}
                {axes.map((_, i) => {
                  const p = ptAt(i, rMax)
                  return (
                    <line
                      key={i}
                      x1={rCx}
                      y1={rCy}
                      x2={p.x}
                      y2={p.y}
                      stroke={tokens.line}
                      strokeWidth="1"
                    />
                  )
                })}
                <polygon
                  points={dataPoly}
                  fill={accent.hex}
                  fillOpacity="0.22"
                  stroke={accent.hex}
                  strokeWidth="2.8"
                />
                {axes.map((ax, i) => {
                  const p = ptAt(i, (Math.max(12, ax.score) / 100) * rMax)
                  return (
                    <circle
                      key={ax.key}
                      cx={p.x}
                      cy={p.y}
                      r="5"
                      fill={accent.hex}
                      stroke={tokens.bg}
                      strokeWidth="2"
                    />
                  )
                })}
              </svg>

              {labelPositions.map((lp) => (
                <div
                  key={lp.key}
                  style={{
                    position: "absolute",
                    left: Math.round(lp.left - 58),
                    top: Math.round(lp.top - 18),
                    width: 116,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: monoFont,
                      fontSize: 11,
                      letterSpacing: 1.2,
                      color: tokens.muted,
                      fontWeight: 700,
                      textAlign: "center",
                    }}
                  >
                    {lp.shortLabel.toUpperCase()}
                  </span>
                  <span
                    style={{
                      fontFamily: monoFont,
                      fontSize: 15,
                      fontWeight: 700,
                      color: lp.score >= 75 ? accent.hex : tokens.ink,
                    }}
                  >
                    {lp.score}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Velocity Sparkline + DNA Index Tags */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              height: 360,
              paddingLeft: 32,
              borderLeft: `1px solid ${tokens.line}`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontFamily: monoFont,
                    fontSize: 12,
                    letterSpacing: 2.4,
                    color: tokens.subtle,
                    fontWeight: 700,
                  }}
                >
                  RECENT VELOCITY VS MEDIAN
                </span>
                <span
                  style={{
                    fontFamily: monoFont,
                    fontSize: 11,
                    color: tokens.barBreak,
                    fontWeight: 700,
                  }}
                >
                  ● ≥2× BREAKOUT
                </span>
              </div>

              <div
                style={{
                  position: "relative",
                  height: 170,
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 10,
                  marginTop: 18,
                  paddingBottom: 6,
                  borderBottom: `1px solid ${tokens.lineStrong}`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: `${medLineBottom}%`,
                    borderTop: `1.5px dashed ${tokens.subtle}`,
                    display: "flex",
                  }}
                />
                {card.videoMultiples.map((m, idx) => {
                  const pct = Math.max(8, Math.min(100, (m / maxMult) * 100))
                  const barColor =
                    m >= 2.0 ? tokens.barBreak : m < 0.7 ? tokens.barWeak : tokens.barNormal
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: `${pct}%`,
                        borderRadius: "4px 4px 0 0",
                        backgroundColor: barColor,
                        display: "flex",
                      }}
                    />
                  )
                })}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: monoFont,
                  fontSize: 11,
                  color: tokens.subtle,
                  marginTop: 8,
                }}
              >
                <span>OLDER UPLOADS</span>
                <span>LATEST →</span>
              </div>
            </div>

            {/* Channel DNA Signature Stamps */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                paddingTop: 18,
                borderTop: `1px solid ${tokens.line}`,
                gap: 12,
              }}
            >
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 12,
                  letterSpacing: 2.4,
                  color: tokens.subtle,
                  fontWeight: 700,
                }}
              >
                DOMINANT TOPIC SIGNATURE
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {card.themes.map((t, i) => (
                  <span
                    key={i}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      backgroundColor: tokens.surface,
                      border: `1px solid ${tokens.lineStrong}`,
                      fontFamily: monoFont,
                      fontSize: 15,
                      fontWeight: 700,
                      color: tokens.ink,
                    }}
                  >
                    #{t.toUpperCase().replace(/\s+/g, "_").slice(0, 16)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ 5. SHARP 3-COLUMN EDITORIAL DIAGNOSIS ═══ */}
        <div
          style={{
            display: "flex",
            padding: "28px 0",
            gap: 28,
          }}
        >
          {[
            { num: "01", tag: card.superpowerLabel, heading: "SUPERPOWER", text: card.superpowerText, col: "#10B981" },
            { num: "02", tag: card.blindSpotLabel, heading: "BLIND SPOT", text: card.blindSpotText, col: "#F59E0B" },
            { num: "03", tag: card.nextUnlockLabel, heading: "NEXT UNLOCK", text: card.nextUnlockText, col: accent.hex },
          ].map((item, idx) => (
            <div
              key={item.num}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                paddingLeft: idx === 0 ? 0 : 28,
                borderLeft: idx === 0 ? "none" : `1px solid ${tokens.line}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <span
                  style={{
                    fontFamily: monoFont,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: 2,
                    color: item.col,
                  }}
                >
                  {item.num} · {item.heading}
                </span>
              </div>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: tokens.ink,
                  lineHeight: 1.32,
                }}
              >
                {clip(item.text, 76)}
              </span>
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 12,
                  color: tokens.subtle,
                  marginTop: 10,
                }}
              >
                {item.tag}
              </span>
            </div>
          ))}
        </div>

        {/* ═══ 6. SIGNATURE FOOTER ═══ */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 22,
            borderTop: `2px solid ${accent.hex}`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 18,
                fontWeight: 700,
                color: tokens.ink,
              }}
            >
              preyt.integralgroups.in/report/{card.handle}
            </span>
            <span style={{ fontSize: 13, color: tokens.subtle }}>
              Verified public YouTube signals · Transparent formulas · Zero fabricated CTR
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
            GET YOUR FREE CARD →
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 1350,
      fonts,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=1800",
      },
    }
  )
}
