import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { parseJsonBody } from "@/lib/server/validation"
import { getEmailTemplate, sendEmail } from "@/lib/mailer"
import {
  addFeedbackEntryAsync,
  updateFeedbackEntryAsync,
  type DashboardFeedbackEntry,
  type FeedbackPlacement,
  type FeedbackSentiment,
} from "@/lib/server/feedback-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "aryantiwari@integralgroups.in"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ALLOWED_PLACEMENTS = new Set<FeedbackPlacement>([
  "topbar_quick",
  "overview_pulse",
  "analysis_verdict",
  "discover_hub",
  "channel_calibration",
])

const ALLOWED_SENTIMENTS = new Set<FeedbackSentiment>([
  "helpful",
  "mixed",
  "needs_work",
  "idea",
])

const SENTIMENT_LABELS: Record<FeedbackSentiment, string> = {
  helpful: "Spot on & Helpful",
  mixed: "Okay, Needs Clarity",
  needs_work: "Something Felt Off",
  idea: "Feature Idea / Request",
}

const PLACEMENT_LABELS: Record<FeedbackPlacement, string> = {
  topbar_quick: "Dashboard Header Quick Button",
  overview_pulse: "Workspace Overview Pulse",
  analysis_verdict: "Analysis Score & Verdict",
  discover_hub: "Opportunity Discovery Hub",
  channel_calibration: "My Channel Benchmarks",
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

const feedbackSchema = z.object({
  placement: z.string().trim().optional(),
  sentiment: z.string().trim().optional(),
  reasons: z.array(z.string()).optional(),
  message: z.string().max(2500).optional(),
  contact_opt_in: z.boolean().optional(),
  contact_email: z.string().trim().max(160).optional(),
  channel_handle: z.string().trim().max(80).optional(),
  author_name: z.string().trim().max(80).optional(),
  user_id: z.string().trim().max(80).optional(),
  page_path: z.string().trim().max(140).optional(),
  context_label: z.string().trim().max(180).optional(),
})

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, feedbackSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data

    const placement: FeedbackPlacement = ALLOWED_PLACEMENTS.has(body.placement as FeedbackPlacement)
      ? (body.placement as FeedbackPlacement)
      : "topbar_quick"

    const sentiment: FeedbackSentiment = ALLOWED_SENTIMENTS.has(body.sentiment as FeedbackSentiment)
      ? (body.sentiment as FeedbackSentiment)
      : "helpful"

    const reasons: string[] = Array.isArray(body.reasons)
      ? body.reasons
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 80))
          .slice(0, 8)
      : []

    const message = typeof body.message === "string" ? body.message.trim().slice(0, 2500) : ""
    const contactOptIn = Boolean(body.contact_opt_in)
    const rawEmail = typeof body.contact_email === "string" ? body.contact_email.trim().toLowerCase().slice(0, 160) : ""
    const contactEmail = rawEmail && EMAIL_RE.test(rawEmail) ? rawEmail : ""
    const channelHandle = typeof body.channel_handle === "string" ? body.channel_handle.trim().slice(0, 80) : ""
    const authorName = typeof body.author_name === "string" ? body.author_name.trim().slice(0, 80) : "Creator"
    const userId = typeof body.user_id === "string" ? body.user_id.trim().slice(0, 80) : undefined
    const pagePath = typeof body.page_path === "string" ? body.page_path.trim().slice(0, 140) : "/dashboard"
    const contextLabel = typeof body.context_label === "string" ? body.context_label.trim().slice(0, 180) : undefined

    if (rawEmail && !contactEmail) {
      return NextResponse.json(
        { error: "Please enter a valid contact email or leave it blank." },
        { status: 400 }
      )
    }

    if (!body.sentiment && reasons.length === 0 && !message) {
      return NextResponse.json(
        { error: "Pick an option, reason tag, or share a short note to send feedback." },
        { status: 400 }
      )
    }

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1"
    const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

    const nowIso = new Date().toISOString()
    const entry: DashboardFeedbackEntry = {
      id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      placement,
      sentiment,
      reasons,
      message,
      contact_opt_in: contactOptIn,
      ...(contactEmail ? { contact_email: contactEmail } : {}),
      ...(channelHandle ? { channel_handle: channelHandle } : {}),
      author_name: authorName,
      ...(userId ? { user_id: userId } : {}),
      page_path: pagePath,
      ...(contextLabel ? { context_label: contextLabel } : {}),
      ip_address: clientIp,
      ...(country ? { country } : {}),
      status: "new",
      email_delivered: false,
      created_at: nowIso,
      updated_at: nowIso,
    }

    const saveRes = await addFeedbackEntryAsync(entry)

    // Send instant alert via SMTP / Resend to founder inbox
    const sentimentLabel = SENTIMENT_LABELS[sentiment]
    const placementLabel = PLACEMENT_LABELS[placement]
    const adminHtml = getEmailTemplate(`
      <div class="badge">CREATOR DASHBOARD FEEDBACK</div>
      <div class="h1">${escapeHtml(sentimentLabel)} — ${escapeHtml(placementLabel)}</div>
      <div class="meta-card">
        <div class="meta-row">
          <span class="meta-label">Creator</span>
          <span class="meta-value">${escapeHtml(authorName)}${channelHandle ? ` (${escapeHtml(channelHandle)})` : ""}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Placement</span>
          <span class="meta-value">${escapeHtml(placementLabel)} (${escapeHtml(pagePath)})</span>
        </div>
        ${
          contextLabel
            ? `<div class="meta-row"><span class="meta-label">Screen Context</span><span class="meta-value">${escapeHtml(contextLabel)}</span></div>`
            : ""
        }
        ${
          reasons.length > 0
            ? `<div class="meta-row"><span class="meta-label">Reasons Chosen</span><span class="meta-value">${escapeHtml(reasons.join(" · "))}</span></div>`
            : ""
        }
        <div class="meta-row">
          <span class="meta-label">Contact Permission</span>
          <span class="meta-value">${
            contactOptIn
              ? `Yes — ${escapeHtml(contactEmail || channelHandle || "Follow-up requested")}`
              : contactEmail || channelHandle
                ? `Optional info provided (${escapeHtml(contactEmail || channelHandle)})`
                : "Anonymous / No follow-up requested"
          }</span>
        </div>
      </div>
      ${
        message
          ? `<p class="paragraph"><strong style="color:#fff">Creator Note:</strong><br />${escapeHtml(message).replace(/\n/g, "<br />")}</p>`
          : `<p class="paragraph">No extra text note written — quick one-tap viewpoint submitted.</p>`
      }
      <a href="https://preyt.integralgroups.in/dashboard/admin" class="btn">Open Admin Dashboard →</a>
    `)

    const emailRes = await sendEmail({
      to: ADMIN_EMAIL,
      replyTo: contactEmail || undefined,
      subject: `[PreYT Feedback] ${sentimentLabel} · ${placementLabel}${reasons[0] ? ` (${reasons[0]})` : ""}`,
      html: adminHtml,
    })

    await updateFeedbackEntryAsync(entry.id, {
      email_delivered: Boolean(emailRes?.success),
      email_provider: (emailRes as any)?.provider || "none",
    })

    return NextResponse.json({
      success: true,
      storage_backend: saveRes.backend,
      feedback: {
        ...entry,
        email_delivered: Boolean(emailRes?.success),
        email_provider: (emailRes as any)?.provider || "none",
      },
    })
  } catch (err: any) {
    console.error("[/api/feedback POST Error]", err)
    return NextResponse.json(
      { error: "Failed to save feedback. Please try again." },
      { status: 500 }
    )
  }
}
