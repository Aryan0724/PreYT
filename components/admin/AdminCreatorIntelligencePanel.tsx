"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Loader2,
  Megaphone,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  buildXShareUrl,
  formatCompact,
} from "@/lib/creator-intelligence/scoring"
import type { CreatorIntelligenceReport } from "@/lib/creator-intelligence/types"
import type { CreatorReportSummary } from "@/lib/server/creator-intelligence-store"
import { getAuthHeaders } from "@/lib/api/auth"
import { CreatorIntelligenceClient } from "@/components/creator-intelligence/CreatorIntelligenceClient"

type CardTheme = "obsidian" | "cream" | "blueprint"
type OutreachTone = "helpful" | "hook" | "short"

const ANALYSIS_STEPS = [
  "Analyzing channel identity...",
  "Studying upload patterns...",
  "Evaluating content performance...",
  "Analyzing titles and thumbnail signals...",
  "Mapping competitor strategies...",
  "Finding growth opportunities...",
  "Generating report & outreach assets...",
]

function adminFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  return fetch(input, {
    credentials: "include",
    ...init,
    headers: { ...getAuthHeaders(), ...(init.headers || {}) },
  })
}

function scoreTone(score: number) {
  if (score >= 82) return "bg-emerald-50 text-emerald-700 border-emerald-200"
  if (score >= 65) return "bg-sky-50 text-sky-700 border-sky-200"
  if (score >= 50) return "bg-amber-50 text-amber-800 border-amber-200"
  return "bg-rose-50 text-rose-700 border-rose-200"
}

