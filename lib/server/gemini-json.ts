/**
 * lib/server/gemini-json.ts
 *
 * Shared, strict JSON Gemini caller for real PreYT diagnostics.
 * - Honors process.env.GEMINI_MODEL first, then current active Flash models.
 * - Automatically discovers live generateContent models via /v1beta/models
 *   if hardcoded candidates return HTTP 404 (so model retirements don't break prod).
 * - Strips Gemini thought parts and retries cleanly if newer models reject sampling params.
 * - Never fabricates fake AI responses: returns { ok: false, error } with per-model diagnostics
 *   so the UI can show honest status rather than disguising regex strings as AI.
 */

import { createHash } from "crypto"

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

const DEFAULT_CANDIDATE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
]

const DISCOVERED_CACHE = new Map<string, { expiresAt: number; models: string[] }>()
const DISCOVERY_TTL_MS = 30 * 60 * 1000

const EXCLUDED_MODEL_SUBSTRINGS = [
  "embedding",
  "imagen",
  "veo",
  "tts",
  "audio",
  "native-audio",
  "live",
  "aqa",
  "learnlm",
  "robotics",
  "computer-use",
  "deep-research",
  "image",
  "gemma",
  "nano",
  "-exp",
  "exp-",
  "med",
  "bisect",
  "transcribe",
]

function sanitizeMessage(msg: string, apiKey: string): string {
  let clean = msg.replace(/\s+/g, " ").trim()
  if (apiKey && clean.includes(apiKey)) {
    clean = clean.split(apiKey).join("[REDACTED]")
  }
  return clean.slice(0, 140)
}

