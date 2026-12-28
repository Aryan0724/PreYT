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

function gradeColor(score: number): string {
  if (score >= 82) return "#10B981"
  if (score >= 65) return "#38BDF8"
  if (score >= 50) return "#F59E0B"
  return "#EF4444"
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
  overallScore: number
  grade: string
  archetypeName: string
  dimensions: Array<{ key: string; label: string; score: number }>
  themes: string[]
  headlineStrength: string
  headlineWeakness: string
  surpriseInsight: string
  competitorPosition: string
  topOpportunity: string
}

async function buildLiveFallbackCardData(rawId: string): Promise<CardRenderData | null> {
  const handle = extractHandleCandidate(rawId)
  if (!handle || handle.length < 2) return null

  try {
    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "snippet,statistics,contentDetails",
        forHandle: handle,
      },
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
          maxResults: "16",
          fields: "items(contentDetails/videoId,snippet(title,publishedAt))",
        },
        costUnits: 1,
        ttlSeconds: 3600,
      }).catch(() => null)
      const ids: string[] = (plRes?.data?.items || [])
        .map((x: any) => String(x?.contentDetails?.videoId || ""))
        .filter(Boolean)
      if (ids.length > 0) {
        const vidRes = await fetchProtectedYouTubeApi({
          endpoint: "videos",
          params: {
            part: "snippet,statistics,contentDetails",
            id: ids.slice(0, 16).join(","),
            fields: "items(id,snippet(title,description,publishedAt,thumbnails),statistics(viewCount,likeCount,commentCount),contentDetails(duration))",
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
    const bestVid = [...enriched].sort((a, b) => b.performanceMultiple - a.performanceMultiple)[0]
    const topTopics = Array.from(
      enriched.reduce((m, v) => {
        for (const t of new Set(v.topicTokens)) m.set(t, (m.get(t) || 0) + 1)
        return m
      }, new Map<string, number>()).entries()
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([t]) => t)

    return {
      title: String(sn.title || handle),
      handle: `@${String(sn.customUrl || handle).replace(/^@/, "")}`,
      avatarUrl: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || "",
      primaryNiche,
      subscriberCount: subs,
      medianViews: medViews,
      overallScore: scorecard.overallScore,
      grade: scorecard.grade,
      archetypeName: arch.name,
      dimensions: scorecard.dimensions.map((d) => ({ key: d.key, label: d.label, score: d.score })),
      themes: topTopics.length ? topTopics : [primaryNiche],
      headlineStrength: `${sortedDims[0].label} (${sortedDims[0].score}/100)`,
      headlineWeakness: `${sortedDims[sortedDims.length - 1].label} (${sortedDims[sortedDims.length - 1].score}/100)`,
      surpriseInsight: bestVid
        ? `Top breakout hit ${bestVid.performanceMultiple}× channel median using ${bestVid.titleStructure} framing.`
        : `${scorecard.metrics.mobileSafePct}% of recent titles fit inside the 52-char mobile feed window.`,
      competitorPosition: `Open live report for full normalized peer comparison`,
      topOpportunity: `Sharpen ${sortedDims[sortedDims.length - 1].label.toLowerCase()} across next 4 uploads`,
    }
  } catch (err) {
    console.warn("[creator-intelligence/card] Live fallback failed:", (err as Error)?.message)
    return null
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = (searchParams.get("id") || "").trim()
  const report = id ? getPublicCreatorReport(id, true) : null

  const card: CardRenderData | null = report
    ? {
        title: report.identity.title,
        handle: report.identity.handle,
        avatarUrl: report.identity.avatarUrl,
        primaryNiche: report.identity.primaryNiche,
        subscriberCount: report.identity.subscriberCount,
        medianViews: report.identity.medianViews,
        overallScore: report.scorecard.overallScore,
        grade: report.scorecard.grade,
        archetypeName: report.archetype.name,
        dimensions: report.scorecard.dimensions.map((d) => ({
          key: d.key,
          label: d.label,
          score: d.score,
        })),
        themes: report.channelDna.dominantThemes.slice(0, 4),
        headlineStrength: report.shareCard.headlineStrength,
        headlineWeakness: report.shareCard.headlineWeakness,
        surpriseInsight: report.shareCard.surpriseInsight,
        competitorPosition: report.shareCard.competitorPosition,
        topOpportunity: report.shareCard.topOpportunity,
      }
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
            backgroundColor: "#090B10",
            color: "#FFFFFF",
            fontFamily: "sans-serif",
            padding: 64,
          }}
        >
          <div style={{ fontSize: 24, letterSpacing: 4, color: "#EF4444", fontWeight: 800 }}>
            PREYT CREATOR INTELLIGENCE
          </div>
          <div style={{ fontSize: 56, fontWeight: 900, marginTop: 24, textAlign: "center" }}>
            Analyze Any YouTube Channel
          </div>
          <div style={{ fontSize: 26, color: "#94A3B8", marginTop: 18 }}>
            preyt.integralgroups.in/report/@handle
          </div>
        </div>
      ),
      { width: 1200, height: 1350 }
    )
  }

  const scoreColor = gradeColor(card.overallScore)
  const leftDims = card.dimensions.slice(0, 4)
  const rightDims = card.dimensions.slice(4, 8)

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 1350,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#090B10",
          backgroundImage:
            "radial-gradient(circle at 12% 10%, rgba(239,68,68,0.14), transparent 38%), radial-gradient(circle at 88% 18%, rgba(56,189,248,0.10), transparent 40%), linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 48px 48px, 48px 48px",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
          padding: 56,
        }}
      >
        {/* TOP BRAND BAR */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: "#EF4444",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 22,
              }}
            >
              P
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: -0.5 }}>PreYT</span>
              <span style={{ fontSize: 12, color: "#94A3B8", letterSpacing: 2.4 }}>
                CREATOR INTELLIGENCE DOSSIER
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 999,
              border: "1px solid rgba(148,163,184,0.22)",
              backgroundColor: "rgba(15,23,42,0.8)",
              fontSize: 14,
              color: "#CBD5E1",
              letterSpacing: 1.5,
            }}
          >
            <span>GRADE {card.grade}</span>
            <span style={{ color: "#475569" }}>•</span>
            <span>{card.primaryNiche.toUpperCase()}</span>
          </div>
        </div>

        {/* HERO IDENTITY + SCORE */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 28,
            padding: "32px 36px",
            borderRadius: 28,
            border: "1px solid rgba(148,163,184,0.18)",
            backgroundColor: "rgba(15,20,30,0.88)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 26, maxWidth: 740 }}>
            {card.avatarUrl ? (
              <img
                src={card.avatarUrl}
                width={108}
                height={108}
                style={{
                  borderRadius: 999,
                  border: "3px solid rgba(255,255,255,0.2)",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: 108,
                  height: 108,
                  borderRadius: 999,
                  backgroundColor: "#1E293B",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 42,
                  fontWeight: 900,
                }}
              >
                {card.title.charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 42, fontWeight: 900, letterSpacing: -1, lineHeight: 1.08 }}>
                {card.title.slice(0, 26)}
              </span>
              <span style={{ fontSize: 22, color: "#94A3B8", marginTop: 6 }}>
                {card.handle} · {formatCompact(card.subscriberCount)} subs · {formatCompact(card.medianViews)} median views
              </span>
              <div style={{ display: "flex", marginTop: 14 }}>
                <span
                  style={{
                    padding: "7px 16px",
                    borderRadius: 999,
                    backgroundColor: "rgba(239,68,68,0.15)",
                    border: "1px solid rgba(239,68,68,0.45)",
                    color: "#FCA5A5",
                    fontSize: 16,
                    fontWeight: 800,
                    letterSpacing: 1,
                  }}
                >
                  {card.archetypeName.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: 196,
              height: 196,
              borderRadius: 999,
              border: `6px solid ${scoreColor}`,
              backgroundColor: "rgba(9,11,16,0.92)",
            }}
          >
            <span style={{ fontSize: 72, fontWeight: 900, color: scoreColor, lineHeight: 1 }}>
              {card.overallScore}
            </span>
            <span style={{ fontSize: 14, color: "#94A3B8", letterSpacing: 2, marginTop: 4 }}>
              OUT OF 100
            </span>
          </div>
        </div>

        {/* 8-DIMENSION SCORE BREAKDOWN */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 22,
            padding: "28px 34px",
            borderRadius: 24,
            border: "1px solid rgba(148,163,184,0.16)",
            backgroundColor: "rgba(15,20,30,0.78)",
          }}
        >
          <span style={{ fontSize: 13, color: "#64748B", letterSpacing: 2.5, fontWeight: 800, marginBottom: 18 }}>
            8-DIMENSION DIAGNOSTIC SCORECARD
          </span>
          <div style={{ display: "flex", gap: 40 }}>
            {[leftDims, rightDims].map((col, colIdx) => (
              <div key={colIdx} style={{ display: "flex", flexDirection: "column", flex: 1, gap: 16 }}>
                {col.map((d) => (
                  <div key={d.key} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }}>
                      <span style={{ color: "#E2E8F0", fontWeight: 700 }}>{d.label}</span>
                      <span style={{ color: gradeColor(d.score), fontWeight: 900 }}>{d.score}</span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: "rgba(148,163,184,0.14)",
                        display: "flex",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.max(4, d.score)}%`,
                          height: 10,
                          borderRadius: 999,
                          backgroundColor: gradeColor(d.score),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* CHANNEL DNA STRIP */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 22,
            padding: "20px 30px",
            borderRadius: 20,
            border: "1px solid rgba(56,189,248,0.25)",
            backgroundColor: "rgba(14,25,38,0.8)",
            gap: 24,
          }}
        >
          <span style={{ fontSize: 13, color: "#38BDF8", letterSpacing: 2.2, fontWeight: 800 }}>
            CHANNEL DNA
          </span>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {card.themes.map((theme, i) => (
              <span
                key={i}
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  backgroundColor: "rgba(56,189,248,0.12)",
                  border: "1px solid rgba(56,189,248,0.3)",
                  color: "#E0F2FE",
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                {theme.slice(0, 22)}
              </span>
            ))}
          </div>
        </div>

        {/* INSIGHT GRID */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 22 }}>
          <div style={{ display: "flex", gap: 16 }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "22px 26px",
                borderRadius: 20,
                border: "1px solid rgba(16,185,129,0.28)",
                backgroundColor: "rgba(6,78,59,0.18)",
              }}
            >
              <span style={{ fontSize: 12, color: "#34D399", letterSpacing: 2, fontWeight: 800 }}>
                BIGGEST STRENGTH
              </span>
              <span style={{ fontSize: 21, color: "#F8FAFC", fontWeight: 700, marginTop: 8, lineHeight: 1.3 }}>
                {card.headlineStrength}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "22px 26px",
                borderRadius: 20,
                border: "1px solid rgba(245,158,11,0.28)",
                backgroundColor: "rgba(120,53,15,0.18)",
              }}
            >
              <span style={{ fontSize: 12, color: "#FBBF24", letterSpacing: 2, fontWeight: 800 }}>
                BIGGEST WEAKNESS
              </span>
              <span style={{ fontSize: 21, color: "#F8FAFC", fontWeight: 700, marginTop: 8, lineHeight: 1.3 }}>
                {card.headlineWeakness}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "22px 28px",
              borderRadius: 20,
              border: "1px solid rgba(148,163,184,0.18)",
              backgroundColor: "rgba(15,20,30,0.85)",
            }}
          >
            <span style={{ fontSize: 12, color: "#F87171", letterSpacing: 2, fontWeight: 800 }}>
              SURPRISING INSIGHT
            </span>
            <span style={{ fontSize: 22, color: "#FFFFFF", fontWeight: 700, marginTop: 8, lineHeight: 1.32 }}>
              {card.surpriseInsight}
            </span>
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "20px 26px",
                borderRadius: 20,
                border: "1px solid rgba(148,163,184,0.18)",
                backgroundColor: "rgba(15,20,30,0.75)",
              }}
            >
              <span style={{ fontSize: 12, color: "#94A3B8", letterSpacing: 2, fontWeight: 800 }}>
                COMPETITOR POSITION
              </span>
              <span style={{ fontSize: 19, color: "#E2E8F0", fontWeight: 700, marginTop: 8, lineHeight: 1.3 }}>
                {card.competitorPosition}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "20px 26px",
                borderRadius: 20,
                border: "1px solid rgba(239,68,68,0.3)",
                backgroundColor: "rgba(127,29,29,0.18)",
              }}
            >
              <span style={{ fontSize: 12, color: "#FCA5A5", letterSpacing: 2, fontWeight: 800 }}>
                #1 GROWTH OPPORTUNITY
              </span>
              <span style={{ fontSize: 19, color: "#FFFFFF", fontWeight: 700, marginTop: 8, lineHeight: 1.3 }}>
                {card.topOpportunity}
              </span>
            </div>
          </div>
        </div>

        {/* FOOTER CTA */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 26,
            paddingTop: 22,
            borderTop: "1px solid rgba(148,163,184,0.16)",
          }}
        >
          <span style={{ fontSize: 17, color: "#94A3B8" }}>
            Public YouTube signals · Transparent formulas · Zero fabricated CTR
          </span>
          <span style={{ fontSize: 19, color: "#FFFFFF", fontWeight: 800 }}>
            preyt.integralgroups.in/report/{card.handle} →
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 1350,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    }
  )
}
