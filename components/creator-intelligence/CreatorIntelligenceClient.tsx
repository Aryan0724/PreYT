"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Dna,
  Download,
  ExternalLink,
  Eye,
  Flame,
  Lightbulb,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import {
  clamp,
  formatCompact,
  scoreToGrade,
} from "@/lib/creator-intelligence/scoring"
import { analyzeThumbnailBatchInBrowser } from "@/lib/creator-intelligence/thumbnail-cv"
import type {
  CreatorIntelligenceReport,
  ThumbnailCvSummary,
} from "@/lib/creator-intelligence/types"
import {
  ChannelDnaRadar,
  ScoreRing,
  ViewsTrendChart,
} from "@/components/creator-intelligence/CreatorReportVisuals"

type TabKey =
  | "overview"
  | "dna"
  | "performance"
  | "competitors"
  | "opportunities"
  | "action"

const TABS: Array<{
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { key: "overview", label: "Overview", icon: Target },
  { key: "dna", label: "Channel DNA", icon: Dna },
  { key: "performance", label: "Performance", icon: BarChart3 },
  { key: "competitors", label: "Competitors", icon: Swords },
  { key: "opportunities", label: "Opportunities", icon: Lightbulb },
  { key: "action", label: "30-Day Plan", icon: Calendar },
]

const ANALYSIS_STEPS = [
  "Analyzing channel identity...",
  "Studying upload patterns...",
  "Evaluating video performance...",
  "Reading title & thumbnail signals...",
  "Benchmarking comparable peers...",
  "Surfacing growth opportunities...",
  "Building your Creator Scorecard...",
]

const EXAMPLE_CHANNELS = ["@veritasium", "@Fireship", "@mkbhd", "@CleoAbram"]

function scoreBadgeTone(score: number) {
  if (score >= 82) return "bg-emerald-50 text-emerald-700 border-emerald-200"
  if (score >= 65) return "bg-sky-50 text-sky-700 border-sky-200"
  if (score >= 50) return "bg-amber-50 text-amber-800 border-amber-200"
  return "bg-rose-50 text-rose-700 border-rose-200"
}

function scoreBarTone(score: number) {
  if (score >= 82) return "bg-emerald-500"
  if (score >= 65) return "bg-sky-500"
  if (score >= 50) return "bg-amber-500"
  return "bg-rose-500"
}

function scoreAccentLine(score: number) {
  if (score >= 82) return "from-emerald-500 to-teal-400"
  if (score >= 65) return "from-sky-500 to-indigo-400"
  if (score >= 50) return "from-amber-500 to-orange-400"
  return "from-rose-500 to-red-400"
}

function severityTone(severity: "critical" | "high" | "medium") {
  if (severity === "critical") return "bg-rose-100 text-rose-800 border-rose-200"
  if (severity === "high") return "bg-amber-100 text-amber-900 border-amber-200"
  return "bg-sky-100 text-sky-800 border-sky-200"
}

