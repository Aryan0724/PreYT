/**
 * lib/server/gemini-json.ts
 *
 * Shared, strict JSON Gemini caller for real PreYT diagnostics.
 * Never fabricates fake AI responses: returns { ok: false, error } when unavailable
 * so the UI can show honest status rather than disguising regex strings as AI.
 */

export interface GeminiJsonResult<T> {
  ok: true
  data: T
  model: string
}

export interface GeminiJsonError {
  ok: false
  error: string
  reason: "missing_key" | "invalid_key" | "quota" | "timeout" | "parse_error" | "api_error"
  status?: number
}

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
]

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return trimmed
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced?.[1]) return fenced[1].trim()
  const firstBrace = trimmed.indexOf("{")
  const lastBrace = trimmed.lastIndexOf("}")
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1)
  }
  return trimmed
}

export async function callGeminiJson<T = Record<string, unknown>>(params: {
  prompt: string
  temperature?: number
  timeoutMs?: number
  inlineImageBase64?: string
  inlineImageMime?: string
}): Promise<GeminiJsonResult<T> | GeminiJsonError> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim()
  if (!apiKey) {
    return {
      ok: false,
      reason: "missing_key",
      error: "GEMINI_API_KEY is not configured on the server.",
    }
  }

  const parts: Array<Record<string, unknown>> = [{ text: params.prompt }]
  if (params.inlineImageBase64) {
    parts.push({
      inline_data: {
        mime_type: params.inlineImageMime || "image/jpeg",
        data: params.inlineImageBase64,
      },
    })
  }

  let lastReason: GeminiJsonError["reason"] = "api_error"
  let lastError = "Gemini returned no valid response."
  let lastStatus: number | undefined

  for (const model of CANDIDATE_MODELS) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 12000)
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: params.temperature ?? 0.35,
            responseMimeType: "application/json",
          },
        }),
      })
      clearTimeout(timer)
      lastStatus = res.status

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          return {
            ok: false,
            reason: "invalid_key",
            status: res.status,
            error: "Gemini API key was rejected (401/403). Verify GEMINI_API_KEY.",
          }
        }
        if (res.status === 429) {
          lastReason = "quota"
          lastError = "Gemini API rate limit reached (429). Retry shortly."
        } else {
          lastReason = "api_error"
          lastError = `Gemini model ${model} returned HTTP ${res.status}.`
        }
        continue
      }

      const json = await res.json()
      const text: string | undefined = json?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) {
        lastReason = "parse_error"
        lastError = "Gemini returned an empty completion."
        continue
      }

      const parsed = JSON.parse(extractJsonObject(text)) as T
      return { ok: true, data: parsed, model }
    } catch (err: any) {
      clearTimeout(timer)
      if (err?.name === "AbortError") {
        lastReason = "timeout"
        lastError = `Gemini timed out on ${model}.`
      } else {
        lastReason = "parse_error"
        lastError = err?.message || "Failed to parse Gemini JSON output."
      }
    }
  }

  return {
    ok: false,
    reason: lastReason,
    status: lastStatus,
    error: lastError,
  }
}
