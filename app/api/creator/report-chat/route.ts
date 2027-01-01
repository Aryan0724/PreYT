import { NextResponse } from "next/server"
import { z } from "zod"
import { callGeminiJson } from "@/lib/server/gemini-json"
import {
  checkRateLimit,
  getClientIpAddress,
  parseJsonBody,
} from "@/lib/server/validation"
import { resolveApiCaller } from "@/lib/server/api-v1-auth"
import {
  HARD_MOBILE_SAFE_LIMIT,
  isGroundedSuggestion,
  isGenericSuggestion,
} from "@/lib/report-v2"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const chatTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1200),
})

const reportChatSchema = z.object({
  message: z.string().trim().min(1, "Please enter a question.").max(600),
  history: z.array(chatTurnSchema).max(8).optional().default([]),
  reportContext: z.object({
    title: z.string().max(240),
    score: z.number().min(0).max(100),
    verdictLabel: z.string().max(60),
    countLabel: z.string().max(80),
    keywords: z.array(z.string().max(60)).max(15).optional().default([]),
    fixes: z
      .array(
        z.object({
          id: z.string().max(32),
          severity: z.enum(["blocker", "upgrade"]),
          heading: z.string().max(180),
          evidence: z.string().max(300),
          before: z.string().max(300),
          after: z.string().max(400),
          applied: z.boolean(),
        })
      )
      .max(5)
      .optional()
      .default([]),
    promiseAudit: z
      .object({
        score: z.number().optional(),
        bounceRisk: z.string().max(40).optional(),
        verdict: z.string().max(240).optional(),
        matchedKeywords: z.array(z.string().max(60)).max(15).optional(),
        missingKeywords: z.array(z.string().max(60)).max(15).optional(),
        hookAdvice: z.string().max(400).optional(),
        rewrittenOpeningHook: z.string().max(400).optional(),
        deliveryTimeSec: z.number().optional(),
      })
      .optional(),
    competitors: z
      .object({
        queryUsed: z.string().max(120).optional(),
        sampleSize: z.number().optional(),
        medianViews: z.number().optional(),
        avgTitleLength: z.number().optional(),
        pctWithNumbers: z.number().optional(),
        pctWithQuestions: z.number().optional(),
        takeaway: z.string().max(400).optional(),
        items: z
          .array(
            z.object({
              title: z.string().max(200),
              channel: z.string().max(120),
              views: z.number().optional(),
              viewsVsMedian: z.number().optional(),
            })
          )
          .max(6)
          .optional(),
      })
      .optional(),
    visualMetrics: z
      .object({
        contrastRatio: z.number().optional(),
        brightness: z.number().optional(),
        mobileReadability: z.number().optional(),
        timestampSafeScore: z.number().optional(),
      })
      .optional(),
    weaknesses: z.array(z.string().max(240)).max(8).optional().default([]),
    strengths: z.array(z.string().max(240)).max(8).optional().default([]),
  }),
})

interface GeminiReportChatResponse {
  answer: string
  suggested_titles?: string[]
  suggested_thumb_text?: string[]
  source_line?: string
}

