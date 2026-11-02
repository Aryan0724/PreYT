/**
 * lib/api/analysis.ts
 *
 * Client-side API wrapper for the PreYT analysis pipeline.
 */

import { AnalysisResult, TopicIntelligence } from "@/lib/types/analysis"
import { getAuthHeaders } from "@/lib/api/auth"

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
  const formData = new FormData()
  formData.append("thumbnail", params.thumbnail)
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

  const result: AnalysisResult = await response.json()
  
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
    headers: authHeaders
  })

  if (!res.ok) {
    throw new Error("Failed to load topic intelligence")
  }

  return res.json()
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
}

export function savePersistedAuditRecord(result: AnalysisResult): void {
  if (typeof window === "undefined") return
  try {
    const key = "preyt_persisted_audits"
    const score = Number(result.predictions?.score ?? result.predictions?.ctr ?? 70)
    const record: PersistedAuditRecord = {
      id: result.metadata?.analysis_id || `audit_${Date.now()}`,
      title: result.metadata?.video_title || "Untitled Video Package",
      score: Math.round(score),
      tier: score >= 85 ? "S" : score >= 75 ? "A" : score >= 60 ? "B" : "C",
      timestamp: Date.now(),
      status: score >= 75 ? "READY" : "NEEDS_IMPROVEMENT"
    }

    const existingRaw = localStorage.getItem(key)
    const existing: PersistedAuditRecord[] = existingRaw ? JSON.parse(existingRaw) : []
    const updated = [record, ...existing.filter((item) => item.id !== record.id)].slice(0, 25)
    localStorage.setItem(key, JSON.stringify(updated))
  } catch (e) {
    console.warn("Could not save audit to localStorage:", e)
  }
}

export function getPersistedAudits(): PersistedAuditRecord[] {
  if (typeof window === "undefined") return []
  try {
    const key = "preyt_persisted_audits"
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    const legacyRaw = localStorage.getItem("preyt_recent_analyses")
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw)
      if (Array.isArray(legacyParsed) && legacyParsed.length > 0) return legacyParsed
    }
    return []
  } catch (e) {
    return []
  }
}