export function CreatorIntelligenceClient({
  initialReport = null,
  initialHandle,
  outreachMode = false,
  disableUrlSync = false,
}: {
  initialReport?: CreatorIntelligenceReport | null
  initialHandle?: string
  outreachMode?: boolean
  disableUrlSync?: boolean
}) {
  const [input, setInput] = useState(initialReport?.identity.handle || initialHandle || "")
  const [report, setReport] = useState<CreatorIntelligenceReport | null>(initialReport)
  const [activeTab, setActiveTab] = useState<TabKey>("overview")
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [stepLabel, setStepLabel] = useState("")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [statusNote, setStatusNote] = useState<string | null>(null)
  const [expandedFormula, setExpandedFormula] = useState<string | null>(null)
  const [formatFilter, setFormatFilter] = useState<"all" | "long" | "short">("all")
  const [cvSummary, setCvSummary] = useState<ThumbnailCvSummary | null>(null)
  const [cvLoading, setCvLoading] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedHookId, setCopiedHookId] = useState<string | null>(null)
  const [downloadingCard, setDownloadingCard] = useState(false)
  const autoRanRef = React.useRef(false)

  // Auto-run live analysis when a shared report URL hits a fresh serverless instance
  useEffect(() => {
    if (!initialReport && initialHandle && !autoRanRef.current) {
      autoRanRef.current = true
      runAnalysis(initialHandle, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialReport, initialHandle])

  // Real browser-side pixel CV scan on the target channel's thumbnails (zero storage, ToS safe)
  useEffect(() => {
    if (!report?.performance?.videos?.length) {
      setCvSummary(null)
      return
    }
    let cancelled = false
    setCvLoading(true)
    const urls = report.performance.videos
      .slice(0, 8)
      .map((v) => v.thumbnailUrl)
      .filter(Boolean)
    analyzeThumbnailBatchInBrowser(urls)
      .then((res) => {
        if (!cancelled) setCvSummary(res)
      })
      .catch(() => {
        if (!cancelled) setCvSummary(null)
      })
      .finally(() => {
        if (!cancelled) setCvLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [report?.id])

  // Overlay live pixel CV score onto Thumbnail Intelligence dimension without mutating server baseline
  const liveScorecard = useMemo(() => {
    if (!report) return null
    if (!cvSummary || cvSummary.sampleCount === 0) return report.scorecard

    const contrastPts = clamp((cvSummary.avgContrastRatio / 7) * 100)
    const safeCornerPts = clamp(100 - cvSummary.avgBottomRightClutter * 2.5)
    const edgeSweet =
      cvSummary.avgEdgeDensity >= 10 && cvSummary.avgEdgeDensity <= 32
        ? 92
        : clamp(100 - Math.abs(cvSummary.avgEdgeDensity - 21) * 3)
    const thumbScore = Math.round(
      clamp(
        contrastPts * 0.35 +
          safeCornerPts * 0.25 +
          edgeSweet * 0.2 +
          cvSummary.consistencyScore * 0.2
      )
    )

    const dimensions = report.scorecard.dimensions.map((d) =>
      d.key === "thumbnailIntelligence"
        ? {
            ...d,
            score: thumbScore,
            grade: scoreToGrade(thumbScore),
            summary: cvSummary.topVisualNote,
            dataAvailability: "measured" as const,
            metrics: [
              { label: "Avg Contrast", value: `${cvSummary.avgContrastRatio}:1` },
              { label: "Corner Safety", value: `${Math.round(safeCornerPts)}/100` },
              { label: "Consistency", value: `${cvSummary.consistencyScore}/100` },
              { label: "CTR Status", value: "Private" },
            ],
          }
        : d
    )
    const overallScore = Math.round(
      dimensions.reduce((sum, d) => sum + d.score * d.weight, 0) /
        dimensions.reduce((sum, d) => sum + d.weight, 0)
    )
    return {
      ...report.scorecard,
      overallScore,
      grade: scoreToGrade(overallScore),
      dimensions,
    }
  }, [report, cvSummary])

  const filteredVideos = useMemo(() => {
    if (!report) return []
    if (formatFilter === "all") return report.performance.videos
    return report.performance.videos.filter((v) => v.format === formatFilter)
  }, [report, formatFilter])

  const syncUrlToReport = (nextReport: CreatorIntelligenceReport) => {
    if (typeof window === "undefined" || disableUrlSync) return
    const handle = String(nextReport.identity?.handle || nextReport.slug)
    const targetPath = outreachMode
      ? `/report/${encodeURIComponent(handle)}`
      : `/creator-intelligence/${encodeURIComponent(nextReport.slug)}`
    window.history.replaceState(null, "", targetPath)
  }

  async function runAnalysis(rawHandle?: string, refresh = false) {
    const query = (rawHandle ?? input).trim()
    if (!query) {
      setErrorMsg("Enter a YouTube channel handle, username, or URL.")
      return
    }
    setInput(query)
    setErrorMsg(null)
    setStatusNote(null)
    setLoading(true)
    setCurrentStep(1)
    setStepLabel(ANALYSIS_STEPS[0])

    let gotComplete = false
    try {
      const res = await fetch("/api/creator-intelligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: query, refresh, stream: true }),
      })

      if (!res.ok || !res.body) {
        const json = await res.json().catch(() => null)
        setErrorMsg(json?.error || `Analysis request failed (HTTP ${res.status}).`)
        setLoading(false)
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() || ""

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed) continue
          try {
            const evt = JSON.parse(trimmed)
            if (evt.type === "progress") {
              setCurrentStep(Number(evt.step || 1))
              setStepLabel(String(evt.label || "Analyzing..."))
            } else if (evt.type === "complete" && evt.report) {
              gotComplete = true
              const nextReport = evt.report as CreatorIntelligenceReport
              setReport(nextReport)
              setActiveTab("overview")
              if (evt.staleWarning) setStatusNote(evt.staleWarning)
              syncUrlToReport(nextReport)
            } else if (evt.type === "error") {
              gotComplete = true
              setErrorMsg(String(evt.error || "Analysis failed."))
            }
          } catch (parseErr) {
            console.warn("[creator-intelligence] Stream parse skip:", (parseErr as Error)?.message)
          }
        }
      }

      if (!gotComplete && buffer.trim()) {
        try {
          const evt = JSON.parse(buffer.trim())
          if (evt.type === "complete" && evt.report) {
            gotComplete = true
            const nextReport = evt.report as CreatorIntelligenceReport
            setReport(nextReport)
            setActiveTab("overview")
            syncUrlToReport(nextReport)
          }
        } catch {}
      }

      if (!gotComplete) {
        throw new Error("Stream ended before completion")
      }
    } catch (streamErr) {
      if (gotComplete) return
      console.warn(
        "[creator-intelligence] Streaming failed, retrying via JSON:",
        (streamErr as Error)?.message
      )
      // Automatic non-streaming JSON fallback with one brief retry for transient network drops
      const maxFallbackAttempts = 2
      let lastFallbackErr: Error | null = null
      for (let attempt = 1; attempt <= maxFallbackAttempts; attempt++) {
        try {
          setCurrentStep(5)
          setStepLabel(attempt === 1 ? "Finalizing report..." : "Reconnecting to server...")
          if (attempt > 1) {
            await new Promise((r) => window.setTimeout(r, 1200))
          }
          const fallbackRes = await fetch("/api/creator-intelligence/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ input: query, refresh, stream: false }),
          })
          const json = await fallbackRes.json().catch(() => null)
          if (!fallbackRes.ok || !json?.report) {
            setErrorMsg(json?.error || `Could not complete analysis (HTTP ${fallbackRes.status}).`)
            return
          }
          const nextReport = json.report as CreatorIntelligenceReport
          setReport(nextReport)
          setActiveTab("overview")
          syncUrlToReport(nextReport)
          return
        } catch (fallbackErr) {
          lastFallbackErr = fallbackErr as Error
        }
      }
      const rawMsg = lastFallbackErr?.message || "network error"
      setErrorMsg(
        /failed to fetch|networkerror|load failed/i.test(rawMsg)
          ? "Could not reach the analysis API. Make sure you're online and the server is running, then click Analyze Channel again."
          : `Connection interrupted (${rawMsg}). Please retry.`
      )
    } finally {
      setLoading(false)
    }
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://preyt.integralgroups.in"
  const reportUrl = report
    ? outreachMode
      ? `${origin}/report/${encodeURIComponent(report.identity.handle)}`
      : `${origin}/creator-intelligence/${encodeURIComponent(report.slug)}`
    : ""
  const cardImgUrl = report
    ? `/api/creator-intelligence/card?id=${encodeURIComponent(report.id)}&theme=obsidian&page=1`
    : ""

  const handleCopyLink = () => {
    if (!reportUrl) return
    navigator.clipboard?.writeText(reportUrl).catch(() => {})
    setCopiedLink(true)
    window.setTimeout(() => setCopiedLink(false), 1800)
  }

  const handleDownloadCard = async () => {
    if (!cardImgUrl || !report) return
    setDownloadingCard(true)
    try {
      const res = await fetch(cardImgUrl)
      if (!res.ok) return
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = objectUrl
      a.download = `preyt-${report.slug}-scorecard.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(objectUrl)
    } catch {
      window.open(cardImgUrl, "_blank", "noopener,noreferrer")
    } finally {
      setDownloadingCard(false)
    }
  }

  const handleResetToSearch = () => {
    setReport(null)
    setErrorMsg(null)
    setStatusNote(null)
    setInput("")
    if (typeof window !== "undefined" && !outreachMode) {
      window.history.replaceState(null, "", "/creator-intelligence")
    }
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ── DECORATED PUBLIC SEARCH HERO ── */}
      {(!outreachMode || (!report && !loading)) && (
        <section
          className={`relative overflow-hidden rounded-[2rem] border border-neutral-200/90 bg-white shadow-[0_12px_48px_-24px_rgba(15,23,42,0.18)] ${
            report ? "p-5 sm:p-6" : "p-7 sm:p-12 lg:p-14"
          }`}
        >
          {/* Ambient Decorative Grid & Warm Glow */}
          <div className="pointer-events-none absolute inset-0 linear-grid opacity-60" />
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[340px] rounded-full bg-gradient-to-b from-red-500/[0.08] via-amber-400/[0.05] to-transparent blur-3xl" />

          <div className="relative z-10 space-y-6">
            {!report ? (
              <div className="max-w-3xl mx-auto text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-neutral-200 shadow-2xs text-neutral-800 text-[11px] font-mono font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span>Creator Intelligence</span>
                </div>
                <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-black tracking-tight text-neutral-950 leading-[1.05]">
                  Understand your channel.{" "}
                  <span className="bg-gradient-to-r from-red-600 via-rose-600 to-orange-500 bg-clip-text text-transparent">
                    See what to make next.
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl mx-auto">
                  Paste any YouTube handle or channel URL for a clear, honest breakdown of your
                  content DNA, breakout videos, comparable peers, and a 30-day growth plan.
                </p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 border border-red-200/70 text-red-700 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    <span>Analyze Another Channel</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetToSearch}
                  className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 cursor-pointer self-start sm:self-auto"
                >
                  Clear current report
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                runAnalysis()
              }}
              className={`${report ? "w-full" : "max-w-2xl mx-auto"} flex flex-col sm:flex-row gap-2.5`}
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="@handle, channel username, or youtube.com/@channel"
                  aria-label="YouTube channel handle or URL"
                  disabled={loading}
                  className="w-full h-13 pl-11 pr-4 rounded-2xl border border-neutral-300/90 bg-white text-sm font-medium text-neutral-950 placeholder:text-neutral-400 shadow-2xs focus:outline-none focus:ring-4 focus:ring-red-500/15 focus:border-red-500 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="h-13 px-7 rounded-2xl bg-neutral-950 hover:bg-red-600 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm hover:shadow-md shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{loading ? "Analyzing..." : "Analyze Channel"}</span>
              </button>
            </form>

            {!report && (
              <>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-500">
                  <span className="font-medium">Explore an example:</span>
                  {EXAMPLE_CHANNELS.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      disabled={loading}
                      onClick={() => runAnalysis(ex)}
                      className="px-3 py-1.5 rounded-full bg-white hover:bg-neutral-950 hover:text-white border border-neutral-200 hover:border-neutral-950 text-neutral-800 font-mono text-[11px] font-semibold cursor-pointer transition-all shadow-2xs"
                    >
                      {ex}
                    </button>
                  ))}
                </div>

                {/* Decorated 3-Card Preview Strip */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-neutral-200/70">
                  <div className="rounded-2xl border border-neutral-200/90 bg-white/90 p-5 space-y-2.5 shadow-2xs">
                    <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center">
                      <Dna className="w-4 h-4" />
                    </div>
                    <h2 className="text-sm font-extrabold text-neutral-950 tracking-tight">
                      8-Dimension Score &amp; DNA
                    </h2>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      See your Creator Archetype, radar signature, publishing cadence, title craft, and live thumbnail visual balance.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-neutral-200/90 bg-white/90 p-5 space-y-2.5 shadow-2xs">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <h2 className="text-sm font-extrabold text-neutral-950 tracking-tight">
                      Breakout vs. Baseline Audit
                    </h2>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Shorts and long-form uploads are scored separately against your true median so real outlier patterns stand out.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-neutral-200/90 bg-white/90 p-5 space-y-2.5 shadow-2xs">
                    <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
                      <Swords className="w-4 h-4" />
                    </div>
                    <h2 className="text-sm font-extrabold text-neutral-950 tracking-tight">
                      Peer Benchmarks &amp; Roadmap
                    </h2>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Compare normalized views per subscriber against similar-sized channels and leave with a focused 30-day plan.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-neutral-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Live public YouTube Data API
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Transparent scoring formulas
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    No fabricated CTR guesses
                  </span>
                </div>
              </>
            )}

            {errorMsg && (
              <div className="max-w-2xl mx-auto p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── STREAMING PROGRESS VIEW ── */}
      {loading && (
        <section className="relative overflow-hidden rounded-[2rem] border border-neutral-800 bg-[#090B10] text-white p-7 sm:p-10 space-y-6 shadow-xl">
          <div className="pointer-events-none absolute -top-20 right-10 w-72 h-72 rounded-full bg-red-600/15 blur-3xl" />
          <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-red-400">
                <Loader2 className="w-3 h-3 animate-spin" />
                Reading Live Channel Data
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {stepLabel}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-mono text-slate-200">
              Step {currentStep} of {ANALYSIS_STEPS.length}
            </span>
          </div>

          <div className="relative z-10 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-500 via-orange-400 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.max(8, (currentStep / ANALYSIS_STEPS.length) * 100)}%` }}
            />
          </div>

          <div className="relative z-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {ANALYSIS_STEPS.map((label, idx) => {
              const stepNum = idx + 1
              const done = currentStep > stepNum
              const active = currentStep === stepNum
              return (
                <div
                  key={label}
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
                    done
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : active
                      ? "bg-red-500/15 border-red-500/40 text-white"
                      : "bg-white/[0.03] border-white/10 text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : active ? (
                    <Loader2 className="w-3.5 h-3.5 text-red-400 animate-spin shrink-0" />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0" />
                  )}
                  <span className="truncate font-medium">{label}</span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ── COMPLETE PUBLIC REPORT ── */}
      {!loading && report && liveScorecard && (
        <div className="space-y-6">
          {(statusNote || report.aiStatusNote || report.confidenceNote) && (
            <div className="space-y-2">
              {statusNote && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  {statusNote}
                </div>
              )}
              {report.aiStatusNote && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  {report.aiStatusNote}
                </div>
              )}
              {report.confidenceNote && (
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                  <strong>Note on sample size:</strong> {report.confidenceNote}
                </div>
              )}
            </div>
          )}

          {/* EDITORIAL DARK REPORT HEADER */}
          <section className="relative rounded-[2rem] border border-neutral-800 bg-[#090B10] text-white overflow-hidden shadow-[0_24px_64px_-28px_rgba(9,11,16,0.65)]">
            {/* Ambient Lighting */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-red-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl" />

            {report.identity.bannerUrl && (
              <div className="h-28 sm:h-40 w-full overflow-hidden opacity-45 relative">
                <img
                  src={report.identity.bannerUrl}
                  alt={`${report.identity.title} channel banner`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/60 to-transparent" />
              </div>
            )}

            <div className="relative z-10 p-6 sm:p-8 lg:p-9 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                  {report.identity.avatarUrl ? (
                    <img
                      src={report.identity.avatarUrl}
                      alt={report.identity.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-4 ring-white/10 border border-white/25 shrink-0 shadow-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 ring-4 ring-white/10 flex items-center justify-center text-2xl font-black text-white shrink-0">
                      {report.identity.title.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white truncate">
                        {report.identity.title}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-500/25 to-orange-500/20 border border-red-400/40 text-red-200 text-[11px] font-bold uppercase tracking-wider">
                        {report.archetype.name}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300/80">
                      {report.identity.handle} · {report.identity.primaryNiche} ·{" "}
                      {report.identity.channelAgeLabel} old · {report.identity.uploadsPerMonth}{" "}
                      uploads/mo
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-300 max-w-2xl leading-relaxed">
                      {report.archetype.tagline}
                    </p>
                  </div>
                </div>

                {/* Animated Radial Score Dial */}
                <ScoreRing
                  score={liveScorecard.overallScore}
                  grade={liveScorecard.grade}
                  size={112}
                />
              </div>

              {/* Key Telemetry Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  { label: "Subscribers", value: formatCompact(report.identity.subscriberCount) },
                  { label: "Total Views", value: formatCompact(report.identity.totalViews) },
                  { label: "Median Views", value: formatCompact(report.identity.medianViews) },
                  { label: "Avg Views", value: formatCompact(report.identity.avgViews) },
                  { label: "Videos", value: report.identity.totalVideos.toLocaleString() },
                  {
                    label: "Format Split",
                    value: `${report.identity.longFormSharePct}%L / ${report.identity.shortsSharePct}%S`,
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 transition-colors"
                  >
                    <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                      {m.label}
                    </p>
                    <p className="text-base sm:text-lg font-black text-white mt-0.5 tabular-nums">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Minimal, Creator-Friendly Action Bar (Zero Outreach/Marketing Clutter) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    disabled={downloadingCard}
                    className="px-4 py-2 rounded-xl bg-white text-neutral-950 hover:bg-slate-200 disabled:opacity-60 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {downloadingCard ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>Save Summary Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {copiedLink ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedLink ? "Link Copied" : "Copy Link"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="hidden sm:inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {report.identity.uploadsAnalyzed} uploads analyzed
                  </span>
                  <button
                    type="button"
                    onClick={() => runAnalysis(report.identity.handle, true)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ── 6 INTERACTIVE TABS ── */}
          <nav
            aria-label="Report sections"
            className="flex overflow-x-auto gap-1.5 p-1.5 rounded-2xl bg-white/95 backdrop-blur border border-neutral-200 shadow-2xs"
          >
            {TABS.map((t) => {
              const Icon = t.icon
              const active = activeTab === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? "bg-neutral-950 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </nav>

          {/* ── TAB 1: OVERVIEW ── */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Surprise Insight Highlight */}
              <div className="relative overflow-hidden rounded-2xl border border-red-200/90 bg-gradient-to-r from-red-50 via-orange-50/60 to-amber-50/40 p-5 sm:p-6 flex items-start gap-3.5 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-700">
                    Key Pattern Spotted
                  </p>
                  <p className="text-sm sm:text-base font-bold text-neutral-950 mt-0.5 leading-snug">
                    {report.scorecard.surpriseInsight}
                  </p>
                </div>
              </div>

              {/* 8-Dimension Scorecard Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {liveScorecard.dimensions.map((d) => (
                  <div
                    key={d.key}
                    className="relative overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-4.5 flex flex-col justify-between gap-3 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all"
                  >
                    <div
                      className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${scoreAccentLine(
                        d.score
                      )}`}
                    />
                    <div className="space-y-2.5 pt-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold text-neutral-950">{d.label}</p>
                          <p className="text-[10px] text-neutral-400 font-mono">
                            {Math.round(d.weight * 100)}% weight · {d.dataAvailability}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-lg border text-xs font-black font-mono ${scoreBadgeTone(
                            d.score
                          )}`}
                        >
                          {d.score}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${scoreBarTone(
                            d.score
                          )}`}
                          style={{ width: `${Math.max(4, d.score)}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-neutral-600 leading-relaxed">{d.summary}</p>
                    </div>

                    <div className="space-y-2 pt-2.5 border-t border-neutral-100">
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-mono text-neutral-600">
                        {d.metrics.map((m) => (
                          <span key={m.label}>
                            <strong className="text-neutral-950">{m.value}</strong> {m.label}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedFormula(expandedFormula === d.key ? null : d.key)}
                        className="text-[10px] font-semibold text-neutral-500 hover:text-red-600 cursor-pointer transition-colors"
                      >
                        {expandedFormula === d.key ? "Hide formula" : "How is this calculated?"}
                      </button>
                      {expandedFormula === d.key && (
                        <p className="text-[10px] text-neutral-600 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 leading-relaxed">
                          {d.formula}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Strengths, Weaknesses & Priorities */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/70 to-white p-5 space-y-3 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> What&apos;s Working
                  </h3>
                  <ul className="space-y-2 text-xs text-neutral-800 leading-relaxed">
                    {report.scorecard.strengths.map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-b from-amber-50/70 to-white p-5 space-y-3 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" /> Friction Points
                  </h3>
                  <ul className="space-y-2 text-xs text-neutral-800 leading-relaxed">
                    {report.scorecard.weaknesses.map((w, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-b from-sky-50/70 to-white p-5 space-y-3 shadow-2xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-sky-600" /> Next Priorities
                  </h3>
                  <ul className="space-y-2 text-xs text-neutral-800 leading-relaxed">
                    {report.scorecard.priorities.map((p, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-sky-600 font-bold">{i + 1}.</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Biggest Growth Bottlenecks */}
              <section className="rounded-3xl border border-neutral-200/90 bg-white p-6 sm:p-7 space-y-5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-black text-neutral-950 flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-rose-600" />
                      <span>Biggest Growth Bottlenecks</span>
                    </h3>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Evidence-backed constraints currently limiting median views and repeat viewership.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {report.bottlenecks.map((b, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-4.5 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md border ${severityTone(
                              b.severity
                            )}`}
                          >
                            {b.severity}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400">#{i + 1}</span>
                        </div>
                        <h4 className="text-sm font-bold text-neutral-950">{b.title}</h4>
                        <p className="text-[11px] text-neutral-700 leading-relaxed">
                          <strong>Evidence:</strong> {b.evidence}
                        </p>
                        <p className="text-[11px] text-neutral-600 leading-relaxed">
                          <strong>Why it matters:</strong> {b.whyItMatters}
                        </p>
                      </div>
                      <p className="text-[11px] text-emerald-900 bg-emerald-50 border border-emerald-200/90 rounded-xl p-2.5 leading-relaxed">
                        <strong>Recommended fix:</strong> {b.solution}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Next Steps Quick Navigation Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("competitors")}
                  className="text-left rounded-2xl border border-neutral-200 bg-white hover:border-neutral-400 p-4 flex items-center justify-between gap-3 cursor-pointer transition-all shadow-2xs"
                >
                  <div>
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-400">
                      Peer Comparison
                    </p>
                    <p className="text-sm font-bold text-neutral-950 mt-0.5">
                      Rank #{report.competitors.targetPositionRank} of{" "}
                      {report.competitors.totalCompared} peers
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("opportunities")}
                  className="text-left rounded-2xl border border-neutral-200 bg-white hover:border-neutral-400 p-4 flex items-center justify-between gap-3 cursor-pointer transition-all shadow-2xs"
                >
                  <div>
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-400">
                      Content Ideas
                    </p>
                    <p className="text-sm font-bold text-neutral-950 mt-0.5">
                      {report.opportunities.length} tailored ideas ready
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("action")}
                  className="text-left rounded-2xl border border-neutral-200 bg-white hover:border-neutral-400 p-4 flex items-center justify-between gap-3 cursor-pointer transition-all shadow-2xs"
                >
                  <div>
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-400">
                      Execution Roadmap
                    </p>
                    <p className="text-sm font-bold text-neutral-950 mt-0.5">
                      View 4-week action plan
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* ── TAB 2: CHANNEL DNA ── */}
          {activeTab === "dna" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-3xl border border-neutral-200/90 bg-white p-6 flex flex-col items-center justify-center space-y-4 shadow-2xs">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-500">
                  Channel DNA Radar
                </h3>
                <ChannelDnaRadar
                  axes={liveScorecard.dimensions.map((d) => ({
                    label: d.shortLabel,
                    score: d.score,
                  }))}
                />
                <div className="text-center space-y-2">
                  <p className="text-base font-black text-neutral-950">{report.archetype.name}</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {report.archetype.signals.map((sig, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 text-[10px] font-medium"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-3xl border border-neutral-200/90 bg-white p-6 space-y-5 shadow-2xs">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                        Audience Appeal
                      </p>
                      <p className="text-sm text-neutral-800 mt-1 leading-relaxed">
                        {report.channelDna.audienceAppeal}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                        Content Personality
                      </p>
                      <p className="text-sm text-neutral-800 mt-1 leading-relaxed">
                        {report.channelDna.contentPersonality}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                        Typical Video Length
                      </p>
                      <p className="text-sm font-bold text-neutral-950 mt-1">
                        {report.channelDna.typicalVideoLength}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                        Strongest Publishing Format
                      </p>
                      <p className="text-sm font-bold text-neutral-950 mt-1">
                        {report.channelDna.strongestPublishingFormat}
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-100">
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Dominant Themes
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {report.channelDna.dominantThemes.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-neutral-950 text-white text-xs font-semibold"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Emotional Triggers
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {report.channelDna.emotionalTriggers.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-semibold"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Winning Title Patterns
                      </p>
                      <ul className="space-y-1 text-xs text-neutral-700">
                        {report.channelDna.winningTitlePatterns.map((t, i) => (
                          <li key={i}>• {t}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Winning Formats
                      </p>
                      <ul className="space-y-1 text-xs text-neutral-700">
                        {report.channelDna.winningFormats.map((t, i) => (
                          <li key={i}>• {t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Live Pixel Computer Vision Thumbnail Telemetry */}
                <div className="rounded-3xl border border-neutral-200/90 bg-white p-6 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-neutral-950">
                      Thumbnail Visual Balance (Live Scan)
                    </h4>
                    {cvLoading && <Loader2 className="w-4 h-4 animate-spin text-sky-600" />}
                  </div>
                  {cvSummary ? (
                    <div className="space-y-3">
                      <p className="text-xs text-neutral-700 leading-relaxed">
                        {cvSummary.topVisualNote}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                        <div className="p-3 rounded-xl bg-[#FAF9F6] border border-neutral-200">
                          <p className="text-[10px] font-mono text-neutral-500">Contrast</p>
                          <p className="text-sm font-black text-neutral-950">
                            {cvSummary.avgContrastRatio}:1
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#FAF9F6] border border-neutral-200">
                          <p className="text-[10px] font-mono text-neutral-500">Brightness</p>
                          <p className="text-sm font-black text-neutral-950">
                            {cvSummary.avgBrightness}%
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#FAF9F6] border border-neutral-200">
                          <p className="text-[10px] font-mono text-neutral-500">Corner Clutter</p>
                          <p className="text-sm font-black text-neutral-950">
                            {cvSummary.avgBottomRightClutter}%
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#FAF9F6] border border-neutral-200">
                          <p className="text-[10px] font-mono text-neutral-500">Consistency</p>
                          <p className="text-sm font-black text-neutral-950">
                            {cvSummary.consistencyScore}/100
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono uppercase text-neutral-500">
                          Dominant Palette:
                        </span>
                        {cvSummary.dominantPalette.map((hex) => (
                          <span
                            key={hex}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-neutral-200 bg-white text-[10px] font-mono"
                          >
                            <span
                              className="w-3 h-3 rounded-xs border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                            {hex}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500">{report.channelDna.thumbnailSummary}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 3: PERFORMANCE ── */}
          {activeTab === "performance" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-neutral-200/90 bg-white p-6 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-neutral-950">
                      Upload Views vs. Median Baseline
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Momentum:{" "}
                      <strong className="capitalize">
                        {report.performance.trendDirection.replace("_", " ")}
                      </strong>
                      {report.performance.momentumPct !== null
                        ? ` (${report.performance.momentumPct > 0 ? "+" : ""}${
                            report.performance.momentumPct
                          }% vs older uploads)`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 text-xs font-bold">
                    {(["all", "long", "short"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFormatFilter(f)}
                        className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                          formatFilter === f
                            ? "bg-white text-neutral-950 shadow-2xs"
                            : "text-neutral-500 hover:text-neutral-900"
                        }`}
                      >
                        {f === "all" ? "All" : f === "long" ? "Long-Form" : "Shorts"}
                      </button>
                    ))}
                  </div>
                </div>
                <ViewsTrendChart videos={filteredVideos} medianViews={report.identity.medianViews} />
              </div>

              {/* Breakout Videos */}
              <section className="space-y-3">
                <h3 className="text-lg font-black text-neutral-950 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  <span>Breakout Videos</span>
                </h3>
                <p className="text-xs text-neutral-500">
                  Observed correlations across title structure, topic, and format relative to this channel&apos;s baseline.
                </p>
                {report.performance.breakoutVideos.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-neutral-200 bg-white p-8 text-center text-xs text-neutral-500">
                    No uploads crossed the 2× breakout threshold in the analyzed sample yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {report.performance.breakoutVideos.map((v) => (
                      <div
                        key={v.videoId}
                        className="rounded-2xl border border-emerald-200/90 bg-white overflow-hidden flex flex-col shadow-2xs hover:shadow-md transition-shadow"
                      >
                        <div className="relative aspect-video bg-slate-900">
                          <img
                            src={v.thumbnailUrl}
                            alt={v.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-mono font-black shadow-sm">
                            {v.performanceMultiple}× MEDIAN
                          </span>
                          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
                            {v.durationFormatted}
                          </span>
                        </div>
                        <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <h4 className="text-sm font-bold text-neutral-950 line-clamp-2">
                              {v.title}
                            </h4>
                            <p className="text-[11px] font-mono text-neutral-500">
                              {formatCompact(v.views)} views ·{" "}
                              {v.format === "short" ? "Short" : "Long-form"} · {v.titleStructure}
                            </p>
                            <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                              Performed <strong>{v.performanceMultiple}×</strong> above typical
                              upload.
                            </p>
                            {v.reasons && v.reasons.length > 0 && (
                              <ul className="space-y-1 text-[11px] text-neutral-600">
                                {v.reasons.map((r, i) => (
                                  <li key={i}>• {r}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <a
                            href={`https://www.youtube.com/watch?v=${v.videoId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-sky-700 hover:underline inline-flex items-center gap-1 pt-2"
                          >
                            <span>Watch on YouTube</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Underperforming Videos */}
              {report.performance.underperformingVideos.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-lg font-black text-neutral-950 flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-amber-600" />
                    <span>Underperforming Uploads</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {report.performance.underperformingVideos.map((v) => (
                      <div
                        key={v.videoId}
                        className="rounded-2xl border border-amber-200/80 bg-white p-3.5 flex gap-3 shadow-2xs"
                      >
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="w-28 aspect-video rounded-lg object-cover border border-neutral-200 shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-mono text-[10px] font-bold">
                            {v.performanceMultiple}× median · {formatCompact(v.views)} views
                          </span>
                          <p className="text-xs font-bold text-neutral-950 line-clamp-2">
                            {v.title}
                          </p>
                          {v.reasons?.[0] && (
                            <p className="text-[11px] text-neutral-600 leading-snug">
                              {v.reasons[0]}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ── TAB 4: COMPETITORS ── */}
          {activeTab === "competitors" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-neutral-200/90 bg-white p-6 space-y-5 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-neutral-950">Comparable Peer Set</h3>
                    <p className="text-xs text-neutral-500 max-w-2xl mt-0.5">
                      {report.competitors.selectionCriteria}
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-neutral-950 text-white text-xs font-mono font-bold">
                    Rank #{report.competitors.targetPositionRank} of{" "}
                    {report.competitors.totalCompared} (Views/Sub)
                  </span>
                </div>

                {report.competitors.list.length === 0 ? (
                  <p className="text-xs text-neutral-500 p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                    No closely sized public competitors were returned for this channel&apos;s
                    current niche search.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {report.competitors.list.map((c) => (
                        <div
                          key={c.channelId}
                          className="rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-4 space-y-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            {c.avatarUrl ? (
                              <img
                                src={c.avatarUrl}
                                alt={c.title}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-full object-cover border border-neutral-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-neutral-800 text-white flex items-center justify-center text-sm font-bold">
                                {c.title.charAt(0)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-neutral-950 truncate">
                                {c.title}
                              </p>
                              <p className="text-[10px] text-neutral-500 truncate">
                                {formatCompact(c.subscriberCount)} subs
                              </p>
                            </div>
                          </div>
                          <p className="text-[10px] text-neutral-500 leading-snug">
                            {c.relevanceReason}
                          </p>
                          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                            <span className="px-2 py-1 rounded-lg bg-white border border-neutral-200">
                              Med: <strong>{formatCompact(c.medianViews)}</strong>
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-white border border-neutral-200">
                              V/S: <strong>{(c.medianViewsPerSub * 100).toFixed(1)}%</strong>
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-white border border-neutral-200">
                              {c.uploadsPerMonth}/mo
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-white border border-neutral-200">
                              {c.breakoutRate}% ≥2×
                            </span>
                          </div>
                          {c.topVideo && (
                            <a
                              href={`https://www.youtube.com/watch?v=${c.topVideo.videoId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-[10px] text-sky-700 hover:underline line-clamp-1"
                            >
                              Top: {c.topVideo.title} ({formatCompact(c.topVideo.views)})
                            </a>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="overflow-x-auto border border-neutral-200 rounded-2xl">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-neutral-50 text-neutral-500 font-mono uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Channel</th>
                            <th className="p-3">Subscribers</th>
                            <th className="p-3">Median Views</th>
                            <th className="p-3">Views / Sub</th>
                            <th className="p-3">Uploads / Mo</th>
                            <th className="p-3">Breakout %</th>
                            <th className="p-3">Avg Title</th>
                            <th className="p-3">Shorts %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200 font-mono">
                          <tr className="bg-red-50/50 font-bold text-neutral-950">
                            <td className="p-3 font-sans">{report.identity.title} (Target)</td>
                            <td className="p-3">{formatCompact(report.identity.subscriberCount)}</td>
                            <td className="p-3">{formatCompact(report.identity.medianViews)}</td>
                            <td className="p-3">
                              {(report.competitors.targetNormalizedViewsPerSub * 100).toFixed(1)}%
                            </td>
                            <td className="p-3">{report.identity.uploadsPerMonth}</td>
                            <td className="p-3">{report.performance.breakoutFrequencyPct}%</td>
                            <td className="p-3">{report.performance.avgTitleLength}c</td>
                            <td className="p-3">{report.identity.shortsSharePct}%</td>
                          </tr>
                          {report.competitors.list.map((c) => (
                            <tr key={c.channelId} className="text-neutral-700">
                              <td className="p-3 font-sans font-semibold text-neutral-900">
                                {c.title}
                              </td>
                              <td className="p-3">{formatCompact(c.subscriberCount)}</td>
                              <td className="p-3">{formatCompact(c.medianViews)}</td>
                              <td className="p-3">
                                {(c.medianViewsPerSub * 100).toFixed(1)}%
                              </td>
                              <td className="p-3">{c.uploadsPerMonth}</td>
                              <td className="p-3">{c.breakoutRate}%</td>
                              <td className="p-3">{c.avgTitleLength}c</td>
                              <td className="p-3">{c.shortsSharePct}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              <section className="rounded-3xl border border-rose-200/80 bg-white p-6 space-y-4 shadow-2xs">
                <div>
                  <h3 className="text-xl font-black text-neutral-950">
                    Where Comparable Channels Pull Ahead
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Specific advantages backed by normalized topic-cluster and upload evidence.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {report.competitors.whyOutperforming.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-rose-200/70 bg-rose-50/35 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-rose-700">
                          {item.competitorName}
                        </span>
                        {item.metricComparison && (
                          <span className="px-2 py-0.5 rounded-md bg-white border border-rose-200 text-[10px] font-mono font-bold text-rose-900">
                            {item.metricComparison}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-neutral-950">{item.title}</h4>
                      <p className="text-xs text-neutral-700 leading-relaxed">{item.evidence}</p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-3xl border border-neutral-200/90 bg-white p-6 space-y-3 shadow-2xs">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-950">
                    Peer Winning Strategies
                  </h3>
                  <ul className="space-y-2 text-xs text-neutral-700 leading-relaxed">
                    {(report.competitors.winningStrategies.length > 0
                      ? report.competitors.winningStrategies
                      : report.competitors.list.map(
                          (c) =>
                            `${c.title} focuses on ${c.topTopics.slice(0, 3).join(", ")} with ${
                              c.topTitlePatterns[0] || "consistent"
                            } titles.`
                        )
                    ).map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-red-600 font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl border border-emerald-200/90 bg-emerald-50/40 p-6 space-y-3 shadow-2xs">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-900">
                    How To Stand Out
                  </h3>
                  <ul className="space-y-2 text-xs text-neutral-800 leading-relaxed">
                    {(report.competitors.howToBeatThem.length > 0
                      ? report.competitors.howToBeatThem
                      : report.opportunities
                          .slice(0, 4)
                          .map((o) => `Publish "${o.title}" (${o.recommendedFormat}).`)
                    ).map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-emerald-700 font-bold">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: GROWTH OPPORTUNITIES ── */}
          {activeTab === "opportunities" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-neutral-950">
                  Untapped Content Opportunities
                </h3>
                <p className="text-xs text-neutral-500">
                  Relative opportunity scores derived from peer gaps and breakout signals — not guaranteed view predictions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.opportunities.map((o, i) => (
                  <div
                    key={i}
                    className="rounded-3xl border border-neutral-200/90 bg-white p-5 sm:p-6 space-y-3 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 text-[10px] font-mono font-bold uppercase">
                          {o.recommendedFormat}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold">
                          Est. Opportunity {o.opportunityScore}/100
                        </span>
                      </div>
                      <h4 className="text-base font-black text-neutral-950">{o.title}</h4>
                      <p className="text-[11px] font-mono text-neutral-500">
                        {o.title.length} chars · Mobile-safe ({o.title.length <= 52 ? "Pass" : "Trim"})
                      </p>
                      <div className="p-3.5 rounded-2xl bg-[#090B10] text-white space-y-1">
                        <span className="text-[10px] font-mono uppercase text-amber-300 font-bold">
                          Thumbnail Text: {o.thumbText}
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {o.thumbnailConcept}
                        </p>
                      </div>
                      {o.openingHook && (
                        <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-neutral-200 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold uppercase text-neutral-500">
                              Opening Spoken Hook
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(o.openingHook).catch(() => {})
                                setCopiedHookId(`opp_${i}`)
                                window.setTimeout(() => setCopiedHookId(null), 1500)
                              }}
                              className="text-[10px] font-semibold text-sky-700 cursor-pointer hover:underline"
                            >
                              {copiedHookId === `opp_${i}` ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <p className="text-xs text-neutral-800 italic leading-relaxed">
                            &ldquo;{o.openingHook}&rdquo;
                          </p>
                        </div>
                      )}
                      <p className="text-xs text-neutral-700">
                        <strong>Why it fits:</strong> {o.whyItFits}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        <strong>Evidence:</strong> {o.evidence}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-neutral-100">
                      <Link
                        href={`/dashboard/analyze?title=${encodeURIComponent(o.title)}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
                      >
                        <span>Test this draft in Packaging Audit</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── TAB 6: 30-DAY ACTION PLAN ── */}
          {activeTab === "action" && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-neutral-200/90 bg-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div>
                  <h3 className="text-lg font-black text-neutral-950">30-Day Creator Action Plan</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">{report.actionPlan.disclaimer}</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold">
                  Cadence: {report.actionPlan.recommendedCadence}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.actionPlan.weeks.map((w) => (
                  <div
                    key={w.week}
                    className="rounded-3xl border border-neutral-200/90 bg-white p-5 sm:p-6 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-neutral-950 text-white text-[10px] font-mono font-bold uppercase">
                        Week {w.week}
                      </span>
                    </div>
                    <h4 className="text-base font-black text-neutral-950">{w.theme}</h4>
                    <p className="text-xs text-neutral-600 leading-relaxed">{w.goal}</p>
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-mono font-bold uppercase text-neutral-400">
                        Action Steps
                      </p>
                      <ul className="space-y-1.5 text-xs text-neutral-800">
                        {w.tasks.map((t, i) => (
                          <li key={i} className="flex gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {w.experiments.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-950">
                        <strong>Experiment:</strong> {w.experiments[0]}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {w.kpis.map((k, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 text-[10px] font-mono"
                        >
                          KPI: {k}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DATA TRANSPARENCY NOTE */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-4 text-[11px] text-neutral-500">
            <strong className="text-neutral-700">Data transparency:</strong>{" "}
            {report.privateMetricsNote}
          </div>

          {/* TASTEFUL PRODUCT CTA (hidden on shared report-only links) */}
          {!outreachMode && (
            <section className="relative overflow-hidden rounded-[2rem] bg-[#090B10] border border-neutral-800 text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="pointer-events-none absolute right-0 top-0 w-72 h-72 rounded-full bg-red-600/15 blur-3xl" />
              <div className="relative z-10 space-y-2 max-w-xl">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-400">
                  Pre-Upload Packaging Check
                </span>
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Test your next title &amp; thumbnail before hitting publish.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Pair this channel diagnostic with PreYT&apos;s pre-upload Packaging Audit and mobile YouTube feed preview.
                </p>
              </div>
              <Link
                href="/signup"
                className="relative z-10 px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 shrink-0 transition-colors shadow-lg"
              >
                <span>Try PreYT Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
