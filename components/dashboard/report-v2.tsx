"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  RefreshCw,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Sun,
  TrendingUp,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FeedSimulator } from "@/components/dashboard/feed-simulator"
import { OriginalityCard } from "@/components/dashboard/originality-card"
import { TopicIntelligenceView } from "@/components/dashboard/topic-intelligence-view"
import { SeverityChecklist } from "@/components/dashboard/severity-checklist"
import { OutcomeTracker } from "@/components/dashboard/outcome-tracker"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { ExpandableEvidence } from "@/components/dashboard/expandable-evidence"
import { DescriptionSeoCard } from "@/components/dashboard/description-seo-card"
import { ReportChat, type ReportChatContext } from "@/components/dashboard/report-chat"
import { diagnoseTitleIssues } from "@/lib/packaging-suggestions"
import {
  MOBILE_TITLE_LIMIT,
  buildExportPackageText,
  buildReportFixes,
  computeCompetitorOutliers,
  computeVerdictState,
  extractReportKeywords,
  formatCompactViews,
  getGroundedThumbTextIdeas,
  getGroundedTitleAlternatives,
  type FixId,
  type ReportFix,
} from "@/lib/report-v2"
import type { AnalysisResult } from "@/lib/types/analysis"

type DetailTab = "title" | "thumbnail" | "niche" | "metadata"

interface FeedPreviewVideo {
  id: string
  title: string
  channel: string
  views: string
  timeAgo: string
  duration: string
  thumbnail: string
}

export interface ReportV2Props {
  result: AnalysisResult
  thumbnailUrl: string | null
  initialTitle: string
  category: string
  region: string
  onReset: () => void
  onTitleChange?: (nextTitle: string) => void
}

function useAnimatedNumber(target: number): number {
  const [shown, setShown] = useState(target)
  const prevRef = useRef(target)

  useEffect(() => {
    const from = prevRef.current
    if (from === target) return
    prevRef.current = target
    const start = performance.now()
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 400)
      setShown(Math.round(from + (target - from) * p))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target])

  return shown
}

