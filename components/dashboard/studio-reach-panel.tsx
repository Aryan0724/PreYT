"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react"

interface ReachRow {
  videoId: string
  title: string
  impressions: number
  ctr: number
  views: number
  avgViewDurationSec?: number
  source: "csv" | "reporting_api"
  quadrant?:
    | "packaging_fix"
    | "distribution_or_hook"
    | "clickbait_mismatch"
    | "topic_pivot"
    | "winner"
  prescription?: {
    diagnosis: string
    action: string
    rewrittenTitle?: string
    thumbText?: string
  } | null
}

interface ReachSummary {
  totalVideos: number
  totalImpressions: number
  medianImpressions: number
  medianCtr: number
  avgCtrWeighted: number
  medianAvdSec: number
  counts: {
    packaging_fix: number
    distribution_or_hook: number
    clickbait_mismatch: number
    topic_pivot: number
    winner: number
  }
}

const QUADRANT_META: Record<
  string,
  { label: string; className: string; hint: string }
> = {
  packaging_fix: {
    label: "Packaging Fix",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    hint: "High impressions, low CTR",
  },
  clickbait_mismatch: {
    label: "Hook Mismatch",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    hint: "High CTR, low AVD",
  },
  distribution_or_hook: {
    label: "Widen Topic",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    hint: "Low impressions, high CTR",
  },
  winner: {
    label: "Winner",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hint: "High impressions, high CTR",
  },
  topic_pivot: {
    label: "Pivot Angle",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    hint: "Low impressions, low CTR",
  },
}

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return "—"
  const m = Math.floor(sec / 60)
  const s = Math.round(sec % 60)
  return `${m}:${String(s).padStart(2, "0")}`
}

