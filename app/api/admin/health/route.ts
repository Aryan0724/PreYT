import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { requireAdminSession } from "@/lib/server/admin-auth"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { getCmsStorageMetadata } from "@/lib/server/cms-store"
import { getAllFeedbackAsync } from "@/lib/server/feedback-store"
import { getAllRegisteredUsers } from "@/lib/server/user-store"
import { getVisitorTelemetrySummary } from "@/lib/server/visitor-store"
import { getDailyQuotaStatus } from "@/lib/server/youtube-api-guard"
import { getAllSuggestions } from "@/lib/suggestions-data"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function checkStorageFile(filePath: string) {
  try {
    if (fs.existsSync(filePath)) {
      const stat = fs.statSync(filePath)
      return {
        exists: true,
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
        path: filePath,
      }
    }
  } catch {}
  return { exists: false, sizeBytes: 0, updatedAt: null, path: filePath }
}

async function probePythonBackend() {
  const rawConfigured = (process.env.BACKEND_INTERNAL_URL || process.env.PYTHON_BACKEND_URL || "").trim()
  const configuredUrl = rawConfigured.includes("62.72.13.149") ? "" : rawConfigured
  const isVercel = Boolean(process.env.VERCEL || process.env.NEXT_PUBLIC_VERCEL_ENV)
  const fallbackBase = getBackendBaseUrl()
  const candidates = Array.from(
    new Set(
      (isVercel
        ? [configuredUrl]
        : [
            configuredUrl,
            "http://preyt_backend:8000",
            "http://127.0.0.1:8005",
            "http://127.0.0.1:8000",
            fallbackBase !== "https://preyt-ml-engine.loca.lt" ? fallbackBase : "",
          ]
      )
        .map((u) => u.replace(/\/$/, ""))
        .filter((u) => u && !u.includes("62.72.13.149"))
    )
  )

  for (const baseUrl of candidates) {
    const started = Date.now()
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 1800)
      const res = await fetch(`${baseUrl}/admin/system-health`, {
        method: "GET",
        headers: getBackendHeaders(),
        signal: controller.signal,
      })
      clearTimeout(timer)
      const latencyMs = Date.now() - started
      if (res.ok) {
        const details = await res.json().catch(() => null)
        return {
          reachable: true,
          statusCode: res.status,
          latencyMs,
          url: baseUrl,
          details,
          error: null,
        }
      }
    } catch (err) {
      console.warn(`[admin/health] Probe timeout/unreachable for ${baseUrl}:`, err instanceof Error ? err.message : err)
    }
  }

  return {
    reachable: false,
    statusCode: 0,
    latencyMs: 0,
    url: configuredUrl || "Next.js Native Mode (Optional Python Sidecar Idle)",
    details: null,
    error: "Idle · Running on Native Next.js + YouTube API v3",
  }
}

export async function GET(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const backendProbe = await probePythonBackend()
  const quota = getDailyQuotaStatus()

  const backendUrl = backendProbe.url

  const users = getAllRegisteredUsers()
  const visitorSummary = getVisitorTelemetrySummary()
  const feedbackState = await getAllFeedbackAsync()
  const feedback = feedbackState.items
  const suggestions = getAllSuggestions()
  const cmsMeta = getCmsStorageMetadata()
  const storageDir = path.join(process.cwd(), "backend", "storage")

  const envFlags = {
    youtubeApiKeyConfigured: Boolean(process.env.YOUTUBE_API_KEY),
    geminiApiKeyConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY),
    googleOAuthConfigured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    nextAuthSecretConfigured: Boolean(process.env.NEXTAUTH_SECRET),
    smtpConfigured: Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER)),
    nodeEnv: process.env.NODE_ENV || "development",
    uptimeSeconds: Math.round(process.uptime()),
  }

  return NextResponse.json({
    status: backendProbe.reachable ? "healthy" : "degraded_nextjs_active",
    checkedAt: new Date().toISOString(),
    runtime: {
      frontendFramework: "Next.js App Router (Node.js)",
      backendUrl,
      backendReachable: backendProbe.reachable,
      backendLatencyMs: backendProbe.latencyMs,
      backendStatusCode: backendProbe.statusCode,
      backendError: backendProbe.error,
      backendDetails: backendProbe.details,
    },
    integrations: envFlags,
    youtubeQuota: quota,
    storage: {
      cms: cmsMeta,
      users: {
        ...checkStorageFile(path.join(storageDir, "registered_users.json")),
        count: users.length,
      },
      visitors: {
        ...checkStorageFile(path.join(storageDir, "visitor_events.json")),
        count: visitorSummary.total_visits || 0,
      },
      feedback: {
        ...checkStorageFile(path.join(storageDir, "creator_feedback.json")),
        backend: feedbackState.backend,
        count: feedback.length,
      },
      suggestions: {
        ...checkStorageFile(path.join(storageDir, "suggestions.json")),
        count: suggestions.length,
      },
    },
  })
}
