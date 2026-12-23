import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { sendEmail, getEmailTemplate } from "@/lib/mailer"
import { parseJsonBody } from "@/lib/server/validation"
import { addNewsletterSubscriber } from "@/lib/server/newsletter-store"

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "aryantiwari@integralgroups.in"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SITE = "https://preyt.integralgroups.in"

/**
 * Lead capture for the free tools and the blog.
 *
 * Four kinds, because the reader arrived with four different problems:
 *   thumbnail  — they ran the analyzer and want the report
 *   title      — they ran the title analyzer and want the report
 *   checklist  — they read a post and want the pre-upload checklist
 *   newsletter — they joined the list from a blog page
 *
 * The tool report is the product here; the admin copy is a side effect that
 * must never block delivery of the user's email.
 */
type Kind = "thumbnail" | "title" | "checklist" | "newsletter"

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null
}

function str(v: unknown, max = 300): string {
  return typeof v === "string" ? v.slice(0, max) : ""
}

function bool(v: unknown): boolean {
  return v === true
}

function metaRows(rows: Array<{ label: string; value: string }>): string {
  return `
    <div class="meta-card">
      ${rows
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
        <span class="meta-label">Generated</span>
        <span class="meta-value">${new Date().toUTCString()}</span>
      </div>
    </div>
  `
}

function bulletList(items: string[], heading: string): string {
  if (items.length === 0) return ""
  return `
    <p class="paragraph"><strong style="color:#fff">${heading}</strong></p>
    <div class="meta-card">
      ${items
        .map(
          (item) =>
            `<p class="paragraph" style="margin-bottom:12px;">&bull; ${escapeHtml(item)}</p>`
        )
        .join("")}
    </div>
  `
}

/* ------------------------------------------------------------------ */
/* Thumbnail report                                                    */
/* ------------------------------------------------------------------ */

function buildThumbnailReport(results: Record<string, unknown>, imageTitle: string, imageUrl: string) {
  const rows: Array<{ label: string; value: string }> = []
  let headline = "Your PreYT thumbnail analysis"
  let imageHtml = ""

  const score = num(results.overallScore)
  if (score !== null) {
    const glance = str(results.glanceability)
    headline = `Your thumbnail scored ${Math.round(score)}/100${glance ? ` — ${glance}` : ""}`
    rows.push({ label: "Diagnostic Score", value: `${Math.round(score)} / 100` })
  }
  const luminance = num(results.luminance)
  if (luminance !== null) rows.push({ label: "Avg Luminance", value: `${luminance} / 100` })

  const contrast = num(results.contrastRatio)
  if (contrast !== null) {
    rows.push({ label: "Focal Contrast", value: `${contrast}:1 (target &ge; 4.5)` })
  }

  const danger = str(results.dangerZoneRisk)
  if (danger) rows.push({ label: "Timestamp Zone", value: `${escapeHtml(danger)} risk` })

  const recs = Array.isArray(results.recommendations)
    ? results.recommendations.filter((r): r is string => typeof r === "string").slice(0, 6)
    : []

  if (imageUrl) {
    imageHtml = `
      <p class="paragraph"><strong style="color:#fff">The thumbnail you analyzed:</strong></p>
      <img src="${escapeHtml(imageUrl)}" alt="Analyzed thumbnail" style="width:100%; border-radius:12px; border:1px solid #18181b; margin-bottom:24px;" />
    `
  }

  const html = getEmailTemplate(`
    <div class="badge">YOUR THUMBNAIL ANALYSIS</div>
    <div class="h1">${escapeHtml(headline)}</div>
    <p class="paragraph">
      Here is the analysis you requested from
      <a href="${SITE}/youtube-thumbnail-analyzer" style="color:#3b82f6;">the PreYT Thumbnail Analyzer</a>${
        imageTitle ? ` for <strong style="color:#fff">&ldquo;${escapeHtml(imageTitle)}&rdquo;</strong>` : ""
      }. Keep this email as your before/after baseline: fix the items below, re-run the tool, and compare scores.
    </p>
    ${imageHtml}
    ${metaRows(rows)}
    ${bulletList(recs, "Your fix list:")}
    <p class="paragraph">
      One honest note: no score predicts YouTube performance by itself &mdash; packaging is one of several levers. Use this as a pre-upload checklist, not a verdict.
    </p>
    <a href="${SITE}/youtube-thumbnail-analyzer" class="btn">Re-run the Analyzer &rarr;</a>
  `)

  return { headline, html }
}

/* ------------------------------------------------------------------ */
/* Title report                                                        */
/* ------------------------------------------------------------------ */

