import { NextRequest, NextResponse } from "next/server"
import { sendEmail, getEmailTemplate } from "@/lib/mailer"

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "aryantiwari@integralgroups.in"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

interface IncomingResults {
  overallScore?: unknown
  glanceability?: unknown
  luminance?: unknown
  contrastRatio?: unknown
  dangerZoneRisk?: unknown
  recommendations?: unknown
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    const source = typeof body.source === "string" ? body.source.slice(0, 120) : "unknown"
    const imageTitle =
      typeof body.imageTitle === "string" ? body.imageTitle.slice(0, 200) : ""
    const imageUrl =
      typeof body.imageUrl === "string" && /^https:\/\//.test(body.imageUrl)
        ? body.imageUrl
        : ""
    const results: IncomingResults | null =
      body.results && typeof body.results === "object" ? body.results : null

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      )
    }

    // ---- Build the report email (mirrors the on-page analysis when provided) ----
    const metaRows: Array<{ label: string; value: string }> = []
    let recsHtml = ""
    let headline = "Your PreYT thumbnail analysis"
    let thumbHtml = ""

    if (results) {
      if (typeof results.overallScore === "number") {
        const score = Math.round(results.overallScore)
        const glance =
          typeof results.glanceability === "string"
            ? ` — ${escapeHtml(results.glanceability)}`
            : ""
        headline = `Your thumbnail scored ${score}/100${glance}`
        metaRows.push({
          label: "Diagnostic Score",
          value: `${score} / 100`,
        })
      }
      if (typeof results.luminance === "number") {
        metaRows.push({
          label: "Avg Luminance",
          value: `${results.luminance} / 100`,
        })
      }
      if (typeof results.contrastRatio === "number") {
        metaRows.push({
          label: "Focal Contrast",
          value: `${results.contrastRatio}:1 (target &ge; 4.5)`,
        })
      }
      if (typeof results.dangerZoneRisk === "string") {
        metaRows.push({
          label: "Timestamp Zone",
          value: `${escapeHtml(results.dangerZoneRisk)} risk`,
        })
      }
      if (Array.isArray(results.recommendations)) {
        const recs = results.recommendations
          .filter((r): r is string => typeof r === "string")
          .slice(0, 6)
        if (recs.length > 0) {
          recsHtml = `
            <p class="paragraph"><strong style="color:#fff">Your fix list:</strong></p>
            <div class="meta-card">
              ${recs
                .map(
                  (r) =>
                    `<p class="paragraph" style="margin-bottom:12px;">&bull; ${escapeHtml(r)}</p>`
                )
                .join("")}
            </div>
          `
        }
      }
    }

    if (imageUrl) {
      thumbHtml = `
        <p class="paragraph"><strong style="color:#fff">The thumbnail you analyzed:</strong></p>
        <img src="${escapeHtml(imageUrl)}" alt="Analyzed thumbnail" style="width:100%; border-radius:12px; border:1px solid #18181b; margin-bottom:24px;" />
      `
    }

    const reportHtml = getEmailTemplate(`
      <div class="badge">YOUR THUMBNAIL ANALYSIS</div>
      <div class="h1">${headline}</div>
      <p class="paragraph">
        Here is the analysis you requested from
        <a href="https://preyt.integralgroups.in/youtube-thumbnail-analyzer" style="color:#3b82f6;">the PreYT Thumbnail Analyzer</a>${
          imageTitle ? ` for <strong style="color:#fff">&ldquo;${escapeHtml(imageTitle)}&rdquo;</strong>` : ""
        }. Keep this email as your before/after baseline: fix the items below, re-run the tool, and compare scores.
      </p>
      ${thumbHtml}
      <div class="meta-card">
        ${metaRows
          .map(
            (row) => `
          <div class="meta-row">
            <span class="meta-label">${row.label}</span>
            <span class="meta-value">${row.value}</span>
          </div>
        `
          )
          .join("")}
        <div class="meta-row">
          <span class="meta-label">Analyzed</span>
          <span class="meta-value">${new Date().toUTCString()}</span>
        </div>
      </div>
      ${recsHtml}
      <p class="paragraph">
        One honest note: no score predicts YouTube performance by itself &mdash; packaging is one of several levers. Use this as a pre-upload checklist, not a verdict.
      </p>
      <a href="https://preyt.integralgroups.in/youtube-thumbnail-analyzer" class="btn">Re-run the Analyzer &rarr;</a>
    `)

    // ---- Lead notification to admin ----
    const adminHtml = getEmailTemplate(`
      <div class="badge">NEW EMAIL LEAD</div>
      <div class="h1">Capture from ${escapeHtml(source)}</div>
      <div class="meta-card">
        <div class="meta-row">
          <span class="meta-label">Email</span>
          <span class="meta-value">${escapeHtml(email)}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Source</span>
          <span class="meta-value">${escapeHtml(source)}</span>
        </div>
        ${
          imageTitle
            ? `
        <div class="meta-row">
          <span class="meta-label">Thumbnail</span>
          <span class="meta-value">${escapeHtml(imageTitle)}</span>
        </div>
        `
            : ""
        }
        <div class="meta-row">
          <span class="meta-label">Received</span>
          <span class="meta-value">${new Date().toUTCString()}</span>
        </div>
      </div>
      <p class="paragraph">The lead received their analysis report. Reply to follow up or segment them for onboarding.</p>
      <a href="mailto:${escapeHtml(email)}" class="btn">Reply to Lead</a>
    `)

    // Report to the user is the product of this endpoint; admin copy is secondary.
    const userResult = await sendEmail({
      to: email,
      subject: results
        ? `${headline} — PreYT`
        : "Your PreYT thumbnail analysis report",
      html: reportHtml,
    })

    if (!userResult.success) {
      console.error("[/api/capture-email] Report delivery failed:", userResult)
      return NextResponse.json(
        { error: "Email delivery failed. Please try again in a minute." },
        { status: 502 }
      )
    }

    // Fire the admin lead copy without blocking success on it.
    sendEmail({
      to: ADMIN_EMAIL,
      subject: `[PreYT Lead] New capture from ${source} — ${email}`,
      html: adminHtml,
    }).catch((err) =>
      console.error("[/api/capture-email] Admin lead copy failed:", err)
    )

    return NextResponse.json({ success: true, delivered: true })
  } catch (err) {
    console.error("[/api/capture-email] Unexpected error:", err)
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    )
  }
}