export function StudioReachPanel() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [rows, setRows] = useState<ReachRow[]>([])
  const [summary, setSummary] = useState<ReachSummary | null>(null)
  const [overallSummary, setOverallSummary] = useState<string | null>(null)
  const [reporting, setReporting] = useState<{
    jobId: string | null
    hasRefreshToken: boolean
    lastSyncedAt: string | null
  }>({ jobId: null, hasRefreshToken: false, lastSyncedAt: null })
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [filterQuad, setFilterQuad] = useState<string>("all")
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/creator/studio-reach", {
        credentials: "include",
        cache: "no-store",
      })
      if (!res.ok) return
      const json = await res.json()
      setRows(Array.isArray(json.rows) ? json.rows : [])
      setSummary(json.summary || null)
      if (json.reporting) setReporting(json.reporting)
    } catch {
      // Guest / not signed in
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setErrorMsg(null)
    setStatusMsg(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      const res = await fetch("/api/creator/studio-reach", {
        method: "POST",
        credentials: "include",
        body: fd,
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || "Could not parse YouTube Studio CSV.")
        return
      }
      setRows(json.rows || [])
      setSummary(json.summary || null)
      setOverallSummary(json.overallSummary || null)
      setStatusMsg(
        `Imported ${json.importedCount} videos with real CTR & Impressions${json.aiPowered ? " + Gemini diagnoses." : "."}`
      )
    } catch {
      setErrorMsg("Network error uploading CSV.")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const handleReportingSync = async () => {
    setSyncing(true)
    setErrorMsg(null)
    setStatusMsg(null)
    try {
      const res = await fetch("/api/creator/studio-reach/sync-reporting", {
        method: "POST",
        credentials: "include",
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorMsg(json.error || "Reporting API sync failed.")
        return
      }
      if (!json.ready) {
        setStatusMsg(json.message || "Reporting API job created; waiting for first daily CSV from Google (24–48h).")
        setReporting((prev) => ({ ...prev, jobId: json.jobId || prev.jobId }))
        return
      }
      setRows(json.rows || [])
      setSummary(json.summary || null)
      setStatusMsg(`Synced ${json.syncedCount} videos from official YouTube Reporting API!`)
      setReporting((prev) => ({
        ...prev,
        jobId: json.jobId || prev.jobId,
        lastSyncedAt: new Date().toISOString(),
      }))
    } catch {
      setErrorMsg("Network error syncing Reporting API.")
    } finally {
      setSyncing(false)
    }
  }

  const handleConnectGoogleAnalytics = async () => {
    try {
      const res = await fetch("/api/auth/google/url?scope=youtube&redirect=/dashboard/channel", {
        credentials: "include",
      })
      const json = await res.json().catch(() => ({}))
      if (json.configured && json.url) {
        window.location.href = json.url
      } else {
        setErrorMsg(json.message || "Google OAuth credentials are not active.")
      }
    } catch {
      setErrorMsg("Could not initiate Google OAuth.")
    }
  }

  const handleClear = async () => {
    await fetch("/api/creator/studio-reach", { method: "DELETE", credentials: "include" }).catch(() => {})
    setRows([])
    setSummary(null)
    setOverallSummary(null)
    setStatusMsg(null)
  }

  const visibleRows =
    filterQuad === "all" ? rows : rows.filter((r) => r.quadrant === filterQuad)

  return (
    <section className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-bold text-slate-900">
              Real CTR &amp; Thumbnail Impressions Studio
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700">
              CSV Instant + Reporting API
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl">
            Stop guessing from views alone. Import your real YouTube Studio <strong>Impressions, CTR %, and AVD</strong> (instant) or enable automatic daily sync via YouTube Reporting API (<code>channel_reach_basic_a1</code>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{uploading ? "Diagnosing CSV..." : "Upload Studio CSV"}</span>
          </button>

          {reporting.hasRefreshToken ? (
            <button
              type="button"
              onClick={handleReportingSync}
              disabled={syncing}
              className="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "Syncing API..." : "Sync Reporting API"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConnectGoogleAnalytics}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Enable Auto-Sync (OAuth)</span>
            </button>
          )}

          {rows.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 cursor-pointer"
              title="Clear imported reach data"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Instructions / Reporting Job Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
        <span>
          <strong>Fastest path (15 sec):</strong> Open YouTube Studio → Analytics → Content → <em>See more</em> → <em>Export (CSV)</em> → upload <code>Table data.csv</code> above.
        </span>
        {reporting.jobId && (
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700">
            <CheckCircle2 className="w-3 h-3" />
            <span>Reporting Job Active ({reporting.jobId.slice(0, 8)}…)</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {overallSummary && (
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-800 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <strong className="text-blue-900">Gemini Reach Verdict: </strong>
            {overallSummary}
          </div>
        </div>
      )}

      {loading ? (
        <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
      ) : summary && rows.length > 0 ? (
        <div className="space-y-4">
          {/* 4-Quadrant Summary Filter Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <button
              type="button"
              onClick={() => setFilterQuad("all")}
              className={`p-3 rounded-xl border text-left cursor-pointer ${
                filterQuad === "all" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-slate-50 text-slate-800"
              }`}
            >
              <p className="text-[10px] font-bold uppercase opacity-75">Weighted CTR</p>
              <p className="text-lg font-black tabular-nums">{summary.avgCtrWeighted}%</p>
              <p className="text-[10px] opacity-75">{summary.totalImpressions.toLocaleString()} impr</p>
            </button>

            {(["packaging_fix", "clickbait_mismatch", "distribution_or_hook", "winner"] as const).map((q) => {
              const meta = QUADRANT_META[q]
              const count = summary.counts[q] || 0
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setFilterQuad(filterQuad === q ? "all" : q)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    filterQuad === q ? "ring-2 ring-blue-500 border-blue-500" : ""
                  } ${meta.className}`}
                >
                  <p className="text-[10px] font-bold uppercase">{meta.label}</p>
                  <p className="text-lg font-black tabular-nums">{count}</p>
                  <p className="text-[10px] opacity-80">{meta.hint}</p>
                </button>
              )
            })}
          </div>

          {/* Video-by-Video Real Reach Table */}
          <div className="space-y-2.5">
            {visibleRows.slice(0, 12).map((r) => {
              const meta = QUADRANT_META[r.quadrant || "topic_pivot"]
              return (
                <div
                  key={r.videoId}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.className}`}>
                          {meta.label}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {r.title}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono font-bold text-slate-700 shrink-0">
                      <span>{r.impressions.toLocaleString()} impr</span>
                      <span className={r.ctr < summary.medianCtr ? "text-rose-600" : "text-emerald-700"}>
                        {r.ctr}% CTR
                      </span>
                      <span>AVD {formatDuration(r.avgViewDurationSec)}</span>
                    </div>
                  </div>

                  {r.prescription && (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5 text-[11px]">
                      <p className="text-slate-800">
                        <strong>Diagnosis:</strong> {r.prescription.diagnosis}
                      </p>
                      <p className="text-slate-700">
                        <strong>Exact Change:</strong> {r.prescription.action}
                      </p>
                      {r.prescription.rewrittenTitle && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-emerald-800">
                              → &ldquo;{r.prescription.rewrittenTitle}&rdquo;
                            </span>
                            {r.prescription.thumbText && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[9px] font-bold">
                                THUMB: {r.prescription.thumbText}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(r.prescription!.rewrittenTitle!).catch(() => {})
                                setCopiedId(r.videoId)
                                window.setTimeout(() => setCopiedId(null), 1500)
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              {copiedId === r.videoId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedId === r.videoId ? "Copied" : "Copy"}</span>
                            </button>
                            <Link
                              href={`/dashboard/analyze?title=${encodeURIComponent(r.prescription.rewrittenTitle)}`}
                              className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
                            >
                              <span>Test Fix</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
          No real CTR &amp; Impressions data imported yet. Upload a YouTube Studio CSV above to classify every video and get exact Gemini prescriptions immediately.
        </div>
      )}
    </section>
  )
}