export async function POST(req: Request) {
  const ip = getClientIpAddress(req)
  const caller = resolveApiCaller(req)
  const rateKey = caller.authenticated
    ? `report-chat:user:${caller.userId}`
    : `report-chat:ip:${ip}`

  const limit = checkRateLimit(rateKey, 20, 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many chat messages. Try again in ${limit.retryAfterSec}s.`,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(limit.retryAfterSec),
        },
      }
    )
  }

  const parsed = await parseJsonBody(req, reportChatSchema)
  if (!parsed.ok) return parsed.response

  const { message, history, reportContext } = parsed.data
  const keywords = Array.from(
    new Set(
      (reportContext.keywords || [])
        .map((k) => k.trim().toLowerCase())
        .filter((k) => k.length >= 3)
    )
  ).slice(0, 12)

  const compactReportJson = JSON.stringify(reportContext).slice(0, 6500)
  const recentHistory = history
    .slice(-6)
    .map((h) => `${h.role === "user" ? "CREATOR" : "PREYT"}: ${h.content}`)
    .join("\n")

  const prompt = `You are "Ask PreYT", a concise YouTube packaging assistant embedded inside a creator's final pre-upload report.

STRICT GROUNDING RULES:
1. Answer ONLY from the REPORT DATA JSON below. Do NOT invent view counts, CTR promises, or competitor facts that are not in the JSON.
2. If the user asks something completely outside this report, say plainly that you can only answer from this report and offer 1 relevant check from the report.
3. Use PreYT v2 terminology: call issues "blocker" or "upgrade" (never "Critical", "Major", or "Minor").
4. Keep "answer" blunt, practical, and short (2–4 sentences max, plain text — no markdown headings).
5. KEYWORD RULE: Every item in "suggested_titles" and "suggested_thumb_text" MUST contain at least one of these exact report keywords: ${keywords.length > 0 ? keywords.join(", ") : "(use words directly from the draft title)"}.
6. NO GENERIC SLOP: Never output "Complete Guide", "Ultimate Guide", "for Beginners", "Before It's Too Late", "Built to Survive", "The Hidden Edge", "Game Changer", or forced "in 2026 / 30 Days".
7. Any "suggested_titles" item MUST be <= ${HARD_MOBILE_SAFE_LIMIT} characters so mobile phones don't cut it off. Return [] if the question doesn't ask for title rewrites.
8. Any "suggested_thumb_text" item MUST be 2–4 bold words and NOT duplicate the title verbatim. Return [] if not relevant.
9. Include a short "source_line" (max 8 words) stating which part of the report backs your answer (e.g., "From 5 similar videos and title check").

REPORT DATA JSON:
${compactReportJson}

CONVERSATION SO FAR:
${recentHistory || "(none)"}

CREATOR QUESTION:
${message}

Return ONLY valid JSON:
{
  "answer": "Concise grounded answer (2-4 sentences)",
  "suggested_titles": [],
  "suggested_thumb_text": [],
  "source_line": "Short basis line"
}`

  const ai = await callGeminiJson<GeminiReportChatResponse>({
    prompt,
    temperature: 0.35,
    timeoutMs: 20000,
    perAttemptTimeoutMs: 15000,
  })

  if (!ai.ok) {
    const status = ai.reason === "quota" ? 429 : ai.reason === "missing_key" ? 503 : 502
    return NextResponse.json(
      { error: ai.error || "Gemini chat is temporarily unavailable. Please retry." },
      { status, headers: { "Cache-Control": "no-store" } }
    )
  }

  const rawAnswer = String(ai.data?.answer || "").replace(/\s+/g, " ").trim()
  if (!rawAnswer) {
    return NextResponse.json(
      { error: "Received an empty response. Please try asking again." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    )
  }

  // Server-side post-validation: strictly strip generic slop or ungrounded suggestions
  const suggestedTitles = Array.isArray(ai.data?.suggested_titles)
    ? ai.data.suggested_titles
        .map((t) => String(t || "").replace(/\s+/g, " ").trim())
        .filter(
          (t) =>
            t.length >= 10 &&
            t.length <= HARD_MOBILE_SAFE_LIMIT + 2 &&
            isGroundedSuggestion(t, keywords)
        )
        .slice(0, 3)
    : []

  const draftLower = reportContext.title.trim().toLowerCase()
  const suggestedThumbText = Array.isArray(ai.data?.suggested_thumb_text)
    ? ai.data.suggested_thumb_text
        .map((t) => String(t || "").replace(/\s+/g, " ").trim())
        .filter((t) => {
          const words = t.split(/\s+/).filter(Boolean)
          return (
            words.length >= 2 &&
            words.length <= 4 &&
            t.toLowerCase() !== draftLower &&
            !isGenericSuggestion(t) &&
            isGroundedSuggestion(t, keywords)
          )
        })
        .slice(0, 3)
    : []

  const sourceLine = String(ai.data?.source_line || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)

  return NextResponse.json(
    {
      answer: rawAnswer.slice(0, 1400),
      suggested_titles: suggestedTitles,
      suggested_thumb_text: suggestedThumbText,
      source_line: sourceLine || "Based on this report",
      model: ai.model,
    },
    { headers: { "Cache-Control": "no-store" } }
  )
}
