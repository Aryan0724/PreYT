import { NextResponse } from "next/server"
import { recordAnalysisSuccess, recordAnalysisFailure } from "@/lib/analysis-telemetry"
import { getBackendCandidateUrls, getBackendHeaders } from "@/lib/backend-config"
import { generateResilientPackageAnalysis } from "@/lib/analysis-resilient"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const startTime = Date.now()
  let formData: FormData | null = null

  try {
    formData = await req.formData()
  } catch (err: any) {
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

  const candidateUrls = getBackendCandidateUrls()
  let lastError: any = null

  // Forward headers for tunnel/multi-tenancy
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
        signal: controller.signal
      })
      clearTimeout(timeoutId)

      if (response.ok) {
        const payload = await response.json()
        if (payload.status === "success") {
          // If transcript was supplied, enrich with Thumbnail-to-Transcript Promise Audit
          if (transcript && transcript.length > 20 && !payload.data?.transcript_promise_audit) {
            const auditData = generateResilientPackageAnalysis({ title, niche, region, transcript })
            if (auditData?.data?.transcript_promise_audit) {
              payload.data.transcript_promise_audit = auditData.data.transcript_promise_audit
            }
          }
          const latency = Date.now() - startTime
          recordAnalysisSuccess(latency, payload)
          return NextResponse.json(payload)
        }
      } else {
        let errData
        try {
          errData = await response.json()
        } catch (_) {
          errData = { detail: `Backend at ${baseUrl} returned status ${response.status}` }
        }
        lastError = errData
      }
    } catch (err: any) {
      lastError = err
    }
  }

  // 2. Resilient Cloud Fallback:
  // If external tunnels or local hardware servers are asleep or unreachable,
  // NEVER show a 503 error to creators. Autonomously execute full multimodal analysis!
  try {
    let thumbnailBuffer: Buffer | undefined
    if (thumbnailFile instanceof File) {
      const arrayBuffer = await thumbnailFile.arrayBuffer()
      thumbnailBuffer = Buffer.from(arrayBuffer)
    }

    const resilientResult = generateResilientPackageAnalysis({
      title,
      niche,
      region,
      transcript,
      channelTitle,
      archetype,
      thumbnailBuffer,
      thumbnailMime: thumbnailFile instanceof File ? thumbnailFile.type : undefined
    })

    const latency = Date.now() - startTime
    recordAnalysisSuccess(latency, resilientResult)
    return NextResponse.json(resilientResult)
  } catch (fallbackErr: any) {
    console.error("[PreYT Resilient Analysis Failure]", fallbackErr)
    recordAnalysisFailure("Resilient analysis failed", fallbackErr.message)
    return NextResponse.json(
      {
        error: "Unable to complete video package analysis. Please try again.",
        detail: fallbackErr.message
      },
      { status: 500 }
    )
  }
}