export function ReportV2({
  result,
  thumbnailUrl,
  initialTitle,
  category,
  region,
  onReset,
  onTitleChange,
}: ReportV2Props) {
  const data = result.data
  const originalTitle = (initialTitle || result.metadata.title || "").trim()

  // Live editable package state (so "Apply fix" updates banner, score, feed, and export immediately)
  const [applied, setApplied] = useState<Partial<Record<FixId, boolean>>>({})
  const [currentTitle, setCurrentTitle] = useState(originalTitle)
  const [appliedThumbText, setAppliedThumbText] = useState<string>("")
  const [appliedOpeningLine, setAppliedOpeningLine] = useState<string>("")

  // UI controls
  const [device, setDevice] = useState<"desk" | "phone">("desk")
  const [feedTheme, setFeedTheme] = useState<"dark" | "light">("dark")
  const [showTimerZone, setShowTimerZone] = useState(true)
  const [showFullFeed, setShowFullFeed] = useState(false)
  const [activeTab, setActiveTab] = useState<DetailTab>("title")
  const [toast, setToast] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // Chat state
  const [chatOpen, setChatOpen] = useState(false)
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null)
  const promptCounter = useRef(0)

  // Live feed-sim fallback when competitor_map isn't present (e.g., offline sample demo)
  const [feedRivals, setFeedRivals] = useState<FeedPreviewVideo[]>([])

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 2200)
  }

  // Canonical fixes built from original report (so applied cards stay visible as "Fixed")
  const fixes: ReportFix[] = useMemo(
    () => buildReportFixes(originalTitle, result),
    [originalTitle, result]
  )

  const verdict = useMemo(
    () => computeVerdictState(data.score, fixes, applied),
    [data.score, fixes, applied]
  )
  const animatedScore = useAnimatedNumber(verdict.score)

  const reportKeywords = useMemo(
    () => extractReportKeywords(originalTitle, data),
    [originalTitle, data]
  )

  const titleAlts = useMemo(
    () => getGroundedTitleAlternatives(originalTitle, data),
    [originalTitle, data]
  )

  const titleDiagnostics = useMemo(
    () => diagnoseTitleIssues(currentTitle),
    [currentTitle]
  )

  const thumbTextIdeas = useMemo(
    () => getGroundedThumbTextIdeas(originalTitle, data),
    [originalTitle, data]
  )

  const outliers = useMemo(
    () => computeCompetitorOutliers(data.master_report?.competitor_map, 5),
    [data.master_report?.competitor_map]
  )

  // Load real YouTube feed rivals when competitor_map has fewer than 2 items
  useEffect(() => {
    if ((data.master_report?.competitor_map?.competitors?.length || 0) >= 2) return
    let active = true
    const params = new URLSearchParams({
      title: originalTitle,
      niche: category || "General",
      region: region || "IN",
      limit: "4",
    })
    fetch(`/api/creator/feed-sim?${params.toString()}`, {
      cache: "no-store",
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: any) => {
        if (!active) return
        const vids = Array.isArray(json?.data?.videos) ? json.data.videos : []
        setFeedRivals(
          vids.slice(0, 4).map((v: any) => ({
            id: String(v.id || Math.random()),
            title: String(v.title || ""),
            channel: String(v.channel || "Creator"),
            views: String(v.views || "Recent"),
            timeAgo: String(v.timeAgo || "Recent"),
            duration: String(v.duration || "12:00"),
            thumbnail: String(v.thumbnail || ""),
          }))
        )
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [originalTitle, category, region, data.master_report?.competitor_map])

  const previewRivals: FeedPreviewVideo[] = useMemo(() => {
    const mapped = (data.master_report?.competitor_map?.competitors || []).slice(0, 2)
    if (mapped.length >= 2) {
      return mapped.map((c) => ({
        id: c.video_id,
        title: c.title,
        channel: c.channel_name,
        views: `${formatCompactViews(c.video_views)} views`,
        timeAgo: c.published_at ? new Date(c.published_at).toLocaleDateString() : "Recent",
        duration: "14:20",
        thumbnail: c.thumbnail_url,
      }))
    }
    return feedRivals.slice(0, 2)
  }, [data.master_report?.competitor_map, feedRivals])

  const applyTitleValue = (nextTitle: string) => {
    setCurrentTitle(nextTitle)
    setApplied((prev) => ({ ...prev, title: true }))
    onTitleChange?.(nextTitle)
    notify(`Title updated (${nextTitle.length} chars)`)
  }

  const handleApplyFix = (fix: ReportFix) => {
    if (fix.id === "title") {
      applyTitleValue(fix.after)
      return
    }
    if (fix.id === "hook") {
      setAppliedOpeningLine(fix.after)
      setApplied((prev) => ({ ...prev, hook: true }))
      notify("Opening line applied to export package")
      return
    }
    if (fix.id === "thumbnail") {
      if (fix.after.split(/\s+/).length <= 5) {
        setAppliedThumbText(fix.after)
      }
      setApplied((prev) => ({ ...prev, thumbnail: true }))
      notify("Thumbnail fix marked applied")
    }
  }

  const handleResetFixes = () => {
    setApplied({})
    setCurrentTitle(originalTitle)
    setAppliedThumbText("")
    setAppliedOpeningLine("")
    onTitleChange?.(originalTitle)
    notify("Draft restored to original")
  }

  const askWhy = (fix: ReportFix) => {
    promptCounter.current += 1
    setChatOpen(true)
    setQueuedPrompt({
      id: promptCounter.current,
      text: `Why is "${fix.heading}" flagged as a ${fix.severity} in this report, and what should I change first?`,
    })
  }

  const copyText = (value: string, key: string, label = "Copied") => {
    if (typeof navigator === "undefined") return
    navigator.clipboard?.writeText(value)
    setCopiedKey(key)
    notify(label)
    window.setTimeout(() => setCopiedKey(null), 1600)
  }

  const handleExport = () => {
    const pkg = buildExportPackageText({
      title: currentTitle,
      thumbText: appliedThumbText || thumbTextIdeas[0],
      openingHook:
        appliedOpeningLine || data.transcript_promise_audit?.rewritten_opening_hook,
      descriptionSeo: data.master_report?.description_seo,
    })
    if (typeof navigator !== "undefined") {
      navigator.clipboard?.writeText(pkg).catch(() => {})
    }
    try {
      const blob = new Blob([pkg], { type: "text/plain;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `preyt-package-${result.metadata.analysis_id.slice(0, 8)}.txt`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      // Clipboard copy already succeeded
    }
    notify("Upload package copied & downloaded")
  }

  const handleShare = () => {
    const summary = `PreYT Verdict: ${verdict.label} (${verdict.countLabel}) · Score ${verdict.score}/100\nTitle: ${currentTitle}`
    copyText(summary, "share", "Report summary copied")
  }

  // Banner color styling
  const bannerAccent =
    verdict.tone === "red"
      ? "border-l-rose-600"
      : verdict.tone === "amber"
      ? "border-l-amber-500"
      : "border-l-emerald-600"
  const verdictTextColor =
    verdict.tone === "red"
      ? "text-rose-600 dark:text-rose-400"
      : verdict.tone === "amber"
      ? "text-amber-600 dark:text-amber-400"
      : "text-emerald-600 dark:text-emerald-400"
  const countPillStyle =
    verdict.tone === "red"
      ? "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30"
      : verdict.tone === "amber"
      ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
      : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"

  // Live tags under user video in Feed Preview
  const titleStillCut = currentTitle.trim().length > MOBILE_TITLE_LIMIT
  const displayDraftTitle =
    device === "phone" && titleStillCut
      ? `${currentTitle.trim().slice(0, MOBILE_TITLE_LIMIT)}…`
      : currentTitle
  const activeIssueTags = [
    titleStillCut ? "title cut" : null,
    fixes.some((f) => f.id === "hook" && !applied.hook) ? "hook gap" : null,
    fixes.some((f) => f.id === "thumbnail" && !applied.thumbnail) ? "thumb fix" : null,
  ].filter(Boolean) as string[]

  // Promise audit fields
  const audit = data.transcript_promise_audit
  const matchedWords: string[] = Array.isArray(audit?.matched_keywords)
    ? audit.matched_keywords
    : []
  const missingWords: string[] = Array.isArray(audit?.missing_keywords)
    ? audit.missing_keywords
    : []
  const displayOpeningLine =
    appliedOpeningLine || audit?.rewritten_opening_hook || ""

  // Visual metrics for Thumbnail tab
  const factors = data.factors || {}
  const contrastRatio = Number(factors.wcag_contrast_ratio ?? 0)
  const brightness = Number(factors.brightness ?? 0)
  const safeZoneScore = Number(factors.timestamp_safe_score ?? 0)
  const mobileReadability = Number(factors.mobile_readability ?? 0)

  // Chat context grounded in live report state
  const chatContext: ReportChatContext = useMemo(
    () => ({
      title: currentTitle,
      score: verdict.score,
      verdictLabel: verdict.label,
      countLabel: verdict.countLabel,
      keywords: reportKeywords,
      fixes: fixes.map((f) => ({
        id: f.id,
        severity: f.severity,
        heading: f.heading,
        evidence: f.evidence,
        before: f.before,
        after: f.after,
        applied: Boolean(applied[f.id]),
      })),
      promiseAudit: audit
        ? {
            score: Number(audit.score || 0),
            bounceRisk: String(audit.bounce_risk || ""),
            verdict: String(audit.verdict || ""),
            matchedKeywords: matchedWords,
            missingKeywords: missingWords,
            hookAdvice: String(audit.hook_advice || ""),
            rewrittenOpeningHook: displayOpeningLine || undefined,
            deliveryTimeSec: audit.estimated_delivery_time_sec
              ? Number(audit.estimated_delivery_time_sec)
              : undefined,
          }
        : undefined,
      competitors: outliers
        ? {
            queryUsed: outliers.queryUsed,
            sampleSize: outliers.sampleSize,
            medianViews: outliers.medianViews,
            avgTitleLength: data.master_report?.competitor_map?.avg_title_length,
            pctWithNumbers: data.master_report?.competitor_map?.pct_with_numbers,
            pctWithQuestions: data.master_report?.competitor_map?.pct_with_questions,
            takeaway: data.master_report?.competitor_map?.takeaway,
            items: outliers.items.map((c) => ({
              title: c.title,
              channel: c.channel_name,
              views: c.video_views,
              viewsVsMedian: c.views_vs_median,
            })),
          }
        : undefined,
      visualMetrics: {
        contrastRatio: contrastRatio || undefined,
        brightness: brightness || undefined,
        mobileReadability: mobileReadability || undefined,
        timestampSafeScore: safeZoneScore || undefined,
      },
      weaknesses: (data.weaknesses || []).slice(0, 8),
      strengths: (data.strengths || []).slice(0, 8),
    }),
    [
      currentTitle,
      verdict,
      reportKeywords,
      fixes,
      applied,
      audit,
      matchedWords,
      missingWords,
      displayOpeningLine,
      outliers,
      data,
      contrastRatio,
      brightness,
      mobileReadability,
      safeZoneScore,
    ]
  )

  const anyApplied = Object.values(applied).some(Boolean)
  const isFeedDark = feedTheme === "dark"

  return (
    <div className="space-y-5 pb-20 animate-in fade-in slide-in-from-bottom-2">
      {/* Compact top navigation row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="outline"
          onClick={onReset}
          className="rounded-xl text-xs font-semibold h-9"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Audit Another Video
        </Button>

        <div className="flex items-center gap-2">
          {data.archetype?.name && (
            <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-muted text-muted-foreground border border-border">
              {data.archetype.name}
            </span>
          )}
          <span className="text-[11px] text-muted-foreground font-mono">
            #{result.metadata.analysis_id.slice(0, 8)}
          </span>
        </div>
      </div>

      {/* 1. Sticky Verdict Banner (verdict decides, score is secondary) */}
      <section
        aria-label="Pre-upload verdict"
        className={`sticky top-2 z-20 rounded-2xl border border-border border-l-8 ${bannerAccent} bg-card/95 backdrop-blur p-4 sm:p-5 shadow-sm flex flex-wrap items-center gap-4`}
      >
        <div className="flex-1 min-w-[230px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight leading-none ${verdictTextColor}`}>
              {verdict.label}
            </h2>
            <span className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${countPillStyle}`}>
              {verdict.countLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-snug">
            {verdict.subtitle}
          </p>
          <p className="text-[11px] text-muted-foreground/80 mt-1">
            {verdict.blockers > 0
              ? "Score capped below 70 while a blocker remains open."
              : outliers
              ? `Checked against mobile cutoff & ${outliers.sampleSize} similar videos.`
              : "Checked against mobile cutoff & thumbnail readability."}
          </p>
        </div>

        {/* Secondary Score */}
        <div className="px-3.5 py-2 rounded-xl bg-muted/40 border border-border text-center shrink-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Score
          </div>
          <div className={`text-2xl sm:text-3xl font-black leading-none mt-0.5 tabular-nums ${verdictTextColor}`}>
            {animatedScore}
          </div>
          <div className="text-[10px] text-muted-foreground">/ 100</div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => notify(`Re-checked: ${verdict.label} (${verdict.countLabel})`)}
            className="rounded-xl text-xs font-semibold h-9"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Re-check
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={verdict.blockers > 0}
            title={
              verdict.blockers > 0
                ? "Fix open blocker(s) to unlock export"
                : "Copy and download upload package"
            }
            onClick={handleExport}
            className="rounded-xl text-xs font-bold h-9 bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export package
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-xl text-xs font-semibold h-9"
          >
            <Share2 className="w-3.5 h-3.5 mr-1.5" />
            Share
          </Button>
          {anyApplied && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFixes}
              className="rounded-xl text-xs font-semibold h-9 text-muted-foreground"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Reset
            </Button>
          )}
        </div>
      </section>

      {/* 2. Feed Preview beside Top 3 Fixes */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4 items-start">
        {/* Left: Compact Live Feed Preview */}
        <Card className="p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-foreground">Feed preview</h3>
              <p className="text-[11px] text-muted-foreground">
                {previewRivals.length > 0
                  ? `Side-by-side with ${previewRivals.length} similar videos on YouTube`
                  : "Live draft card with mobile cutoff & timer safe-zone"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex rounded-lg border border-border p-0.5 bg-muted/40">
                <button
                  type="button"
                  onClick={() => setDevice("desk")}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    device === "desk"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setDevice("phone")}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    device === "phone"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  Phone
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFeedTheme((t) => (t === "dark" ? "light" : "dark"))}
                className="px-2 py-1 rounded-lg border border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
                title="Toggle YouTube dark/light feed"
              >
                {isFeedDark ? <Sun className="w-3 h-3 text-amber-400" /> : <Moon className="w-3 h-3" />}
                {isFeedDark ? "Light" : "Dark"}
              </button>

              <button
                type="button"
                onClick={() => setShowTimerZone((v) => !v)}
                className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                  showTimerZone
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400"
                    : "bg-muted/40 border-border text-muted-foreground"
                }`}
              >
                Timer zone
              </button>
            </div>
          </div>

          {/* Authentic Feed Frame */}
          <div
            className={`rounded-xl p-3.5 transition-colors border ${
              isFeedDark
                ? "bg-[#0f0f0f] text-[#f1f1f1] border-neutral-800"
                : "bg-white text-[#0f0f0f] border-border"
            }`}
          >
            <div
              className={`grid gap-3 ${
                device === "phone"
                  ? "grid-cols-1 max-w-[330px] mx-auto"
                  : previewRivals.length > 0
                  ? "grid-cols-1 sm:grid-cols-3"
                  : "grid-cols-1 max-w-[420px] mx-auto"
              }`}
            >
              {/* Rival 1 */}
              {previewRivals[0] && (
                <div className="space-y-1.5 min-w-0">
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-neutral-800">
                    {previewRivals[0].thumbnail && (
                      <img
                        src={previewRivals[0].thumbnail}
                        alt={previewRivals[0].title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute right-1.5 bottom-1.5 bg-black/85 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                      {previewRivals[0].duration}
                    </span>
                  </div>
                  <div className="text-xs font-semibold leading-snug line-clamp-2">
                    {previewRivals[0].title}
                  </div>
                  <div className={`text-[11px] truncate ${isFeedDark ? "text-neutral-400" : "text-neutral-600"}`}>
                    {previewRivals[0].channel} · {previewRivals[0].views}
                  </div>
                </div>
              )}

              {/* Your Video (Draft) */}
              <div className="space-y-1.5 min-w-0">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-neutral-900 ring-2 ring-indigo-500">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt={currentTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                      No thumbnail preview
                    </div>
                  )}

                  {appliedThumbText && (
                    <div className="absolute inset-x-2 top-2 flex justify-start">
                      <span className="px-2 py-0.5 rounded bg-black/80 text-white text-[11px] font-black uppercase tracking-wide shadow">
                        {appliedThumbText}
                      </span>
                    </div>
                  )}

                  {showTimerZone && (
                    <div
                      aria-label="Duration badge safe zone"
                      className="absolute bottom-0 right-0 w-[24%] h-[26%] bg-rose-500/35 border-t-2 border-l-2 border-dashed border-rose-400 flex items-center justify-center"
                    >
                      <span className="text-[8px] font-black uppercase bg-rose-600 text-white px-1 rounded">
                        Timer
                      </span>
                    </div>
                  )}

                  <span className="absolute right-1.5 bottom-1.5 bg-black/85 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                    14:20
                  </span>
                </div>

                <div className="text-xs font-bold leading-snug line-clamp-2">
                  {displayDraftTitle}
                </div>
                <div className={`text-[11px] truncate ${isFeedDark ? "text-neutral-400" : "text-neutral-600"}`}>
                  {data.channel_dna?.channel_title || "Your video (draft)"} · unpublished
                </div>

                {/* Inline issue pills */}
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {activeIssueTags.length > 0 ? (
                    activeIssueTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-500 border border-rose-500/40"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/40">
                      no issues
                    </span>
                  )}
                </div>
              </div>

              {/* Rival 2 */}
              {previewRivals[1] && (
                <div className="space-y-1.5 min-w-0">
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-neutral-800">
                    {previewRivals[1].thumbnail && (
                      <img
                        src={previewRivals[1].thumbnail}
                        alt={previewRivals[1].title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute right-1.5 bottom-1.5 bg-black/85 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                      {previewRivals[1].duration}
                    </span>
                  </div>
                  <div className="text-xs font-semibold leading-snug line-clamp-2">
                    {previewRivals[1].title}
                  </div>
                  <div className={`text-[11px] truncate ${isFeedDark ? "text-neutral-400" : "text-neutral-600"}`}>
                    {previewRivals[1].channel} · {previewRivals[1].views}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              Title length: <strong className={titleStillCut ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}>{currentTitle.length}</strong> / {MOBILE_TITLE_LIMIT} mobile chars
            </span>
            <button
              type="button"
              onClick={() => setShowFullFeed((v) => !v)}
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              {showFullFeed ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  Hide full feed
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  Expand full feed
                </>
              )}
            </button>
          </div>
        </Card>

        {/* Right: Top 3 Fixes */}
        <Card className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">Top fixes</h3>
            <span className="text-[11px] text-muted-foreground font-medium">
              {fixes.length === 0 ? "0 flagged" : `Max 3 highest-impact`}
            </span>
          </div>

          {fixes.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                No blockers or upgrades flagged
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your title fits mobile phones and no concrete visual or hook issues crossed the alert threshold. Check the tabs below or ask Gemini for variations.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {fixes.map((fix) => {
                const done = Boolean(applied[fix.id])
                const chipClass = done
                  ? "bg-emerald-600 text-white"
                  : fix.severity === "blocker"
                  ? "bg-rose-600 text-white"
                  : "bg-amber-500 text-white dark:text-neutral-950"
                return (
                  <div
                    key={fix.id}
                    className={`rounded-xl border border-border p-3 space-y-2 transition-opacity ${
                      done ? "opacity-60 bg-muted/20" : "bg-background"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${chipClass}`}>
                        {done ? "Fixed" : fix.severity === "blocker" ? "Blocker" : "Upgrade"}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-foreground leading-snug">
                        {fix.heading}
                      </h4>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {fix.evidence}
                      </p>
                    </div>

                    <div className="space-y-1 text-xs rounded-lg bg-muted/40 p-2 border border-border/60">
                      <div className="text-muted-foreground">
                        <strong className="text-foreground">Before:</strong>{" "}
                        <span className="line-through text-rose-600/90 dark:text-rose-400">
                          {fix.before}
                        </span>
                      </div>
                      <div className="text-foreground">
                        <strong>After:</strong> {fix.after}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <Button
                        type="button"
                        size="sm"
                        disabled={done}
                        onClick={() => handleApplyFix(fix)}
                        className="h-8 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        {done ? "Applied" : fix.applyLabel}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => askWhy(fix)}
                        className="h-8 rounded-lg text-xs font-semibold"
                      >
                        Why?
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Optional expanded full Feed Simulator */}
      {showFullFeed && thumbnailUrl && (
        <FeedSimulator
          thumbnailUrl={thumbnailUrl}
          title={currentTitle}
          channelName={data.channel_dna?.channel_title || "Your Channel"}
          niche={category}
          region={region}
          clashRisk={fixes.some((f) => f.id === "thumbnail" && f.severity === "blocker")}
          warnings={data.weaknesses}
        />
      )}

      {/* 3. Promise vs Opening Strip (Moat #1 on main screen) */}
      <Card className="p-4 sm:p-5 space-y-3" id="transcript-audit-section">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-foreground">
              Promise vs opening
            </h3>
            {audit && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  audit.bounce_risk === "High"
                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30"
                    : audit.bounce_risk === "Medium"
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                    : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                }`}
              >
                {audit.bounce_risk} drop-off risk
              </span>
            )}
          </div>
          <span className="text-[11px] text-muted-foreground">
            {audit?.estimated_delivery_time_sec
              ? `Based on first ~${audit.estimated_delivery_time_sec}s (${audit.word_count || 0} words)`
              : "First 30s script vs thumbnail & title promise"}
          </span>
        </div>

        {!audit ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-3.5 text-xs text-muted-foreground">
            <span>
              Paste your opening 30-second script on the audit screen to verify whether your first line delivers the promise on your thumbnail.
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onReset}
              className="rounded-lg text-xs font-semibold h-8 shrink-0"
            >
              Add opening script
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
            {/* Matched vs missing promise words */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Promise words ({matchedWords.length} of {matchedWords.length + missingWords.length} matched)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchedWords.map((w) => (
                  <span
                    key={`m-${w}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {w}
                  </span>
                ))}
                {missingWords.map((w) => (
                  <span
                    key={`x-${w}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                  >
                    <XCircle className="w-3 h-3" />
                    {w} missing
                  </span>
                ))}
                {matchedWords.length === 0 && missingWords.length === 0 && (
                  <span className="text-xs text-muted-foreground">{audit.verdict}</span>
                )}
              </div>
              {audit.hook_advice && (
                <p className="text-xs text-muted-foreground leading-relaxed pt-0.5">
                  {audit.hook_advice}
                </p>
              )}
            </div>

            {/* Rewritten opening line */}
            <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Rewritten first line (0:00–0:15)
                </span>
                {displayOpeningLine && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedOpeningLine(displayOpeningLine)
                        setApplied((prev) => ({ ...prev, hook: true }))
                        notify("Opening line locked into package")
                      }}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      {applied.hook ? "Applied" : "Apply"}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(displayOpeningLine, "hook-line", "Opening line copied")}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === "hook-line" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                )}
              </div>
              <p className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                {displayOpeningLine
                  ? `“${displayOpeningLine}”`
                  : "Your current opening already matches the title promise — no rewrite needed."}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* 4. Competitor Outlier Strip (Moat #2 on main screen) */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-foreground">
              Competitor outliers
            </h3>
            {outliers && outliers.medianViews > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-muted border border-border text-[10px] font-mono font-semibold text-muted-foreground">
                median {formatCompactViews(outliers.medianViews)} views
              </span>
            )}
          </div>
          <span className="text-[11px] text-muted-foreground">
            {outliers
              ? outliers.sourceLine
              : "No live topic competitors loaded for this draft"}
          </span>
        </div>

        {outliers && outliers.items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {outliers.items.map((comp) => (
              <div
                key={comp.video_id}
                className="rounded-xl border border-border bg-background overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-neutral-900 overflow-hidden">
                    <img
                      src={comp.thumbnail_url}
                      alt={comp.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-bold">
                      {comp.views_vs_median.toFixed(1)}× median
                    </span>
                  </div>
                  <div className="p-2.5 space-y-1">
                    <p className="text-xs font-bold text-foreground line-clamp-2 leading-snug">
                      {comp.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {comp.channel_name} · {formatCompactViews(comp.video_views)} views
                    </p>
                  </div>
                </div>
                <div className="px-2.5 py-1.5 border-t border-border/60 flex items-center justify-between text-[10px]">
                  <Link
                    href={`/dashboard/analyze?title=${encodeURIComponent(comp.title)}`}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5"
                  >
                    Test
                    <ArrowRight className="w-2.5 h-2.5" />
                  </Link>
                  <a
                    href={comp.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
                  >
                    Watch
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Run a live audit (with a topic title) to pull 3–5 real competitor videos and their views vs niche median.
          </p>
        )}
      </Card>

      {/* 5. Tabs for the rest: Title, Thumbnail, Niche, Metadata */}
      <div>
        <div
          role="tablist"
          aria-label="Detailed report sections"
          className="flex items-center gap-1 border-b border-border overflow-x-auto"
        >
          {(
            [
              ["title", "Title"],
              ["thumbnail", "Thumbnail"],
              ["niche", "Niche"],
              ["metadata", "Metadata"],
            ] as Array<[DetailTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === id
                  ? "border-indigo-600 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-b-2xl border border-t-0 border-border bg-card p-4 sm:p-5 space-y-5">
          {/* TITLE TAB */}
          {activeTab === "title" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-foreground">
                    Title length on phones
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      currentTitle.length > MOBILE_TITLE_LIMIT
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {currentTitle.length} / {MOBILE_TITLE_LIMIT} chars
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      currentTitle.length > MOBILE_TITLE_LIMIT
                        ? "bg-rose-600"
                        : "bg-emerald-600"
                    }`}
                    style={{
                      width: `${Math.min(100, (currentTitle.length / MOBILE_TITLE_LIMIT) * 100)}%`,
                    }}
                  />
                </div>
                <p className="text-sm font-semibold rounded-xl bg-muted/40 border border-border p-3">
                  <span>{currentTitle.slice(0, MOBILE_TITLE_LIMIT)}</span>
                  {currentTitle.length > MOBILE_TITLE_LIMIT && (
                    <span className="text-rose-600 line-through decoration-rose-500">
                      {currentTitle.slice(MOBILE_TITLE_LIMIT)}
                    </span>
                  )}
                </p>
              </div>

              {/* Grounded title alternatives */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Grounded alternatives (report keywords required)
                  </h4>
                  <span className="text-[11px] text-muted-foreground">
                    Mobile-safe ≤ 52 chars
                  </span>
                </div>
                {titleAlts.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No alternative passed the keyword and anti-slop filter. Use{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setChatOpen(true)
                        promptCounter.current += 1
                        setQueuedPrompt({
                          id: promptCounter.current,
                          text: "Rewrite my title 3 ways keeping my report keywords under 50 characters",
                        })
                      }}
                      className="text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer"
                    >
                      Ask PreYT
                    </button>{" "}
                    to brainstorm custom options.
                  </p>
                ) : (
                  <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                    {titleAlts.map((alt) => (
                      <div
                        key={alt.title}
                        className="p-3 flex flex-wrap items-center justify-between gap-3 bg-background"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-foreground">
                            {alt.title}
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">
                            {alt.character_count} chars · {alt.why_it_works}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => applyTitleValue(alt.title)}
                            className="h-8 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
                          >
                            Apply
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => copyText(alt.title, alt.title, "Title copied")}
                            className="h-8 rounded-lg text-xs"
                          >
                            {copiedKey === alt.title ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Diagnostics summary */}
              <div className="space-y-1.5">
                {titleDiagnostics.map((d, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-xs p-2.5 rounded-lg border border-border bg-muted/20"
                  >
                    {d.severity === "ok" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          d.severity === "high" ? "text-rose-600" : "text-amber-500"
                        }`}
                      />
                    )}
                    <div>
                      <span className="font-bold text-foreground">{d.issue}.</span>{" "}
                      <span className="text-muted-foreground">{d.fix}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* THUMBNAIL TAB */}
          {activeTab === "thumbnail" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl border border-border bg-background">
                  <div className="text-[11px] text-muted-foreground">Contrast ratio</div>
                  <div className={`text-lg font-black mt-0.5 ${contrastRatio >= 4.5 ? "text-emerald-600" : contrastRatio > 0 ? "text-rose-600" : "text-foreground"}`}>
                    {contrastRatio > 0 ? `${contrastRatio.toFixed(1)}:1` : "—"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">target 4.5:1+</div>
                </div>
                <div className="p-3 rounded-xl border border-border bg-background">
                  <div className="text-[11px] text-muted-foreground">Timer safe zone</div>
                  <div className={`text-lg font-black mt-0.5 ${safeZoneScore >= 75 ? "text-emerald-600" : safeZoneScore > 0 ? "text-rose-600" : "text-foreground"}`}>
                    {safeZoneScore > 0 ? `${Math.round(safeZoneScore)}/100` : "—"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">bottom-right 24×26%</div>
                </div>
                <div className="p-3 rounded-xl border border-border bg-background">
                  <div className="text-[11px] text-muted-foreground">Phone readability</div>
                  <div className={`text-lg font-black mt-0.5 ${mobileReadability >= 72 ? "text-emerald-600" : mobileReadability > 0 ? "text-amber-600" : "text-foreground"}`}>
                    {mobileReadability > 0 ? `${Math.round(mobileReadability)}/100` : "—"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">small-card scale</div>
                </div>
                <div className="p-3 rounded-xl border border-border bg-background">
                  <div className="text-[11px] text-muted-foreground">Dark-feed brightness</div>
                  <div className={`text-lg font-black mt-0.5 ${brightness >= 38 && brightness <= 220 ? "text-emerald-600" : brightness > 0 ? "text-amber-600" : "text-foreground"}`}>
                    {brightness > 0 ? Math.round(brightness) : "—"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">target 38–220</div>
                </div>
              </div>

              {thumbTextIdeas.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    Grounded 2–4 word thumbnail overlays
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {thumbTextIdeas.map((tx) => (
                      <button
                        key={tx}
                        type="button"
                        onClick={() => {
                          setAppliedThumbText(tx)
                          notify(`Previewing “${tx}” on feed card`)
                        }}
                        className="px-3 py-1.5 rounded-xl border border-border bg-background hover:border-indigo-500 text-xs font-black tracking-wide text-foreground cursor-pointer"
                      >
                        {tx}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {data.originality && <OriginalityCard originality={data.originality} />}

              <ExpandableEvidence
                title={currentTitle}
                factors={data.factors}
                strengths={data.strengths}
                weaknesses={data.weaknesses}
                channelDna={data.channel_dna}
                engineVersion={data.engine_version}
              />
            </div>
          )}

          {/* NICHE TAB */}
          {activeTab === "niche" && (
            <div className="space-y-5">
              {data.master_report?.competitor_map && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl border border-border bg-background">
                    <div className="text-[11px] text-muted-foreground">Avg competitor title</div>
                    <div className="text-lg font-black mt-0.5">
                      {data.master_report.competitor_map.avg_title_length} chars
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      vs {data.master_report.competitor_map.competitors.length} similar videos
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border border-border bg-background">
                    <div className="text-[11px] text-muted-foreground">Use numbers in title</div>
                    <div className="text-lg font-black mt-0.5">
                      {data.master_report.competitor_map.pct_with_numbers}%
                    </div>
                    <div className="text-[10px] text-muted-foreground">of matched videos</div>
                  </div>
                  <div className="p-3 rounded-xl border border-border bg-background">
                    <div className="text-[11px] text-muted-foreground">Use questions</div>
                    <div className="text-lg font-black mt-0.5">
                      {data.master_report.competitor_map.pct_with_questions}%
                    </div>
                    <div className="text-[10px] text-muted-foreground">of matched videos</div>
                  </div>
                </div>
              )}

              {data.topic_intelligence && (
                <TopicIntelligenceView topicData={data.topic_intelligence} />
              )}

              <SeverityChecklist
                improvements={data.improvements}
                optimizationPlan={data.master_report?.optimization_plan}
              />

              <CreatorFeedbackPrompt
                placement="analysis_verdict"
                contextLabel={`Verdict ${verdict.label} (${verdict.countLabel}) · Score ${verdict.score} · ${currentTitle}`}
                compact
              />

              <OutcomeTracker
                analysisId={result.metadata.analysis_id}
                predictedScore={verdict.score}
                predictedTier={data.tier}
              />
            </div>
          )}

          {/* METADATA TAB (Description & Chapters moved cleanly off main screen) */}
          {activeTab === "metadata" && (
            <div className="space-y-4">
              {data.master_report?.description_seo ? (
                <DescriptionSeoCard seo={data.master_report.description_seo} />
              ) : (
                <div className="p-5 rounded-xl border border-dashed border-border bg-muted/20 text-center space-y-2">
                  <p className="text-sm font-semibold text-foreground">
                    No description SEO draft in this report
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Run a live audit with your title and thumbnail to generate a structured description, chapters, and keyword list.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating toast */}
      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-20 z-50 px-4 py-2 rounded-xl bg-foreground text-background text-xs font-semibold shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Grounded Gemini Chat */}
      <ReportChat
        reportContext={chatContext}
        open={chatOpen}
        onOpenChange={setChatOpen}
        queuedPrompt={queuedPrompt}
        onApplyTitle={applyTitleValue}
        onPreviewThumbText={(tx) => {
          setAppliedThumbText(tx)
          notify(`Previewing “${tx}” on feed card`)
        }}
      />
    </div>
  )
}