export function AdminCreatorIntelligencePanel() {
  const [reports, setReports] = useState<CreatorReportSummary[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [searchFilter, setSearchFilter] = useState("")

  const [query, setQuery] = useState("")
  const [forceRefresh, setForceRefresh] = useState(false)
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [stepLabel, setStepLabel] = useState("")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [loadingReportId, setLoadingReportId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [activeReport, setActiveReport] = useState<CreatorIntelligenceReport | null>(null)
  const [cardTheme, setCardTheme] = useState<CardTheme>("obsidian")
  const [outreachTone, setOutreachTone] = useState<OutreachTone>("helpful")
  const [replyDraft, setReplyDraft] = useState("")
  const [dmDraft, setDmDraft] = useState("")
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<"both" | "p1" | "p2" | null>(null)
  const [showFullReport, setShowFullReport] = useState(false)

  const fetchReportsList = useCallback(async () => {
    setLoadingList(true)
    setListError(null)
    try {
      const res = await adminFetch("/api/admin/creator-intelligence", { cache: "no-store" })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setListError(json?.error || `Failed to load reports (HTTP ${res.status}).`)
        return
      }
      setReports(Array.isArray(json?.reports) ? json.reports : [])
    } catch (err) {
      setListError((err as Error)?.message || "Could not load saved Creator Intelligence reports.")
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    fetchReportsList()
  }, [fetchReportsList])

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://preyt.integralgroups.in"

  const outreachUrl = activeReport
    ? `${origin}/report/${encodeURIComponent(activeReport.identity.handle)}`
    : ""
  const publicExploreUrl = activeReport
    ? `${origin}/creator-intelligence/${encodeURIComponent(activeReport.slug)}`
    : ""

  // Regenerate editable outreach copy whenever active report or tone changes
  useEffect(() => {
    if (!activeReport) {
      setReplyDraft("")
      setDmDraft("")
      return
    }
    const score = activeReport.scorecard.overallScore
    const name = activeReport.identity.title
    const handle = activeReport.identity.handle
    const arch = activeReport.archetype.name
    const gap = activeReport.bottlenecks[0]?.title || activeReport.shareCard.headlineWeakness
    const opp = activeReport.shareCard.topOpportunity
    const insight = activeReport.scorecard.surpriseInsight

    if (outreachTone === "hook") {
      setReplyDraft(
        `Wild finding from ${name}'s channel data:\n\n${insight}\n\nScore: ${score}/100 (${arch})\nBiggest lever: ${opp}\n\nFull breakdown: ${outreachUrl}`
      )
      setDmDraft(
        `Hey ${name} team — ran ${handle} through our channel intelligence audit and spotted something interesting:\n\n${insight}\n\nAlso flagged "${gap}" as the #1 quick fix. Here's the full report card (free, no signup wall): ${outreachUrl}`
      )
    } else if (outreachTone === "short") {
      setReplyDraft(
        `${name}: ${score}/100 (${arch}).\nGap: ${gap}\n#1 move: ${opp}\n\nFull card → ${outreachUrl}`
      )
      setDmDraft(
        `Quick YouTube audit for ${handle} — scored ${score}/100 (${arch}). Biggest quick win: ${opp}.\n\nFull report: ${outreachUrl}`
      )
    } else {
      setReplyDraft(
        `Ran ${name} through PreYT Creator Intelligence:\n\n• Score: ${score}/100 (${arch})\n• Top gap: ${gap}\n• #1 opportunity: ${opp}\n\nFull public report card: ${outreachUrl}`
      )
      setDmDraft(
        `Hey! I put together a free public YouTube Report Card for ${name} (${handle}) using PreYT — broke down your Channel DNA, comparable competitors, and top 3 bottlenecks.\n\nBiggest quick win I spotted: ${opp}\n\nHere's the full report: ${outreachUrl}\n\nHope it's useful!`
      )
    }
  }, [activeReport, outreachTone, outreachUrl])

  const copyText = (key: string, text: string) => {
    if (!text) return
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800)
  }

  const handleLoadReport = async (id: string) => {
    setLoadingReportId(id)
    setErrorMsg(null)
    try {
      const res = await adminFetch(
        `/api/admin/creator-intelligence?id=${encodeURIComponent(id)}`,
        { cache: "no-store" }
      )
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.report) {
        setErrorMsg(json?.error || "Could not load selected report.")
        return
      }
      setActiveReport(json.report as CreatorIntelligenceReport)
      setQuery(json.report.identity?.handle || "")
    } catch (err) {
      setErrorMsg((err as Error)?.message || "Failed to load report.")
    } finally {
      setLoadingReportId(null)
    }
  }

  const handleDeleteReport = async (id: string) => {
    setDeletingId(id)
    setErrorMsg(null)
    try {
      const res = await adminFetch("/api/admin/creator-intelligence", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setErrorMsg(json?.error || "Could not delete report.")
        return
      }
      setReports((prev) => prev.filter((r) => r.id !== id))
      if (activeReport?.id === id) {
        setActiveReport(null)
      }
    } catch (err) {
      setErrorMsg((err as Error)?.message || "Failed to delete report.")
    } finally {
      setDeletingId(null)
    }
  }

  const runAdminAnalysis = async (rawHandle?: string, refreshOverride?: boolean) => {
    const target = (rawHandle ?? query).trim()
    if (!target) {
      setErrorMsg("Enter a YouTube channel handle, URL, or channel ID.")
      return
    }
    const doRefresh = refreshOverride ?? forceRefresh
    setQuery(target)
    setRunning(true)
    setErrorMsg(null)
    setStep(1)
    setStepLabel(ANALYSIS_STEPS[0])

    let gotComplete = false
    try {
      const res = await fetch("/api/creator-intelligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: target, refresh: doRefresh, stream: true }),
      })

      if (!res.ok || !res.body) {
        const json = await res.json().catch(() => null)
        setErrorMsg(json?.error || `Analysis failed (HTTP ${res.status}).`)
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
              setStep(Number(evt.step || 1))
              setStepLabel(String(evt.label || "Analyzing..."))
            } else if (evt.type === "complete" && evt.report) {
              gotComplete = true
              setActiveReport(evt.report as CreatorIntelligenceReport)
              fetchReportsList()
            } else if (evt.type === "error") {
              gotComplete = true
              setErrorMsg(String(evt.error || "Analysis failed."))
            }
          } catch {}
        }
      }

      if (!gotComplete) {
        throw new Error("Stream ended early")
      }
    } catch {
      if (!gotComplete) {
        try {
          setStep(5)
          setStepLabel("Finalizing report...")
          const fallbackRes = await fetch("/api/creator-intelligence/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ input: target, refresh: doRefresh, stream: false }),
          })
          const json = await fallbackRes.json().catch(() => null)
          if (!fallbackRes.ok || !json?.report) {
            setErrorMsg(json?.error || `Could not complete analysis (HTTP ${fallbackRes.status}).`)
            return
          }
          setActiveReport(json.report as CreatorIntelligenceReport)
          fetchReportsList()
        } catch (fallbackErr) {
          setErrorMsg((fallbackErr as Error)?.message || "Connection interrupted. Retry.")
        }
      }
    } finally {
      setRunning(false)
    }
  }

  const downloadCardByUrl = async (url: string, filename: string) => {
    try {
      const res = await fetch(url)
      if (!res.ok) return
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = objectUrl
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(objectUrl)
    } catch {
      window.open(url, "_blank", "noopener,noreferrer")
    }
  }

  const cardP1Url = activeReport
    ? `/api/creator-intelligence/card?id=${encodeURIComponent(activeReport.id)}&theme=${cardTheme}&page=1`
    : ""
  const cardP2Url = activeReport
    ? `/api/creator-intelligence/card?id=${encodeURIComponent(activeReport.id)}&theme=${cardTheme}&page=2`
    : ""

  const handleDownload = async (mode: "both" | "p1" | "p2") => {
    if (!activeReport) return
    setDownloading(mode)
    try {
      if (mode === "p1" || mode === "both") {
        await downloadCardByUrl(cardP1Url, `preyt-${activeReport.slug}-p1-${cardTheme}.png`)
      }
      if (mode === "both") {
        await new Promise((r) => window.setTimeout(r, 400))
      }
      if (mode === "p2" || mode === "both") {
        await downloadCardByUrl(cardP2Url, `preyt-${activeReport.slug}-p2-${cardTheme}.png`)
      }
    } finally {
      setDownloading(null)
    }
  }

  const xShareUrl = activeReport
    ? buildXShareUrl({
        score: activeReport.scorecard.overallScore,
        archetype: activeReport.archetype.name,
        opportunity: activeReport.shareCard.topOpportunity,
        reportUrl: outreachUrl,
      })
    : "#"

  const filteredReports = useMemo(() => {
    const q = searchFilter.trim().toLowerCase()
    if (!q) return reports
    return reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.handle.toLowerCase().includes(q) ||
        r.primaryNiche.toLowerCase().includes(q) ||
        r.archetype.toLowerCase().includes(q)
    )
  }, [reports, searchFilter])

  return (
    <div className="space-y-6">
      {/* Admin Studio Header + Live Generator */}
      <Card className="p-5 sm:p-6 bg-white border-neutral-200 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-mono font-bold uppercase tracking-wider">
              <Megaphone className="w-3 h-3" />
              <span>Owner-Only Studio &amp; Outreach Kit</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-neutral-950 tracking-tight">
              Creator Intelligence Command &amp; Outreach Tools
            </h2>
            <p className="text-xs text-neutral-500">
              Generate reports, grab X replies &amp; cold DMs, export 2-page carousel PNGs, and manage saved reports. None of these marketing controls appear on public pages.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchReportsList}
            disabled={loadingList}
            className="text-xs gap-1.5 self-start md:self-center cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? "animate-spin" : ""}`} />
            <span>Refresh Archive</span>
          </Button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            runAdminAnalysis()
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="@handle, channel URL, or UC... channel ID"
              disabled={running}
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-neutral-300 bg-[#FAF9F6] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-3 h-11 rounded-xl border border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 cursor-pointer shrink-0 select-none">
            <input
              type="checkbox"
              checked={forceRefresh}
              onChange={(e) => setForceRefresh(e.target.checked)}
              className="accent-red-600"
            />
            <span>Force refresh</span>
          </label>
          <Button
            type="submit"
            disabled={running}
            className="h-11 px-5 rounded-xl bg-neutral-950 hover:bg-red-600 text-white text-xs font-bold gap-2 cursor-pointer shrink-0"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{running ? "Generating..." : "Generate Report"}</span>
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500">
          <span>Quick run:</span>
          {["@veritasium", "@Fireship", "@mkbhd", "@CleoAbram"].map((ex) => (
            <button
              key={ex}
              type="button"
              disabled={running}
              onClick={() => runAdminAnalysis(ex, false)}
              className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-mono font-semibold cursor-pointer transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>

        {running && (
          <div className="p-4 rounded-xl bg-[#090B10] text-white space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-red-400" />
                {stepLabel}
              </span>
              <span className="font-mono text-slate-400">
                {step}/{ANALYSIS_STEPS.length}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-red-500 transition-all duration-300"
                style={{ width: `${Math.max(10, (step / ANALYSIS_STEPS.length) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </Card>

      {/* Active Report: Admin Outreach & Asset Distribution Studio */}
      {activeReport && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-neutral-800 bg-[#090B10] text-white p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {activeReport.identity.avatarUrl ? (
                  <img
                    src={activeReport.identity.avatarUrl}
                    alt={activeReport.identity.title}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border-2 border-white/20 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-xl font-black shrink-0">
                    {activeReport.identity.title.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-black text-white truncate">
                      {activeReport.identity.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 text-[10px] font-mono font-bold uppercase">
                      {activeReport.archetype.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {activeReport.identity.handle} · {activeReport.identity.primaryNiche} ·{" "}
                    {formatCompact(activeReport.identity.subscriberCount)} subs ·{" "}
                    {formatCompact(activeReport.identity.medianViews)} median views
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="px-4 py-2 rounded-2xl bg-white/10 border border-white/15 text-center">
                  <p className="text-2xl font-black tabular-nums leading-none text-white">
                    {activeReport.scorecard.overallScore}
                  </p>
                  <p className="text-[10px] font-mono uppercase text-slate-400 mt-1">
                    Grade {activeReport.scorecard.grade}
                  </p>
                </div>
              </div>
            </div>

            {/* Direct Link & Share Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => copyText("outreach_link", outreachUrl)}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedKey === "outreach_link" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === "outreach_link" ? "Copied /report Link" : "Copy /report Link"}</span>
              </button>
              <button
                type="button"
                onClick={() => copyText("public_link", publicExploreUrl)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedKey === "public_link" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === "public_link" ? "Copied Public URL" : "Copy Public Report URL"}</span>
              </button>
              <a
                href={outreachUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Public View</span>
              </a>
              <a
                href={xShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-white text-neutral-950 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post to X</span>
              </a>
              <button
                type="button"
                onClick={() => runAdminAnalysis(activeReport.identity.handle, true)}
                disabled={running}
                className="ml-auto px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${running ? "animate-spin" : ""}`} />
                <span>Re-run Live</span>
              </button>
            </div>

            {/* Outreach Copy Generator */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                  X Reply &amp; Cold DM Copy Builder (Admin Only)
                </span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "helpful", label: "Direct & Helpful" },
                      { id: "hook", label: "Data Hook" },
                      { id: "short", label: "Short Punchy" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOutreachTone(t.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                        outreachTone === t.id
                          ? "bg-amber-400 text-neutral-950"
                          : "bg-white/10 text-slate-300 hover:bg-white/15"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
                      Public X Reply Copy
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText("reply", replyDraft)}
                      className="px-2.5 py-1 rounded-lg bg-white text-neutral-950 text-[10px] font-bold cursor-pointer"
                    >
                      {copiedKey === "reply" ? "Copied!" : "Copy Reply"}
                    </button>
                  </div>
                  <textarea
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    rows={6}
                    className="w-full rounded-xl bg-black/40 border border-white/10 p-3 text-xs text-slate-100 leading-relaxed focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-300">
                      Direct Message (DM) Copy
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText("dm", dmDraft)}
                      className="px-2.5 py-1 rounded-lg bg-white text-neutral-950 text-[10px] font-bold cursor-pointer"
                    >
                      {copiedKey === "dm" ? "Copied!" : "Copy DM"}
                    </button>
                  </div>
                  <textarea
                    value={dmDraft}
                    onChange={(e) => setDmDraft(e.target.value)}
                    rows={6}
                    className="w-full rounded-xl bg-black/40 border border-white/10 p-3 text-xs text-slate-100 leading-relaxed focus:outline-none focus:ring-1 focus:ring-sky-400"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2-Page Carousel Card Exporter */}
          <Card className="p-6 bg-white border-neutral-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-600">
                  Social Carousel Exporter · 1200 × 1350 PNG
                </span>
                <h4 className="text-lg font-black text-neutral-950 mt-1">
                  Download X &amp; LinkedIn Cards
                </h4>
                <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                  <strong>Page 1</strong> shows the Scorecard &amp; Radar. <strong>Page 2</strong> covers competitor positioning and top 3 ideas.
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase text-neutral-400">
                  Card Aesthetic
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "obsidian", label: "Obsidian Dark" },
                      { id: "cream", label: "Editorial Cream" },
                      { id: "blueprint", label: "Blueprint" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCardTheme(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                        cardTheme === t.id
                          ? "bg-neutral-950 text-white border-neutral-950"
                          : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() => handleDownload("both")}
                  disabled={downloading !== null}
                  className="bg-neutral-950 hover:bg-red-600 text-white text-xs font-bold gap-1.5 cursor-pointer"
                >
                  {downloading === "both" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Download Both Cards</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDownload("p1")}
                  disabled={downloading !== null}
                  className="text-xs font-semibold cursor-pointer"
                >
                  Page 1
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDownload("p2")}
                  disabled={downloading !== null}
                  className="text-xs font-semibold cursor-pointer"
                >
                  Page 2
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src={cardP1Url}
                  alt={`${activeReport.identity.title} Page 1 Card`}
                  className="w-full h-auto block"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src={cardP2Url}
                  alt={`${activeReport.identity.title} Page 2 Card`}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </Card>

          {/* Compact Internal Diagnostic Snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-5 bg-white border-neutral-200 space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-red-600" />
                <span>8-Dimension Snapshot</span>
              </h4>
              <div className="space-y-2">
                {activeReport.scorecard.dimensions.map((d) => (
                  <div key={d.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-neutral-800">{d.shortLabel}</span>
                      <span className="font-mono font-bold text-neutral-950">{d.score}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          d.score >= 82
                            ? "bg-emerald-500"
                            : d.score >= 65
                            ? "bg-sky-500"
                            : d.score >= 50
                            ? "bg-amber-500"
                            : "bg-rose-500"
                        }`}
                        style={{ width: `${Math.max(4, d.score)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 bg-white border-neutral-200 space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                <span>Top Bottlenecks</span>
              </h4>
              <div className="space-y-2.5">
                {activeReport.bottlenecks.slice(0, 3).map((b, i) => (
                  <div key={i} className="p-3 rounded-xl bg-rose-50/50 border border-rose-200/70 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-neutral-950">{b.title}</span>
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                        {b.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 leading-snug">{b.evidence}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 bg-white border-neutral-200 space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>Best Outreach Angles</span>
              </h4>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-950 space-y-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase text-amber-800">
                  <Flame className="w-3 h-3" /> Surprise Insight
                </span>
                <p>{activeReport.scorecard.surpriseInsight}</p>
              </div>
              <div className="space-y-1.5">
                {activeReport.opportunities.slice(0, 3).map((o, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-[11px]">
                    <p className="font-bold text-neutral-900">{o.title}</p>
                    <p className="text-neutral-500 mt-0.5">
                      <Swords className="w-3 h-3 inline mr-1" />
                      {o.recommendedFormat} · Est. {o.opportunityScore}/100
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Toggleable Full 6-Tab Report Preview Inside Admin Panel */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                Full Creator Report Card View
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowFullReport((v) => !v)}
                className="text-xs font-bold cursor-pointer"
              >
                {showFullReport ? "Hide Full Report" : "Expand Full 6-Tab Report"}
              </Button>
            </div>
            {showFullReport && (
              <div className="rounded-3xl border border-neutral-200 bg-[#FAF9F6] p-4 sm:p-6">
                <CreatorIntelligenceClient
                  key={activeReport.id}
                  initialReport={activeReport}
                  outreachMode
                  disableUrlSync
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Saved Reports Archive */}
      <Card className="p-5 sm:p-6 bg-white border-neutral-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-neutral-950">
              Saved Creator Intelligence Reports ({reports.length})
            </h3>
            <p className="text-xs text-neutral-500">
              Click any channel to load its outreach copy, carousel cards, and internal breakdown.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter handle, niche, archetype..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-neutral-200 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
          </div>
        </div>

        {listError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{listError}</span>
          </div>
        )}

        {loadingList ? (
          <div className="py-10 text-center text-xs text-neutral-400 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading report archive...</span>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-neutral-200 space-y-1">
            <p className="text-sm font-bold text-neutral-700">No saved reports yet</p>
            <p className="text-xs text-neutral-500">
              Enter any YouTube handle above to generate your first audit and outreach pack.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-neutral-200 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 text-neutral-500 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Channel</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Archetype</th>
                  <th className="p-3">Subs / Med Views</th>
                  <th className="p-3">Generated</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredReports.map((r) => {
                  const isActive = activeReport?.id === r.id
                  return (
                    <tr
                      key={r.id}
                      className={`transition-colors ${
                        isActive ? "bg-red-50/40" : "hover:bg-neutral-50/70"
                      }`}
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-2.5 min-w-[180px]">
                          {r.avatarUrl ? (
                            <img
                              src={r.avatarUrl}
                              alt={r.title}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-neutral-200 shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-xs shrink-0">
                              {r.title.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-neutral-950 truncate">{r.title}</p>
                            <p className="text-[10px] font-mono text-neutral-500 truncate">
                              {r.handle} · {r.primaryNiche}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border font-mono font-bold text-[11px] ${scoreTone(
                            r.overallScore
                          )}`}
                        >
                          {r.overallScore} · {r.grade}
                        </span>
                      </td>
                      <td className="p-3 text-neutral-700 whitespace-nowrap">{r.archetype}</td>
                      <td className="p-3 font-mono text-neutral-700 whitespace-nowrap">
                        {formatCompact(r.subscriberCount)} / {formatCompact(r.medianViews)}
                      </td>
                      <td className="p-3 font-mono text-[10px] text-neutral-500 whitespace-nowrap">
                        {new Date(r.generatedAt).toLocaleDateString()}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleLoadReport(r.id)}
                            disabled={loadingReportId === r.id}
                            className="px-2.5 py-1 rounded-lg bg-neutral-950 hover:bg-red-600 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            {loadingReportId === r.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : isActive ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            ) : null}
                            <span>{isActive ? "Loaded" : "Open Tools"}</span>
                          </button>
                          <a
                            href={`/report/${encodeURIComponent(r.handle)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open public report"
                            className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-600"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteReport(r.id)}
                            disabled={deletingId === r.id}
                            title="Delete report"
                            className="p-1.5 rounded-lg border border-neutral-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-neutral-500 cursor-pointer"
                          >
                            {deletingId === r.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
