import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"
import { formatCompact } from "@/lib/creator-intelligence/scoring"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function gradeColor(score: number): string {
  if (score >= 82) return "#10B981" // emerald
  if (score >= 65) return "#38BDF8" // cyan
  if (score >= 50) return "#F59E0B" // amber
  return "#EF4444" // red
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = (searchParams.get("id") || "").trim()
  const report = id ? getPublicCreatorReport(id, true) : null

  if (!report) {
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
            preyt.integralgroups.in/creator-intelligence
          </div>
        </div>
      ),
      { width: 1200, height: 1350 }
    )
  }

  const scoreColor = gradeColor(report.scorecard.overallScore)
  const dims = report.scorecard.dimensions.slice(0, 8)
  const leftDims = dims.slice(0, 4)
  const rightDims = dims.slice(4, 8)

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
            <span>GRADE {report.scorecard.grade}</span>
            <span style={{ color: "#475569" }}>•</span>
            <span>{report.identity.primaryNiche.toUpperCase()}</span>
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
            {report.identity.avatarUrl ? (
              <img
                src={report.identity.avatarUrl}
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
                {report.identity.title.charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 42, fontWeight: 900, letterSpacing: -1, lineHeight: 1.08 }}>
                {report.identity.title.slice(0, 26)}
              </span>
              <span style={{ fontSize: 22, color: "#94A3B8", marginTop: 6 }}>
                {report.identity.handle} · {formatCompact(report.identity.subscriberCount)} subs · {formatCompact(report.identity.medianViews)} median views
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
                  {report.archetype.name.toUpperCase()}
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
              {report.scorecard.overallScore}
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
            {report.channelDna.dominantThemes.slice(0, 4).map((theme, i) => (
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
                {report.shareCard.headlineStrength}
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
                {report.shareCard.headlineWeakness}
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
              {report.shareCard.surpriseInsight}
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
                {report.shareCard.competitorPosition}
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
                {report.shareCard.topOpportunity}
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
            preyt.integralgroups.in/creator-intelligence →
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