function buildTitleReport(results: Record<string, unknown>) {
  const rows: Array<{ label: string; value: string }> = []
  let headline = "Your PreYT title analysis"

  const draft = str(results.title, 200)
  const score = num(results.score)
  const grade = str(results.grade, 40)
  const length = num(results.length)
  const words = num(results.wordCount)
  const truncated = bool(results.truncated)
  const mobileVisible = str(results.mobileVisible, 120)
  const powerWords = Array.isArray(results.powerWords)
    ? results.powerWords.filter((w): w is string => typeof w === "string").slice(0, 8)
    : []
  const suggestions = Array.isArray(results.suggestions)
    ? results.suggestions.filter((s): s is string => typeof s === "string").slice(0, 4)
    : []

  if (score !== null) {
    headline = `Your title scored ${Math.round(score)}/100${grade ? ` — ${grade}` : ""}`
    rows.push({ label: "Click Potential", value: `${Math.round(score)} / 100` })
  }
  if (grade) rows.push({ label: "Grade", value: escapeHtml(grade) })
  if (length !== null) {
    rows.push({
      label: "Length",
      value: `${length} chars${words !== null ? ` · ${words} words` : ""} (mobile shows ~54)`,
    })
  }
  rows.push({
    label: "Mobile Cutoff",
    value: truncated ? "Truncated before your promise lands" : "Fully visible",
  })
  if (mobileVisible) {
    rows.push({ label: "What mobile shows", value: escapeHtml(mobileVisible) })
  }
  rows.push({
    label: "Power Words",
    value: powerWords.length > 0 ? escapeHtml(powerWords.join(", ")) : "None detected",
  })
  rows.push({ label: "Specific Numbers", value: bool(results.hasNumbers) ? "Present" : "Missing" })
  rows.push({ label: "Clarifier Tag", value: bool(results.hasParentheses) ? "Present" : "Missing" })
  rows.push({ label: "Question Form", value: bool(results.hasQuestion) ? "Yes" : "No" })

  const html = getEmailTemplate(`
    <div class="badge">YOUR TITLE ANALYSIS</div>
    <div class="h1">${escapeHtml(headline)}</div>
    <p class="paragraph">
      Here is the breakdown you requested from
      <a href="${SITE}/youtube-title-analyzer" style="color:#3b82f6;">the PreYT Title Analyzer</a>${
        draft ? ` for <strong style="color:#fff">&ldquo;${escapeHtml(draft)}&rdquo;</strong>` : ""
      }.
    </p>
    ${metaRows(rows)}
    ${bulletList(suggestions, "Alternative angles to test:")}
    <p class="paragraph">
      The honest caveat: these heuristics flag structural risk (truncation, vagueness, no stakes). They cannot tell you whether the video delivers. A clean title on a weak video still loses.
    </p>
    <a href="${SITE}/youtube-title-analyzer" class="btn">Re-run the Title Analyzer &rarr;</a>
  `)

  return { headline, html }
}

/* ------------------------------------------------------------------ */
/* Blog checklist                                                      */
/* ------------------------------------------------------------------ */

const CHECKLIST = [
  "Write the title before you film, not after. The promise decides the video.",
  "Keep the promise inside the first 54 characters, where mobile cuts the title.",
  "Put one concrete number in the title if the video actually delivers a countable thing.",
  "Make sure the thumbnail still reads at phone size, roughly 320px wide.",
  "Check focal contrast against the thumbnail's own background, not against white.",
  "Keep text off the bottom-right corner: the duration badge sits there.",
  "Use one idea per thumbnail. Two subjects means neither gets attention.",
  "Test the thumbnail in dark mode, where dark edges merge into the feed.",
  "Make the title and thumbnail say different things that complete each other.",
  "Say the promise out loud in the first 15 seconds of the video.",
  "Compare against your own channel baseline, not against a bigger channel's outliers.",
  "Judge a packaging change over 5-10 uploads. One video is noise.",
]

function buildChecklistReport(source: string) {
  const rows = [
    { label: "Checklist", value: "12-point pre-upload packaging review" },
    { label: "From", value: escapeHtml(source) },
  ]

  const html = getEmailTemplate(`
    <div class="badge">YOUR PRE-UPLOAD CHECKLIST</div>
    <div class="h1">The 12-point packaging check</div>
    <p class="paragraph">
      You asked for the checklist from
      <a href="${SITE}/blog" style="color:#3b82f6;">the PreYT resource hub</a>. Run it before you upload, and again after a video underperforms &mdash; the answer is usually on this list.
    </p>
    ${metaRows(rows)}
    ${bulletList(CHECKLIST, "Before you hit publish:")}
    <p class="paragraph">
      Each point maps to a free tool. If a thumbnail fails the size or contrast checks, run it through the analyzer. If a title gets cut off, run it through the title analyzer. Both include 3 free checks without an account.
    </p>
    <a href="${SITE}/youtube-thumbnail-analyzer" class="btn">Check my thumbnail &rarr;</a>
    <p class="paragraph" style="margin-top:20px;">
      <a href="${SITE}/youtube-title-analyzer" style="color:#3b82f6;">Check my title &rarr;</a>
    </p>
  `)

  return { headline: "Your 12-point packaging checklist", html }
}

/* ------------------------------------------------------------------ */
/* Newsletter welcome                                                  */
/* ------------------------------------------------------------------ */

