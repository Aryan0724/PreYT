import { NextResponse } from "next/server"
import { z } from "zod"
import { getBackendCandidateUrls, getBackendHeaders } from "@/lib/backend-config"
import { consumeCreditsForRequest, creditErrorResponse } from "@/lib/server/credits"
import { parseJsonBody, rejectUntrustedWebhookSignature } from "@/lib/server/validation"

const metadataJsonSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required.").max(250),
    description: z.string().max(10_000).optional(),
    niche: z.string().trim().max(100).optional(),
    category: z.string().trim().max(100).optional(),
  })
  .strict()

const visualJsonSchema = z
  .object({
    thumbnail_url: z.string().trim().url("Invalid thumbnail_url.").optional(),
    image_url: z.string().trim().url("Invalid image_url.").optional(),
    thumbnail_base64: z.string().trim().min(1).max(12_000_000).optional(),
    title: z.string().trim().max(250).optional(),
  })
  .strict()
  .refine((d) => Boolean(d.thumbnail_url || d.image_url || d.thumbnail_base64), {
    message: "Provide thumbnail_url, image_url, or thumbnail_base64.",
  })

/**
 * Validates and proxies metadata/visual analysis requests (JSON or multipart FormData)
 * to the Python engine, rejecting empty/malformed inputs with HTTP 400 and forged webhooks with 401.
 */
export async function proxyAnalyzeRequest(
  req: Request,
  mode: "metadata" | "visual"
): Promise<NextResponse> {
  const sigRejection = rejectUntrustedWebhookSignature(req)
  if (sigRejection) return sigRejection

  const contentType = (req.headers.get("content-type") || "").toLowerCase()
  const isMultipartOrForm =
    contentType.includes("multipart/form-data") ||
    contentType.includes("application/x-www-form-urlencoded")

  let forwardForm: FormData

  if (isMultipartOrForm) {
    try {
      forwardForm = await req.formData()
    } catch (err) {
      console.warn(`[analyze-${mode}] Malformed form payload:`, err instanceof Error ? err.message : err)
      return NextResponse.json(
        { error: "Invalid or malformed multipart form payload." },
        { status: 400 }
      )
    }

    if (mode === "metadata") {
      const title = String(forwardForm.get("title") || "").trim()
      if (!title) {
        return NextResponse.json(
          { error: "Missing required 'title' field." },
          { status: 400 }
        )
      }
    } else {
      const file = forwardForm.get("file") || forwardForm.get("thumbnail")
      const urlOrB64 = String(
        forwardForm.get("thumbnail_url") ||
          forwardForm.get("image_url") ||
          forwardForm.get("thumbnail_base64") ||
          ""
      ).trim()
      const hasFile = file instanceof File && file.size > 0
      if (!hasFile && !urlOrB64) {
        return NextResponse.json(
          { error: "Missing required thumbnail image file or URL." },
          { status: 400 }
        )
      }
    }
  } else {
    const parsed =
      mode === "metadata"
        ? await parseJsonBody(req, metadataJsonSchema)
        : await parseJsonBody(req, visualJsonSchema)
    if (!parsed.ok) return parsed.response

    forwardForm = new FormData()
    for (const [k, v] of Object.entries(parsed.data)) {
      if (typeof v === "string" && v.trim()) {
        forwardForm.append(k, v.trim())
      }
    }
  }

  const creditAction = mode === "metadata" ? "title_check" : "thumbnail_check"
  const creditOutcome = await consumeCreditsForRequest(req, creditAction, {
    allowGuest: true,
    enforceGuestLimit: true,
  })
  if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)

  const endpoint = mode === "metadata" ? "analyze-metadata" : "analyze-visual"
  const candidates = getBackendCandidateUrls()
  let lastError = "Analysis backend unreachable"

  for (const base of candidates) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 3500)
      const response = await fetch(`${base}/${endpoint}`, {
        method: "POST",
        body: forwardForm,
        headers: getBackendHeaders({ Accept: "application/json" }),
        signal: controller.signal,
      })
      clearTimeout(timer)

      if (response.ok) {
        const payload = await response.json()
        return NextResponse.json({
          ...payload,
          ...(creditOutcome.balance
            ? { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
            : {}),
        })
      }

      const errData = await response
        .json()
        .catch(() => ({ detail: `Backend returned status ${response.status}` }))
      return NextResponse.json(errData, { status: response.status })
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err)
      console.warn(`[analyze-${mode}] Backend candidate ${base} failed:`, lastError)
    }
  }

  return NextResponse.json(
    {
      error: "Analysis backend is unreachable. Ensure the Python engine is running.",
      detail: lastError,
    },
    { status: 503 }
  )
}
