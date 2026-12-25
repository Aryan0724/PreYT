/**
 * lib/api/analysis.ts
 *
 * Client-side API wrapper for the PreYT analysis pipeline.
 */

import { AnalysisResult, TopicIntelligence } from "@/lib/types/analysis"
import { getAuthHeaders } from "@/lib/api/auth"
import { optimizeThumbnailForUpload } from "@/lib/utils/compress-thumbnail"

export interface AnalyzePackageParams {
  thumbnail: File
  title: string
  category?: string
  region?: string
  includeTopic?: boolean
  archetype?: string
  transcript?: string
}

export async function analyzePackage(params: AnalyzePackageParams): Promise<AnalysisResult> {
  const optimizedThumbnail = await optimizeThumbnailForUpload(params.thumbnail, {
    maxBytes: 850_000,
    maxWidth: 1280,
    maxHeight: 720,
  })

  const formData = new FormData()
  formData.append("thumbnail", optimizedThumbnail)
  formData.append("title", params.title.trim())
  formData.append("niche", params.category || "General")
  formData.append("region", params.region || "IN")
  formData.append("include_topic", params.includeTopic !== false ? "true" : "false")
  formData.append("channel_title", "Creator")
  formData.append("video_length", "600")
  if (params.archetype) {
    formData.append("archetype", params.archetype)
  }
  if (params.transcript) {
    formData.append("transcript", params.transcript.trim())
  }

  // Generate unique request idempotency key
  const idempotencyKey = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `req_${Date.now()}`
  const authHeaders = getAuthHeaders()

  const response = await fetch("/api/creator/analyze", {
    method: "POST",
    credentials: "include",
    headers: {
      "Idempotency-Key": idempotencyKey,
      ...authHeaders
    },
    body: formData
  })

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({
      error: `Server responded with status ${response.status}`
    }))
    throw new Error(errorPayload.error || errorPayload.detail || "Analysis failed")
  }

  const result: AnalysisResult & { _credits?: any } = await response.json()
  if (result._credits && typeof window !== "undefined") {
    import("@/lib/api/credits-client").then(({ notifyCreditsUpdated }) => {
      notifyCreditsUpdated(result._credits)
    }).catch(() => {})
  }
  
  // Persist into session and local storage for deep linking and long-term activity
  if (result.metadata?.analysis_id && typeof window !== "undefined") {
    saveAnalysisToSession(result)
    savePersistedAuditRecord(result)
  }

  return result
}

export async function fetchTopicIntelligence(
  topic: string,
  region: string = "IN",
  period: string = "12m"
): Promise<TopicIntelligence> {
  const authHeaders = getAuthHeaders()
  const res = await fetch(`/api/creator/topic?topic=${encodeURIComponent(topic)}&region=${region}&period=${period}`, {
    credentials: "include",
    headers: authHeaders
  })

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}))
    throw new Error(errPayload.error || "Failed to load topic intelligence")
  }

  const json = await res.json()
  if (json._credits && typeof window !== "undefined") {
    import("@/lib/api/credits-client").then(({ notifyCreditsUpdated }) => {
      notifyCreditsUpdated(json._credits)
    }).catch(() => {})
  }
  return json
}

export function saveAnalysisToSession(result: AnalysisResult): void {
  try {
    sessionStorage.setItem(`preyt_analysis_${result.metadata.analysis_id}`, JSON.stringify(result))
    sessionStorage.setItem("preyt_last_analysis", JSON.stringify(result))
  } catch (e) {
    console.warn("Could not save analysis to sessionStorage:", e)
  }
}

export function getAnalysisFromSession(analysisId?: string): AnalysisResult | null {
  try {
    const key = analysisId ? `preyt_analysis_${analysisId}` : "preyt_last_analysis"
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    return null
  }
}

export interface PersistedAuditRecord {
  id: string
  title: string
  score: number
  tier: string
  timestamp: number
  status: "READY" | "NEEDS_IMPROVEMENT"
  thumbnailUrl?: string
  userId?: string
}

function getActiveUserId(): string {
  if (typeof window === "undefined") return "anonymous"
  try {
    const rawUser = localStorage.getItem("preyt_user")
    if (rawUser) {
      const parsed = JSON.parse(rawUser)
      if (parsed?.id) return parsed.id
    }
  } catch (_) {}
  return "anonymous"
}

export function savePersistedAuditRecord(result: AnalysisResult, explicitUserId?: string): void {
  if (typeof window === "undefined") return
  try {
    const userId = explicitUserId || getActiveUserId()
    const storageKey = `preyt_audits_${userId}`
    const score = Number(result.data?.score ?? 70)
    
    const record: PersistedAuditRecord = {
      id: result.metadata?.analysis_id || `audit_${Date.now()}`,
      title: result.metadata?.title || "Untitled Video Package",
      score: Math.round(score),
      tier: score >= 85 ? "S" : score >= 75 ? "A" : score >= 60 ? "B" : "C",
      timestamp: Date.now(),
      status: score >= 75 ? "READY" : "NEEDS_IMPROVEMENT",
      userId
    }

    // 1. Isolated user cache in localStorage
    const existingRaw = localStorage.getItem(storageKey)
    const existing: PersistedAuditRecord[] = existingRaw ? JSON.parse(existingRaw) : []
    const updated = [record, ...existing.filter((item) => item.id !== record.id)].slice(0, 25)
    localStorage.setItem(storageKey, JSON.stringify(updated))

    // 2. Server-side persistence via authenticated history API (fire & forget)
    fetch("/api/creator/history", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(record)
    }).catch((err) => {
      console.warn("Server history save skipped:", err)
    })
  } catch (e) {
    console.warn("Could not save audit to storage:", e)
  }
}

export function getPersistedAudits(explicitUserId?: string): PersistedAuditRecord[] {
  if (typeof window === "undefined") return []
  try {
    const userId = explicitUserId || getActiveUserId()
    const storageKey = `preyt_audits_${userId}`
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    return []
  } catch (e) {
    console.warn("Could not read persisted audits:", e)
    return []
  }
}

export async function fetchServerAudits(explicitUserId?: string): Promise<PersistedAuditRecord[]> {
  if (typeof window === "undefined") return []
  try {
    const userId = explicitUserId || getActiveUserId()
    const res = await fetch("/api/creator/history?limit=10", {
      headers: getAuthHeaders(),
    })
    if (res.ok) {
      const data = await res.json()
      if (data.success && Array.isArray(data.audits)) {
        // Sync into user-scoped cache
        localStorage.setItem(`preyt_audits_${userId}`, JSON.stringify(data.audits))
        return data.audits
      }
    }
  } catch (err) {
    console.warn("Server audit history unavailable, using local cache:", err)
  }
  return getPersistedAudits(explicitUserId)
}