function getCandidateModels(): string[] {
  const configured = (process.env.GEMINI_MODEL || "").trim().replace(/^models\//, "")
  return Array.from(new Set([configured, ...DEFAULT_CANDIDATE_MODELS].filter(Boolean)))
}

function parseModelVersionScore(id: string): number {
  const m = id.match(/gemini-(\d+)(?:\.(\d+))?/i)
  if (!m) return 0
  const major = parseInt(m[1] || "0", 10)
  const minor = parseInt(m[2] || "0", 10)
  const isFlashLite = id.includes("flash-lite") ? 0.08 : id.includes("flash") ? 0.05 : 0.01
  const isPreviewPenalty = id.includes("preview") ? -0.02 : 0
  return major * 10 + minor + isFlashLite + isPreviewPenalty
}

async function discoverActiveGeminiModels(apiKey: string, timeoutMs = 5000): Promise<string[]> {
  const keyHash = createHash("sha256").update(apiKey).digest("hex").slice(0, 12)
  const cached = DISCOVERED_CACHE.get(keyHash)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.models
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`,
      { method: "GET", signal: controller.signal }
    )
    clearTimeout(timer)
    if (!res.ok) return []

    const json = await res.json().catch(() => null)
    const items: any[] = Array.isArray(json?.models) ? json.models : []

    const eligible = items
      .filter((m) => {
        const methods: string[] = Array.isArray(m?.supportedGenerationMethods)
          ? m.supportedGenerationMethods
          : []
        if (!methods.includes("generateContent")) return false
        const id = String(m?.name || "").replace(/^models\//, "").toLowerCase()
        if (!id.startsWith("gemini-")) return false
        if (EXCLUDED_MODEL_SUBSTRINGS.some((bad) => id.includes(bad))) return false
        return true
      })
      .map((m) => String(m.name).replace(/^models\//, ""))

    const flashModels = eligible.filter((id) => id.includes("flash"))
    const pool = flashModels.length > 0 ? flashModels : eligible
    const sorted = Array.from(new Set(pool)).sort(
      (a, b) => parseModelVersionScore(b) - parseModelVersionScore(a)
    )

    DISCOVERED_CACHE.set(keyHash, {
      expiresAt: Date.now() + DISCOVERY_TTL_MS,
      models: sorted,
    })
    return sorted
  } catch (err) {
    clearTimeout(timer)
    console.warn("[gemini-json] Model discovery failed:", (err as Error)?.message)
    return []
  }
}

function extractResponseText(json: any): string {
  const partsArr: any[] = Array.isArray(json?.candidates?.[0]?.content?.parts)
    ? json.candidates[0].content.parts
    : []
  const answerParts = partsArr
    .filter((p) => typeof p?.text === "string" && !p?.thought)
    .map((p) => String(p.text))
  if (answerParts.length > 0) return answerParts.join("").trim()

  const fallbackParts = partsArr
    .filter((p) => typeof p?.text === "string")
    .map((p) => String(p.text))
  return fallbackParts.length > 0 ? fallbackParts[fallbackParts.length - 1].trim() : ""
}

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
  perAttemptTimeoutMs?: number
  inlineImageBase64?: string
  inlineImageMime?: string
}): Promise<GeminiJsonResult<T> | GeminiJsonError> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim()
  if (!apiKey) {
    console.warn("[ai-engine] Missing API key in server environment.")
    return {
      ok: false,
      reason: "missing_key",
      error: "AI diagnosis is not configured right now.",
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

  const totalTimeoutMs = params.timeoutMs ?? 15000
  const maxPerAttemptMs = Math.min(35000, Math.max(5000, params.perAttemptTimeoutMs ?? 10000))
  const deadline = Date.now() + totalTimeoutMs
  const triedModels = new Set<string>()
  const modelErrors: string[] = []
  let lastReason: GeminiJsonError["reason"] = "api_error"
  let lastStatus: number | undefined
  let saw404 = false
  let sawQuota = false
  let sawTimeout = false

  const tryModel = async (
    model: string,
    generationConfig: Record<string, unknown>,
    allowConfigRetry: boolean
  ): Promise<GeminiJsonResult<T> | null | { fatal: GeminiJsonError }> => {
    const remaining = deadline - Date.now()
    if (remaining <= 600) {
      sawTimeout = true
      lastReason = "timeout"
      modelErrors.push(`${model}:timeout`)
      return null
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), Math.min(maxPerAttemptMs, remaining))
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig,
        }),
      })
      clearTimeout(timer)
      lastStatus = res.status

      if (!res.ok) {
        const errBody = await res.json().catch(() => null)
        const errMsg = sanitizeMessage(String(errBody?.error?.message || ""), apiKey)

        if (res.status === 401 || res.status === 403) {
          console.warn(`[ai-engine] Auth rejected (${res.status}):`, errMsg)
          return {
            fatal: {
              ok: false,
              reason: "invalid_key",
              status: res.status,
              error: "AI diagnosis could not authenticate right now. Please retry later.",
            },
          }
        }

        // Newer Gemini 3.x models may reject custom temperature or responseMimeType
        if (res.status === 400 && allowConfigRetry) {
          const lower = errMsg.toLowerCase()
          if (lower.includes("temperature") || lower.includes("responsemimetype") || lower.includes("mime")) {
            const stripped: Record<string, unknown> = {}
            if (!lower.includes("responsemimetype") && !lower.includes("mime")) {
              stripped.responseMimeType = "application/json"
            }
            return tryModel(model, stripped, false)
          }
        }

        if (res.status === 404) {
          saw404 = true
          lastReason = "api_error"
        } else if (res.status === 429) {
          sawQuota = true
          lastReason = "quota"
        } else {
          lastReason = "api_error"
        }
        modelErrors.push(`${model}:${res.status}${errMsg ? `(${errMsg.slice(0, 60)})` : ""}`)
        return null
      }

      const json = await res.json()
      const text = extractResponseText(json)
      if (!text) {
        lastReason = "parse_error"
        modelErrors.push(`${model}:empty`)
        return null
      }

      const parsed = JSON.parse(extractJsonObject(text)) as T
      return { ok: true, data: parsed, model }
    } catch (err: any) {
      clearTimeout(timer)
      if (err?.name === "AbortError") {
        sawTimeout = true
        lastReason = "timeout"
        modelErrors.push(`${model}:timeout`)
      } else {
        lastReason = "parse_error"
        modelErrors.push(`${model}:parse(${sanitizeMessage(err?.message || "err", apiKey).slice(0, 40)})`)
      }
      return null
    }
  }

  const baseConfig: Record<string, unknown> = {
    temperature: params.temperature ?? 0.35,
    responseMimeType: "application/json",
  }

  // Pass 1: try configured model + known active Flash models
  for (const model of getCandidateModels()) {
    if (Date.now() >= deadline - 600) break
    triedModels.add(model)
    const outcome = await tryModel(model, baseConfig, true)
    if (!outcome) continue
    if ("fatal" in outcome) return outcome.fatal
    return outcome
  }

  // Pass 2: if models returned 404, dynamically discover active generateContent models
  if (saw404 && Date.now() < deadline - 1000) {
    const discovered = await discoverActiveGeminiModels(apiKey, Math.min(4500, deadline - Date.now()))
    const extraModels = discovered.filter((m) => !triedModels.has(m)).slice(0, 4)
    for (const model of extraModels) {
      if (Date.now() >= deadline - 600) break
      triedModels.add(model)
      const outcome = await tryModel(model, baseConfig, true)
      if (!outcome) continue
      if ("fatal" in outcome) return outcome.fatal
      return outcome
    }
  }

  const finalReason: GeminiJsonError["reason"] = sawQuota
    ? "quota"
    : sawTimeout
    ? "timeout"
    : lastReason

  const summary =
    modelErrors.length > 0
      ? `Gemini failed across ${modelErrors.length} attempt(s): ${modelErrors.slice(0, 6).join(", ")}`
      : "Gemini returned no valid response."
  console.warn("[ai-engine]", summary)

  const userError = sawQuota
    ? "AI diagnosis is temporarily busy. Please retry in a moment."
    : sawTimeout
    ? "AI diagnosis timed out. Please retry."
    : "AI diagnosis is temporarily unavailable. Please retry."

  return {
    ok: false,
    reason: finalReason,
    status: lastStatus,
    error: userError,
  }
}
