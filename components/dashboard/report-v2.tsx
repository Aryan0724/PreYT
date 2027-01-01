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
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Share2,
  Sparkles,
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
  buildCompetitorInsight,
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

  const [applied, setApplied] = useState<Partial<Record<FixId, boolean>>>({})
  const [currentTitle, setCurrentTitle] = useState(originalTitle)
  const [appliedThumbText, setAppliedThumbText] = useState<string>("")
  const [appliedOpeningLine, setAppliedOpeningLine] = useState<string>("")
  const [activeTab, setActiveTab] = useState<DetailTab>("title")
  const [toast, setToast] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const [chatOpen, setChatOpen] = useState(false)
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null)
  const promptCounter = useRef(0)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 2200)
  }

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
    const summary = `preYT Verdict: ${verdict.label} (${verdict.countLabel}) · Score ${verdict.score}/100\nTitle: ${currentTitle}`
    copyText(summary, "share", "Report summary copied")
  }

  // Cohesive light SaaS palette matching dashboard-shell.tsx (#F8FAFC / #FFFFFF / slate-900 / blue-600)
  const bannerSurface =
    verdict.tone === "red"
      ? "border-slate-200 border-l-rose-600 bg-gradient-to-r from-rose-50/80 via-white to-white"
      : verdict.tone === "amber"
      ? "border-slate-200 border-l-amber-500 bg-gradient-to-r from-amber-50/80 via-white to-white"
      : "border-slate-200 border-l-emerald-600 bg-gradient-to-r from-emerald-50/80 via-white to-white"

  const verdictTextColor =
    verdict.tone === "red"
      ? "text-rose-700"
      : verdict.tone === "amber"
      ? "text-amber-700"
      : "text-emerald-700"

  const countPillStyle =
    verdict.tone === "red"
      ? "bg-rose-100 text-rose-800 border-rose-200"
      : verdict.tone === "amber"
      ? "bg-amber-100 text-amber-800 border-amber-200"
      : "bg-emerald-100 text-emerald-800 border-emerald-200"

  const scoreBoxStyle =
    verdict.tone === "red"
      ? "bg-rose-50 border-rose-200 text-rose-700"
      : verdict.tone === "amber"
      ? "bg-amber-50 border-amber-200 text-amber-700"
      : "bg-emerald-50 border-emerald-200 text-emerald-700"

  const audit = data.transcript_promise_audit
  const matchedWords: string[] = Array.isArray(audit?.matched_keywords)
    ? audit.matched_keywords
    : []
  const missingWords: string[] = Array.isArray(audit?.missing_keywords)
    ? audit.missing_keywords
    : []
  const displayOpeningLine =
    appliedOpeningLine || audit?.rewritten_opening_hook || ""

  const factors = data.factors || {}
  const contrastRatio = Number(factors.wcag_contrast_ratio ?? 0)
  const brightness = Number(factors.brightness ?? 0)
  const safeZoneScore = Number(factors.timestamp_safe_score ?? 0)
  const mobileReadability = Number(factors.mobile_readability ?? 0)
  const compMap = data.master_report?.competitor_map
  const descInsights = compMap?.description_insights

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
            avgTitleLength: compMap?.avg_title_length,
            pctWithNumbers: compMap?.pct_with_numbers,
            pctWithQuestions: compMap?.pct_with_questions,
            takeaway: compMap?.takeaway,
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
      compMap,
      data,
      contrastRatio,
      brightness,
      mobileReadability,
      safeZoneScore,
    ]
  )

  const anyApplied = Object.values(applied).some(Boolean)

  return (
    <>
      <div className="space-y-6 pb-24">
        {/* Compact top navigation row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="outline"
            onClick={onReset}
            className="rounded-xl text-xs font-semibold h-9 bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            Audit Another Video
          </Button>

          <div className="flex items-center gap-2">
            {data.archetype?.name && (
              <span className="px-3 py-1 text-[11px] font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200/80">
                {data.archetype.name}
              </span>
            )}
            <span className="text-[11px] text-slate-500 font-mono">
              #{result.metadata.analysis_id.slice(0, 8)}
            </span>
          </div>
        </div>

        {/* 1. Static Verdict Banner (NO sticky / NO hovering) */}
        <section
          aria-label="Pre-upload verdict"
          className={`rounded-2xl border border-l-[8px] ${bannerSurface} p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5`}
        >
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className={`text-2xl sm:text-3xl font-black tracking-tight leading-none ${verdictTextColor}`}>
                {verdict.label}
              </h2>
              <span className={`px-2.5 py-1 rounded-full border text-xs font-bold ${countPillStyle}`}>
                {verdict.countLabel}
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-snug">
              {verdict.subtitle}
            </p>
            <p className="text-xs text-slate-500">
              {verdict.blockers > 0
                ? "Score is capped below 70 while a blocker stays open."
                : outliers
                ? `Checked against mobile cutoff & ${outliers.sampleSize} similar videos.`
                : "Checked against mobile cutoff & thumbnail readability."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className={`px-4 py-2 rounded-xl border text-center min-w-[82px] ${scoreBoxStyle}`}>
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                Score
              </div>
              <div className="text-2xl sm:text-3xl font-black leading-none mt-0.5 tabular-nums">
                {animatedScore}
              </div>
              <div className="text-[10px] opacity-75">/ 100</div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setChatOpen(true)}
                className="rounded-xl text-xs font-bold h-9 bg-slate-900 hover:bg-slate-800 text-white"
              >
                <MessageSquareText className="w-3.5 h-3.5 mr-1.5" />
                Ask preYT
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
                className="rounded-xl text-xs font-bold h-9 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => notify(`Re-checked: ${verdict.label} (${verdict.countLabel})`)}
                className="rounded-xl text-xs font-semibold h-9 bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                Re-check
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="rounded-xl text-xs font-semibold h-9 bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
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
                  className="rounded-xl text-xs font-semibold h-9 text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Reset
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* 2. Top Fixes — full-width prominent section with real breathing room */}
        <Card className="p-5 sm:p-7 bg-white border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Top fixes to make before uploading
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Highest-impact blockers and upgrades deduplicated into one clean list.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700">
              {fixes.length === 0 ? "0 flagged" : `${fixes.filter((f) => !applied[f.id]).length} remaining of ${fixes.length}`}
            </span>
          </div>

          {fixes.length === 0 ? (
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  No blockers or upgrades flagged
                </div>
                <p className="text-xs text-emerald-900/80">
                  Your title fits mobile phones and no concrete visual or hook issues crossed the alert threshold.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => setChatOpen(true)}
                className="rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white"
              >
                Ask preYT for variations
              </Button>
            </div>
          ) : (
            <div
              className={`grid gap-4 ${
                fixes.length === 1
                  ? "grid-cols-1"
                  : fixes.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 lg:grid-cols-3"
              }`}
            >
              {fixes.map((fix, idx) => {
                const done = Boolean(applied[fix.id])
                const borderTone = done
                  ? "border-emerald-200 bg-emerald-50/40"
                  : fix.severity === "blocker"
                  ? "border-rose-200 bg-white"
                  : "border-amber-200 bg-white"
                const chipClass = done
                  ? "bg-emerald-600 text-white"
                  : fix.severity === "blocker"
                  ? "bg-rose-600 text-white"
                  : "bg-amber-500 text-white"
                return (
                  <div
                    key={fix.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${borderTone}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${chipClass}`}>
                          {done ? "Fixed" : fix.severity === "blocker" ? "Blocker" : "Upgrade"}
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-slate-400">
                          #{idx + 1}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-base font-bold text-slate-900 leading-snug">
                          {fix.heading}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          {fix.evidence}
                        </p>
                      </div>

                      <div className="space-y-2 text-xs rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                        <div className="text-slate-600 leading-relaxed">
                          <span className="font-bold uppercase text-[10px] tracking-wider text-rose-700 mr-1.5">
                            Before
                          </span>
                          <span className="line-through text-slate-500">
                            {fix.before}
                          </span>
                        </div>
                        <div className="border-t border-slate-200/70 pt-2 text-slate-900 font-medium leading-relaxed">
                          <span className="font-bold uppercase text-[10px] tracking-wider text-emerald-700 mr-1.5">
                            After
                          </span>
                          <span>{fix.after}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={done}
                        onClick={() => handleApplyFix(fix)}
                        className="flex-1 h-9 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:bg-emerald-600 disabled:opacity-90"
                      >
                        {done ? "Applied" : fix.applyLabel}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => askWhy(fix)}
                        className="h-9 rounded-xl text-xs font-semibold bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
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

        {/* 3. Full Live YouTube Feed Simulator (restored as it was) */}
        {thumbnailUrl && (
          <FeedSimulator
            thumbnailUrl={thumbnailUrl}
            title={currentTitle}
            channelName={data.channel_dna?.channel_title || "Your Channel"}
            niche={category}
            region={region}
            clashRisk={
              fixes.some((f) => f.id === "thumbnail" && f.severity === "blocker" && !applied.thumbnail) ||
              data.weaknesses?.some(
                (w) =>
                  w.toLowerCase().includes("danger zone") ||
                  w.toLowerCase().includes("timestamp")
              )
            }
            warnings={data.weaknesses}
          />
        )}

        {/* 4. Promise vs Opening Strip (Moat #1 on main screen) */}
        <Card className="p-5 sm:p-7 bg-white border-slate-200 shadow-xs space-y-4" id="transcript-audit-section">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Promise vs opening
                  </h3>
                  {audit && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        audit.bounce_risk === "High"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : audit.bounce_risk === "Medium"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {audit.bounce_risk} drop-off risk
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {audit?.estimated_delivery_time_sec
                    ? `Based on first ~${audit.estimated_delivery_time_sec}s (${audit.word_count || 0} words of script)`
                    : "Checks whether your first 30 seconds pay off the thumbnail & title promise."}
                </p>
              </div>
            </div>
          </div>

          {!audit ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
              <span>
                Paste your opening 30-second script on the audit screen to verify whether your first line delivers the promise on your thumbnail.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onReset}
                className="rounded-xl text-xs font-semibold h-8 bg-white border-slate-200 shrink-0"
              >
                Add opening script
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Promise words ({matchedWords.length} of {matchedWords.length + missingWords.length} matched)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedWords.map((w) => (
                    <span
                      key={`m-${w}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {w}
                    </span>
                  ))}
                  {missingWords.map((w) => (
                    <span
                      key={`x-${w}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200"
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      {w} missing
                    </span>
                  ))}
                  {matchedWords.length === 0 && missingWords.length === 0 && (
                    <span className="text-xs text-slate-600">{audit.verdict}</span>
                  )}
                </div>
                {audit.hook_advice && (
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">
                    {audit.hook_advice}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    Rewritten first line (0:00–0:15)
                  </span>
                  {displayOpeningLine && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedOpeningLine(displayOpeningLine)
                          setApplied((prev) => ({ ...prev, hook: true }))
                          notify("Opening line locked into package")
                        }}
                        className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        {applied.hook ? "Applied" : "Apply"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(displayOpeningLine, "hook-line", "Opening line copied")
                        }
                        className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === "hook-line" ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        Copy
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {displayOpeningLine
                    ? `“${displayOpeningLine}”`
                    : "Your current opening already matches the title promise — no rewrite needed."}
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* 5. Competitor Outliers — rich, video-specific insights */}
        <Card className="p-5 sm:p-7 bg-white border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600 shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    Competitor outliers &amp; what they did right
                  </h3>
                  {outliers && outliers.medianViews > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-mono font-semibold text-slate-700">
                      median {formatCompactViews(outliers.medianViews)} views
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {outliers
                    ? outliers.sourceLine
                    : "Run a live audit with a topic title to pull real competitor outliers."}
                </p>
              </div>
            </div>

            {compMap && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-semibold shrink-0">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800">
                  You: {currentTitle.length}ch
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800">
                  Avg: {compMap.avg_title_length}ch
                </span>
              </div>
            )}
          </div>

          {outliers && compMap && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
                <span className="text-blue-700">Pattern summary</span>
                <span className="text-slate-500 font-mono text-[11px]">
                  {compMap.pct_with_numbers}% use numbers · {compMap.pct_with_questions}% use questions
                  {descInsights ? ` · ${descInsights.pct_with_chapters}% use chapters` : ""}
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                {compMap.takeaway}
              </p>
            </div>
          )}

          {outliers && outliers.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {outliers.items.map((comp) => {
                const insight = buildCompetitorInsight(
                  comp,
                  currentTitle,
                  reportKeywords
                )
                return (
                  <div
                    key={comp.video_id}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-blue-300 transition-colors"
                  >
                    <div>
                      <div className="relative aspect-video bg-slate-900 overflow-hidden">
                        <img
                          src={comp.thumbnail_url}
                          alt={comp.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2 flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded-md bg-slate-950/90 text-white text-[10px] font-bold">
                            {comp.views_vs_median.toFixed(1)}× median
                          </span>
                        </div>
                        {comp.outlier_ratio > 0 && (
                          <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-semibold">
                            {comp.outlier_ratio.toFixed(1)}× ch. avg
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-2.5">
                        <div>
                          <p className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                            {comp.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1 truncate">
                            {comp.channel_name} · {formatCompactViews(comp.video_views)} views · {comp.title_length}ch
                          </p>
                        </div>

                        {/* Specific insights comparing to the user's video */}
                        <div className="space-y-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
                          <p className="text-slate-800 leading-snug">
                            <strong className="text-blue-700">Why it beat median:</strong>{" "}
                            {insight.whyItWorked}
                          </p>
                          <p className="text-slate-600 leading-snug">
                            <strong className="text-slate-800">vs your draft:</strong>{" "}
                            {insight.vsYourDraft}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {comp.packaging_signals?.map((sig) => (
                            <span
                              key={sig}
                              className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/70 text-[10px] font-semibold text-blue-700"
                            >
                              {sig}
                            </span>
                          ))}
                          {insight.descSignals.map((sig) => (
                            <span
                              key={sig}
                              className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-600"
                            >
                              {sig}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-xs">
                      <Link
                        href={`/dashboard/analyze?title=${encodeURIComponent(comp.title)}`}
                        className="font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                      >
                        Test this angle
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <a
                        href={comp.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-500 hover:text-slate-900 font-medium inline-flex items-center gap-1"
                      >
                        Watch
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No live competitor videos were returned for this draft yet. Run an audit with a clear topic title to unlock outlier breakdowns and description patterns.
            </p>
          )}
        </Card>

        {/* 6. Tabs for the rest: Title, Thumbnail, Niche, Metadata */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div
            role="tablist"
            aria-label="Detailed report sections"
            className="flex items-center gap-1 border-b border-slate-200 bg-slate-50/80 px-2 overflow-x-auto"
          >
            {(
              [
                ["title", "Title"],
                ["thumbnail", "Thumbnail"],
                ["niche", "Niche"],
                ["metadata", "Metadata & Description"],
              ] as Array<[DetailTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === id
                    ? "border-blue-600 text-blue-700 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            {/* TITLE TAB */}
            {activeTab === "title" && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900">
                      Title length on phones
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        currentTitle.length > MOBILE_TITLE_LIMIT
                          ? "text-rose-600"
                          : "text-emerald-600"
                      }`}
                    >
                      {currentTitle.length} / {MOBILE_TITLE_LIMIT} chars
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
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
                  <p className="text-sm font-semibold rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-slate-900">
                    <span>{currentTitle.slice(0, MOBILE_TITLE_LIMIT)}</span>
                    {currentTitle.length > MOBILE_TITLE_LIMIT && (
                      <span className="text-rose-600 line-through decoration-rose-500">
                        {currentTitle.slice(MOBILE_TITLE_LIMIT)}
                      </span>
                    )}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Grounded alternatives (report keywords required)
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      Mobile-safe ≤ 52 chars
                    </span>
                  </div>
                  {titleAlts.length === 0 ? (
                    <p className="text-xs text-slate-600">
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
                        className="text-blue-600 font-bold underline cursor-pointer"
                      >
                        Ask preYT
                      </button>{" "}
                      to brainstorm custom options.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
                      {titleAlts.map((alt) => (
                        <div
                          key={alt.title}
                          className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-white hover:bg-slate-50/70"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900">
                              {alt.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {alt.character_count} chars · {alt.why_it_works}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => applyTitleValue(alt.title)}
                              className="h-8 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              Apply
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => copyText(alt.title, alt.title, "Title copied")}
                              className="h-8 rounded-lg text-xs border-slate-200"
                            >
                              {copiedKey === alt.title ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {titleDiagnostics.map((d, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-xs p-3 rounded-xl border border-slate-200 bg-slate-50"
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
                        <span className="font-bold text-slate-900">{d.issue}.</span>{" "}
                        <span className="text-slate-600">{d.fix}</span>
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
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[11px] font-medium text-slate-500">Contrast ratio</div>
                    <div
                      className={`text-xl font-black mt-0.5 ${
                        contrastRatio >= 4.5
                          ? "text-emerald-600"
                          : contrastRatio > 0
                          ? "text-rose-600"
                          : "text-slate-900"
                      }`}
                    >
                      {contrastRatio > 0 ? `${contrastRatio.toFixed(1)}:1` : "—"}
                    </div>
                    <div className="text-[10px] text-slate-500">target 4.5:1+</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[11px] font-medium text-slate-500">Timer safe zone</div>
                    <div
                      className={`text-xl font-black mt-0.5 ${
                        safeZoneScore >= 75
                          ? "text-emerald-600"
                          : safeZoneScore > 0
                          ? "text-rose-600"
                          : "text-slate-900"
                      }`}
                    >
                      {safeZoneScore > 0 ? `${Math.round(safeZoneScore)}/100` : "—"}
                    </div>
                    <div className="text-[10px] text-slate-500">bottom-right 24×26%</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[11px] font-medium text-slate-500">Phone readability</div>
                    <div
                      className={`text-xl font-black mt-0.5 ${
                        mobileReadability >= 72
                          ? "text-emerald-600"
                          : mobileReadability > 0
                          ? "text-amber-600"
                          : "text-slate-900"
                      }`}
                    >
                      {mobileReadability > 0 ? `${Math.round(mobileReadability)}/100` : "—"}
                    </div>
                    <div className="text-[10px] text-slate-500">small-card scale</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-[11px] font-medium text-slate-500">Dark-feed brightness</div>
                    <div
                      className={`text-xl font-black mt-0.5 ${
                        brightness >= 38 && brightness <= 220
                          ? "text-emerald-600"
                          : brightness > 0
                          ? "text-amber-600"
                          : "text-slate-900"
                      }`}
                    >
                      {brightness > 0 ? Math.round(brightness) : "—"}
                    </div>
                    <div className="text-[10px] text-slate-500">target 38–220</div>
                  </div>
                </div>

                {thumbTextIdeas.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      Grounded 2–4 word thumbnail text ideas
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {thumbTextIdeas.map((tx) => (
                        <button
                          key={tx}
                          type="button"
                          onClick={() => {
                            setAppliedThumbText(tx)
                            copyText(tx, tx, `Copied “${tx}”`)
                          }}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-blue-500 text-xs font-black tracking-wide text-slate-900 cursor-pointer"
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
                {compMap && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="text-[11px] font-medium text-slate-500">Avg competitor title</div>
                      <div className="text-xl font-black text-slate-900 mt-0.5">
                        {compMap.avg_title_length} chars
                      </div>
                      <div className="text-[10px] text-slate-500">
                        vs {compMap.competitors.length} similar videos
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="text-[11px] font-medium text-slate-500">Use numbers in title</div>
                      <div className="text-xl font-black text-slate-900 mt-0.5">
                        {compMap.pct_with_numbers}%
                      </div>
                      <div className="text-[10px] text-slate-500">of matched videos</div>
                    </div>
                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                      <div className="text-[11px] font-medium text-slate-500">Use questions</div>
                      <div className="text-xl font-black text-slate-900 mt-0.5">
                        {compMap.pct_with_questions}%
                      </div>
                      <div className="text-[10px] text-slate-500">of matched videos</div>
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

            {/* METADATA & DESCRIPTION TAB */}
            {activeTab === "metadata" && (
              <div className="space-y-4">
                {data.master_report?.description_seo ? (
                  <DescriptionSeoCard seo={data.master_report.description_seo} />
                ) : (
                  <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-900">
                      No description SEO draft in this report
                    </p>
                    <p className="text-xs text-slate-500">
                      Run a live audit with your title and thumbnail to generate a complete description, chapters, hashtags, and competitor-backed tips.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating toast */}
      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-20 z-[95] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Help Bot — portaled cleanly to document.body */}
      <ReportChat
        reportContext={chatContext}
        open={chatOpen}
        onOpenChange={setChatOpen}
        queuedPrompt={queuedPrompt}
        onApplyTitle={applyTitleValue}
        onPreviewThumbText={(tx) => {
          setAppliedThumbText(tx)
          notify(`Copied “${tx}”`)
        }}
      />
    </>
  )
}
