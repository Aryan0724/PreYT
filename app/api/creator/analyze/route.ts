import { NextResponse } from "next/server"
import { recordAnalysisSuccess, recordAnalysisFailure } from "@/lib/analysis-telemetry"
import { getBackendCandidateUrls, getBackendHeaders } from "@/lib/backend-config"
import { generateResilientPackageAnalysis } from "@/lib/analysis-resilient"
import {
  analyzePackagingWithGeminiDetailed,
  applyGeminiEnrichmentToReport,
} from "@/lib/ai-packaging"
import {
  consumeCreditsForRequest,
  creditErrorResponse,
} from "@/lib/server/credits"
import {
  containsGenericSlop,
  generateDescriptionSeo,
} from "@/lib/packaging-suggestions"
import { findTopicCompetitors } from "@/lib/topic-competitors"
import { captureServerEvent } from "@/lib/server/posthog"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const startTime = Date.now()
  let formData: FormData | null = null

  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json(
      { error: "Invalid form payload. Please provide multipart form data." },
      { status: 400 }
    )
  }

  const thumbnailFile = formData.get("thumbnail")
  if (!thumbnailFile || (thumbnailFile instanceof File && thumbnailFile.size === 0)) {
    recordAnalysisFailure("Missing thumbnail data or file is empty")
    return NextResponse.json(
      { error: "Please upload a valid thumbnail image." },
      { status: 400 }
    )
  }

  const title = String(formData.get("title") || "").trim()
  const niche = String(formData.get("niche") || formData.get("category") || "General").trim()
  const region = String(formData.get("region") || "IN").trim()
  const transcript = String(formData.get("transcript") || "").trim()
  const archetype = String(formData.get("archetype") || "").trim()
  const channelTitle = String(formData.get("channel_title") || "Creator").trim()
  const isSampleRun = formData.get("sample") === "1"

  const creditCheck = await consumeCreditsForRequest(req, "analyze", {
    allowGuest: true,
    enforceGuestLimit: !isSampleRun,
  })
  if (!creditCheck.ok) {
    return creditErrorResponse(creditCheck)
  }

  let thumbnailBuffer: Buffer | undefined
  const thumbnailMime = thumbnailFile instanceof File ? thumbnailFile.type : undefined
  if (thumbnailFile instanceof File) {
    try {
      const arrayBuffer = await thumbnailFile.arrayBuffer()
      thumbnailBuffer = Buffer.from(arrayBuffer)
    } catch (err) {
      console.warn("[creator/analyze] Thumbnail buffer read warning:", err)
    }
  }

  // Fetch real YouTube competitors on the exact same topic/category in advance
  const competitorMap = await findTopicCompetitors({
    title,
    niche,
    region,
    transcript,
    limit: 6,
  }).catch(() => null)

  const candidateUrls = getBackendCandidateUrls()

  const extraHeaders: Record<string, string> = { Accept: "application/json" }
  const idemp = req.headers.get("idempotency-key")
  if (idemp) extraHeaders["Idempotency-Key"] = idemp
  const auth = req.headers.get("authorization")
  if (auth) extraHeaders["Authorization"] = auth
  const ws = req.headers.get("x-workspace-id")
  if (ws) extraHeaders["X-Workspace-Id"] = ws

  const forwardHeaders = getBackendHeaders(extraHeaders)

  // 1. Attempt connection to primary backend candidate URLs with timeout
  for (const baseUrl of candidateUrls) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3500)

      const response = await fetch(`${baseUrl}/analyze`, {
        method: "POST",
        body: formData,
        headers: forwardHeaders,
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (response.ok) {
        const payload = await response.json()
        if (payload.status === "success" && payload.data) {
          const cleanFallback = generateResilientPackageAnalysis({
            title,
            niche,
            region,
            transcript,
            channelTitle,
            archetype,
            thumbnailBuffer,
            thumbnailMime,
            competitorMap,
          })

          // Always ensure transcript audit is evaluated deeply when transcript exists
          if (transcript && transcript.length > 20 && cleanFallback?.data?.transcript_promise_audit) {
            payload.data.transcript_promise_audit =
              payload.data.transcript_promise_audit || cleanFallback.data.transcript_promise_audit
          }

          // Run Gemini enrichment consistently to deliver engineered titles, transcript critique & SEO description
          const existingAngles = payload.data?.master_report?.recommended_angles
          const hasSlop =
            Array.isArray(existingAngles) &&
            existingAngles.some((a: any) => containsGenericSlop(String(a?.angle || "")))

          const geminiResult = await analyzePackagingWithGeminiDetailed({
            title,
            niche,
            thumbnailBuffer,
            thumbnailMime,
            transcript,
            competitorMap,
          })

          if (geminiResult.output) {
            applyGeminiEnrichmentToReport(payload, geminiResult.output)
          } else {
            payload.data.ai = {
              ...(payload.data.ai || {}),
              status: "fallback",
              reason: geminiResult.errorReason || "unavailable",
              ...(geminiResult.httpStatus ? { http_status: geminiResult.httpStatus } : {}),
            }
            payload.data.master_report = {
              ...(payload.data.master_report || {}),
              summary:
                transcript.length > 20
                  ? cleanFallback.data.master_report.summary
                  : payload.data.master_report?.summary || cleanFallback.data.master_report.summary,
              primary_bottleneck: cleanFallback.data.master_report.primary_bottleneck,
              optimization_plan: cleanFallback.data.master_report.optimization_plan,
              recommended_angles: hasSlop || !existingAngles?.length
                ? cleanFallback.data.master_report.recommended_angles
                : existingAngles,
              title_suggestions: cleanFallback.data.master_report.title_suggestions,
              thumbnail_fixes: cleanFallback.data.master_report.thumbnail_fixes,
            }
          }

          // Ensure live competitor map & SEO description are always attached
          payload.data.master_report = {
            ...(payload.data.master_report || {}),
            competitor_map: competitorMap || payload.data.master_report?.competitor_map,
            description_seo:
              payload.data.master_report?.description_seo ||
              generateDescriptionSeo({
                title,
                niche,
                transcript,
                competitors: competitorMap?.competitors,
              }),
          }
          payload.data.engine_version = "PreYT Studio Audit"
          if (creditCheck.balance) {
            payload._credits = creditCheck.balance
            payload.charged_credits = creditCheck.chargedCredits
          }

          const latency = Date.now() - startTime
          recordAnalysisSuccess(latency, payload)
          return NextResponse.json(payload)
        }
      }
    } catch (err) {
      // Fall through cleanly to native PreYT analysis
      console.warn("[creator/analyze] Primary backend unreachable:", err instanceof Error ? err.message : err)
    }
  }

  // 2. Native PreYT Packaging + Transcript + Live Competitor + Gemini Audit
  try {
    const resilientResult = generateResilientPackageAnalysis({
      title,
      niche,
      region,
      transcript,
      channelTitle,
      archetype,
      thumbnailBuffer,
      thumbnailMime,
      competitorMap,
    })

    const geminiResult = await analyzePackagingWithGeminiDetailed({
      title,
      niche,
      thumbnailBuffer,
      thumbnailMime,
      transcript,
      competitorMap,
    })
    if (geminiResult.output) {
      applyGeminiEnrichmentToReport(resilientResult, geminiResult.output)
    } else {
      resilientResult.data.ai = {
        status: "fallback",
        reason: geminiResult.errorReason || "unavailable",
        ...(geminiResult.httpStatus ? { http_status: geminiResult.httpStatus } : {}),
      }
    }

    if (creditCheck.balance) {
      ;(resilientResult as any)._credits = creditCheck.balance
      ;(resilientResult as any).charged_credits = creditCheck.chargedCredits
    }

    const latency = Date.now() - startTime
    recordAnalysisSuccess(latency, resilientResult)
    void captureServerEvent(channelTitle || "anonymous", "server_analysis_completed", {
      niche,
      region,
      score: resilientResult?.data?.score,
      tier: resilientResult?.data?.tier,
      has_transcript: Boolean(transcript),
      competitor_count: competitorMap?.competitors?.length || 0,
      latency_ms: latency,
    })
    return NextResponse.json(resilientResult)
  } catch (fallbackErr: any) {
    console.error("[PreYT Analysis Failure]", fallbackErr)
    recordAnalysisFailure("Analysis failed", fallbackErr.message)
    return NextResponse.json(
      {
        error: "Unable to complete video package analysis. Please try again.",
        detail: fallbackErr.message,
      },
      { status: 500 }
    )
  }
}
