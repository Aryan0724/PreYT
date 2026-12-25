import { z } from "zod"
import { generateResilientPackageAnalysis } from "@/lib/analysis-resilient"
import {
  analyzePackagingWithGemini,
  applyGeminiEnrichmentToReport,
} from "@/lib/ai-packaging"
import {
  corsOptionsResponse,
  jsonWithCors,
  resolveApiCaller,
} from "@/lib/server/api-v1-auth"
import {
  consumeCreditsForRequest,
  creditErrorResponse,
  isMasterPipelineRequest,
} from "@/lib/server/credits"
import { captureServerEvent } from "@/lib/server/posthog"
import { parseJsonBody } from "@/lib/server/validation"

const v1AnalyzeSchema = z.object({
  title: z.string().trim().min(1, "Missing required 'title' field.").max(250),
  niche: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  region: z.string().trim().max(12).optional(),
  transcript: z.string().max(120_000).optional(),
  archetype: z.string().trim().max(100).optional(),
  thumbnail_base64: z.string().max(12_000_000).optional(),
  thumbnail_url: z.string().trim().url().optional(),
})

export const runtime = "nodejs"
export const maxDuration = 60

export async function OPTIONS() {
  return corsOptionsResponse()
}

function decodeBase64Image(input: string): {
  buffer: Buffer
  mime: string
} | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const dataUriMatch = trimmed.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/)
  if (dataUriMatch) {
    return {
      mime: dataUriMatch[1],
      buffer: Buffer.from(dataUriMatch[2], "base64"),
    }
  }
  return {
    mime: "image/jpeg",
    buffer: Buffer.from(trimmed, "base64"),
  }
}

async function fetchImageUrl(url: string): Promise<{
  buffer: Buffer
  mime: string
} | null> {
  try {
    const parsed = new URL(url)
    if (!["http:", "https:"].includes(parsed.protocol)) return null
    const res = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null
    const mime = res.headers.get("content-type") || "image/jpeg"
    const arr = await res.arrayBuffer()
    if (arr.byteLength === 0 || arr.byteLength > 8_000_000) return null
    return { buffer: Buffer.from(arr), mime }
  } catch {
    return null
  }
}

export async function POST(req: Request) {
  const caller = resolveApiCaller(req)
  const contentType = req.headers.get("content-type") || ""

  let title = ""
  let niche = "General"
  let region = "US"
  let transcript = ""
  let archetype = ""
  let thumbnailBuffer: Buffer | undefined
  let thumbnailMime: string | undefined

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData()
      const parsedForm = v1AnalyzeSchema.safeParse({
        title: String(formData.get("title") || "").trim(),
        niche: String(formData.get("niche") || "").trim() || undefined,
        category: String(formData.get("category") || "").trim() || undefined,
        region: String(formData.get("region") || "").trim() || undefined,
        transcript: String(formData.get("transcript") || "").trim() || undefined,
        archetype: String(formData.get("archetype") || "").trim() || undefined,
      })
      if (!parsedForm.success) {
        return jsonWithCors(
          { error: parsedForm.error.issues[0]?.message || "Invalid multipart fields." },
          400
        )
      }
      title = parsedForm.data.title
      niche = parsedForm.data.niche || parsedForm.data.category || "General"
      region = parsedForm.data.region || "US"
      transcript = parsedForm.data.transcript || ""
      archetype = parsedForm.data.archetype || ""
      const file = formData.get("thumbnail")
      if (file instanceof File && file.size > 0) {
        thumbnailBuffer = Buffer.from(await file.arrayBuffer())
        thumbnailMime = file.type
      }
    } else {
      const parsedJson = await parseJsonBody(req, v1AnalyzeSchema)
      if (!parsedJson.ok) {
        const errBody = await parsedJson.response.json().catch(() => ({ error: "Invalid JSON payload" }))
        return jsonWithCors(errBody, 400)
      }
      const body = parsedJson.data
      title = body.title
      niche = body.niche || body.category || "General"
      region = body.region || "US"
      transcript = body.transcript || ""
      archetype = body.archetype || ""

      if (body.thumbnail_base64 && body.thumbnail_base64.trim()) {
        const decoded = decodeBase64Image(body.thumbnail_base64)
        if (decoded) {
          thumbnailBuffer = decoded.buffer
          thumbnailMime = decoded.mime
        }
      } else if (body.thumbnail_url && body.thumbnail_url.trim()) {
        const fetched = await fetchImageUrl(body.thumbnail_url.trim())
        if (fetched) {
          thumbnailBuffer = fetched.buffer
          thumbnailMime = fetched.mime
        }
      }
    }
  } catch (err: any) {
    return jsonWithCors(
      { error: "Invalid request payload", detail: err?.message },
      400
    )
  }

  if (!title) {
    return jsonWithCors(
      { error: "Missing required 'title' field." },
      400
    )
  }

  let creditExtra: Record<string, any> = {}
  if (!isMasterPipelineRequest(req)) {
    const creditOutcome = await consumeCreditsForRequest(req, "analyze", {
      allowGuest: true,
      enforceGuestLimit: true,
    })
    if (!creditOutcome.ok) {
      const errBody = await creditErrorResponse(creditOutcome).json()
      return jsonWithCors(errBody, 402)
    }
    if (creditOutcome.balance) {
      creditExtra = { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
    }
  }

  const result = generateResilientPackageAnalysis({
    title,
    niche,
    region,
    transcript,
    archetype,
    thumbnailBuffer,
    thumbnailMime,
  })

  const gemini = await analyzePackagingWithGemini({
    title,
    niche,
    thumbnailBuffer,
    thumbnailMime,
    transcript,
  })
  if (gemini) {
    applyGeminiEnrichmentToReport(result, gemini)
  }

  void captureServerEvent(caller.userId || "anonymous", "api_v1_analyze_completed", {
    auth_type: caller.authType,
    niche,
    region,
    score: result?.data?.score,
    thumbnail_evaluated: Boolean(thumbnailBuffer && thumbnailBuffer.length > 0),
  })

  return jsonWithCors({
    ...result,
    api_version: "v1",
    caller_auth: caller.authType,
    thumbnail_evaluated: Boolean(thumbnailBuffer && thumbnailBuffer.length > 0),
    ...creditExtra,
  })
}