function buildNewsletterWelcome(source: string) {
  const rows = [
    { label: "List", value: "PreYT packaging guides" },
    { label: "Signed up from", value: escapeHtml(source) },
  ]

  const html = getEmailTemplate(`
    <div class="badge">YOU'RE ON THE LIST</div>
    <div class="h1">The checklist, as promised</div>
    <p class="paragraph">
      Thanks for joining from
      <a href="${SITE}/blog" style="color:#3b82f6;">the PreYT resource hub</a>. Here is the 12-point pre-upload checklist now. After this, you will only hear from us when a new packaging guide ships &mdash; no daily drip, no upsell sequence.
    </p>
    ${metaRows(rows)}
    ${bulletList(CHECKLIST, "Before you hit publish:")}
    <p class="paragraph">
      Each point maps to a free tool. The thumbnail analyzer checks contrast, luminance and the duration-badge safe zone at real feed size. The title analyzer shows exactly where a phone cuts your title. Both run in the browser with 3 free checks without an account.
    </p>
    <a href="${SITE}/youtube-thumbnail-analyzer" class="btn">Check my thumbnail &rarr;</a>
    <p class="paragraph" style="margin-top:20px;">
      <a href="${SITE}/youtube-title-analyzer" style="color:#3b82f6;">Check my title &rarr;</a>
    </p>
    <p class="paragraph" style="margin-top:20px; color:#a1a1aa; font-size:13px;">
      Want off the list? Reply to this email with &ldquo;unsubscribe&rdquo; and you are removed. No form, no retention sequence.
    </p>
  `)

  return { headline: "Your checklist and a place on the list", html }
}

/* ------------------------------------------------------------------ */

const captureEmailSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  source: z.string().trim().max(120).optional(),
  imageTitle: z.string().trim().max(200).optional(),
  imageUrl: z.string().trim().optional(),
  kind: z.enum(["thumbnail", "title", "checklist", "newsletter"]).optional(),
  results: z.record(z.string(), z.unknown()).optional(),
})

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, captureEmailSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const email = body.email.trim().toLowerCase()
    const source = (body.source || "unknown").slice(0, 120)
    const imageTitle = str(body.imageTitle, 200)
    const imageUrl =
      typeof body.imageUrl === "string" && /^https:\/\//.test(body.imageUrl) ? body.imageUrl : ""
    const results: Record<string, unknown> = body.results || {}

    const kind: Kind = body.kind || "thumbnail"

    const report =
      kind === "title"
        ? buildTitleReport(results)
        : kind === "checklist"
          ? buildChecklistReport(source)
          : kind === "newsletter"
            ? buildNewsletterWelcome(source)
            : buildThumbnailReport(results, imageTitle, imageUrl)

    const subject =
      kind === "checklist"
        ? "Your 12-point YouTube packaging checklist — PreYT"
        : kind === "newsletter"
          ? "Your checklist + PreYT packaging guides"
          : `${report.headline} — PreYT`

    // The user's report is the product of this endpoint.
    const userResult = await sendEmail({ to: email, subject, html: report.html })

    if (!userResult.success) {
      console.error("[/api/capture-email] Report delivery failed:", userResult)
      return NextResponse.json(
        { error: "Email delivery failed. Please try again in a minute." },
        { status: 502 }
      )
    }

    // A newsletter signup is a list membership, not a one-off lead. Store it so
    // the list is exportable, and keep the admin email as the durable record.
    const listResult =
      kind === "newsletter"
        ? addNewsletterSubscriber(email, source)
        : { added: false, total: 0 }

    // Admin lead copy, non-blocking.
    const adminHtml = getEmailTemplate(`
      <div class="badge">${kind === "newsletter" ? "NEW NEWSLETTER SUBSCRIBER" : "NEW EMAIL LEAD"}</div>
      <div class="h1">${escapeHtml(kind)} capture from ${escapeHtml(source)}</div>
      ${metaRows([
        { label: "Email", value: escapeHtml(email) },
        { label: "Kind", value: escapeHtml(kind) },
        { label: "Source", value: escapeHtml(source) },
        ...(kind === "newsletter"
          ? [
              { label: "List status", value: listResult.added ? "New subscriber" : "Already on the list" },
              { label: "List size", value: String(listResult.total) },
            ]
          : []),
        ...(imageTitle ? [{ label: "Thumbnail", value: escapeHtml(imageTitle) }] : []),
        ...(str(results.title, 120)
          ? [{ label: "Title draft", value: escapeHtml(str(results.title, 120)) }]
          : []),
      ])}
      <p class="paragraph">${
        kind === "newsletter"
          ? "They received the checklist and were added to the exportable list. Reply to this email to send the next guide to the whole list."
          : "The lead received their report. Reply to follow up or segment them for onboarding."
      }</p>
      <a href="mailto:${escapeHtml(email)}" class="btn">Reply to ${kind === "newsletter" ? "Subscriber" : "Lead"}</a>
    `)

    sendEmail({
      to: ADMIN_EMAIL,
      subject: `[PreYT ${kind === "newsletter" ? "Newsletter" : "Lead"}] ${kind} capture — ${email}`,
      html: adminHtml,
    }).catch((err) => console.error("[/api/capture-email] Admin lead copy failed:", err))

    return NextResponse.json({ success: true, delivered: true, kind, subscribed: listResult.added })
  } catch (err) {
    console.error("[/api/capture-email] Unexpected error:", err)
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    )
  }
}
