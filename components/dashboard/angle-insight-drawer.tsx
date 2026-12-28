"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Smartphone,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react"
import {
  analyzeTitleAnatomy,
  THUMBNAIL_SAFE_ZONE_CHECKLIST,
  type RemixedAngle,
} from "@/lib/angle-insights"
import { getAuthHeaders, getConnectedYouTubeChannel, getStoredSession } from "@/lib/api/auth"
import { getSavedAngles, isAngleSaved, removeSavedAngle, saveAngleItem } from "@/lib/saved-angles"

export interface CompetitorInsightTarget {
  mode: "working" | "avoid"
  headline: string
  detail: string
  competitor_channel: string
  competitor_video_title: string
  video_id?: string
  youtube_url?: string
  thumbnail_url?: string
  outlier_ratio?: number
  views_formatted?: string
}

interface RealDiagnosisPayload {
  headlineVerdict: string
  whyItWorkedOrFailed: string
  copyThis: string
  skipThis: string
  thumbTitleSynergy: string
  weakSpots: string[]
  angles: RemixedAngle[]
}

interface AngleInsightDrawerProps {
  target: CompetitorInsightTarget | null
  niche: string
  userChannelContext?: {
    title?: string
    medianViews?: number
    winningPattern?: string
    subscriberCount?: number | string
  }
  onClose: () => void
}

export function AngleInsightDrawer({
  target,
  niche,
  userChannelContext,
  onClose,
}: AngleInsightDrawerProps) {
  const [selectedAngleId, setSelectedAngleId] = useState<string>("ai_0")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [savedTitles, setSavedTitles] = useState<Set<string>>(new Set())
  const [diagnosis, setDiagnosis] = useState<RealDiagnosisPayload | null>(null)
  const [loading, setLoading] = useState(false)
  const [diagError, setDiagError] = useState<string | null>(null)
  const [aiModel, setAiModel] = useState<string | null>(null)
  const [trackingState, setTrackingState] = useState<"idle" | "loading" | "tracked" | "error">("idle")
  const [trackingMsg, setTrackingMsg] = useState<string | null>(null)

  const session = useMemo(() => (typeof window !== "undefined" ? getStoredSession() : null), [target])
  const connectedChannel = useMemo(
    () => (typeof window !== "undefined" ? getConnectedYouTubeChannel() : null),
    [target]
  )
  const scopeId = session?.user?.id || connectedChannel?.id || "guest"

  const runDiagnosis = async (t: CompetitorInsightTarget) => {
    setLoading(true)
    setDiagError(null)
    setDiagnosis(null)
    try {
      const res = await fetch("/api/creator/diagnose-angle", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          mode: t.mode === "avoid" ? "mistake" : "competitor",
          sourceTitle: t.competitor_video_title || t.headline,
          sourceChannel: t.competitor_channel,
          videoId: t.video_id,
          outlierRatio: t.outlier_ratio,
          views: t.views_formatted,
          niche,
          userChannel:
            userChannelContext?.title || connectedChannel?.title
              ? {
                  title: userChannelContext?.title || connectedChannel?.title,
                  medianViews: userChannelContext?.medianViews,
                  winningPattern: userChannelContext?.winningPattern,
                  subscriberCount:
                    userChannelContext?.subscriberCount ?? connectedChannel?.subscriberCount,
                }
              : undefined,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.diagnosis) {
        setDiagError(json?.error || "Gemini diagnosis unavailable right now.")
        return
      }
      setDiagnosis(json.diagnosis as RealDiagnosisPayload)
      setAiModel(json.aiModel || "Gemini")
      if (json.diagnosis.angles?.[0]?.id) {
        setSelectedAngleId(json.diagnosis.angles[0].id)
      }
    } catch {
      setDiagError("Network error calling Gemini diagnosis.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!target) return
    setTrackingState("idle")
    setTrackingMsg(null)
    const saved = getSavedAngles(scopeId)
    setSavedTitles(new Set(saved.map((x) => x.title.trim().toLowerCase())))
    runDiagnosis(target)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, scopeId])

  useEffect(() => {
    if (!target) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [target, onClose])

  const anatomy = useMemo(
    () => analyzeTitleAnatomy(target?.competitor_video_title || target?.headline || ""),
    [target]
  )

  if (!target) return null

  const watchUrl =
    target.youtube_url ||
    (target.video_id ? `https://www.youtube.com/watch?v=${target.video_id}` : undefined)
  const thumbUrl =
    target.thumbnail_url ||
    (target.video_id ? `https://i.ytimg.com/vi/${target.video_id}/hqdefault.jpg` : undefined)

  const angles = diagnosis?.angles || []
  const selectedAngle = angles.find((a) => a.id === selectedAngleId) || angles[0]

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(id)
    window.setTimeout(() => setCopiedId(null), 1600)
  }

  const handleToggleSave = (angle: { title: string; thumbText?: string; hook10s?: string }) => {
    const key = angle.title.trim().toLowerCase()
    if (isAngleSaved(angle.title, scopeId)) {
      const existing = getSavedAngles(scopeId).find((x) => x.title.trim().toLowerCase() === key)
      if (existing) removeSavedAngle(existing.id, scopeId)
      setSavedTitles((prev) => {
        const next = new Set(prev)
        next.delete(key)
        return next
      })
    } else {
      saveAngleItem(
        {
          title: angle.title,
          thumbText: angle.thumbText,
          hook10s: angle.hook10s,
          sourceTitle: target.competitor_video_title,
          sourceChannel: target.competitor_channel,
          sourceVideoId: target.video_id,
          sourceThumbUrl: thumbUrl,
          outlierRatio: target.outlier_ratio,
          niche,
        },
        scopeId
      )
      setSavedTitles((prev) => new Set(prev).add(key))
    }
  }

  const handleTrackCompetitor = async () => {
    if (!target.competitor_channel) return
    setTrackingState("loading")
    setTrackingMsg(null)
    try {
      const res = await fetch("/api/creator/competitors", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ handle: target.competitor_channel }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setTrackingState("error")
        setTrackingMsg(json?.error || "Could not track channel right now.")
        return
      }
      setTrackingState("tracked")
      setTrackingMsg(json?.already_tracked ? "Already in your watchlist." : "Added to your watchlist!")
    } catch {
      setTrackingState("error")
      setTrackingMsg("Network error tracking channel.")
    }
  }

  const activeHandoffTitle = selectedAngle?.title || target.competitor_video_title

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Real Angle Diagnosis"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-xl h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  target.mode === "working"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {target.mode === "working" ? "Gemini Angle Diagnosis" : "Mistake → Fix Diagnosis"}
              </span>
              {aiModel && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>{aiModel}</span>
                </span>
              )}
              {target.outlier_ratio ? (
                <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-mono font-bold text-slate-700">
                  {Number(target.outlier_ratio).toFixed(1)}× · {target.views_formatted || "Outlier"}
                </span>
              ) : null}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
              {target.headline}
            </h2>
            <p className="text-xs text-slate-500 truncate">
              @{target.competitor_channel} · {niche}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close angle drawer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Source Video Snapshot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex gap-3">
            {thumbUrl && (
              <div className="w-32 aspect-video rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                <img
                  src={thumbUrl}
                  alt={target.competitor_video_title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                &ldquo;{target.competitor_video_title}&rdquo;
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {watchUrl && (
                  <a
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    <span>Watch source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleTrackCompetitor}
                  disabled={trackingState === "loading" || trackingState === "tracked"}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-[10px] font-semibold text-slate-700 cursor-pointer disabled:opacity-60"
                >
                  {trackingState === "loading" ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : trackingState === "tracked" ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <UserPlus className="w-3 h-3" />
                  )}
                  <span>{trackingState === "tracked" ? "Tracked" : `Track @${target.competitor_channel}`}</span>
                </button>
                {trackingMsg && (
                  <span className={`text-[10px] font-medium ${trackingState === "error" ? "text-red-600" : "text-emerald-700"}`}>
                    {trackingMsg}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Mobile 50-char Title Cutoff */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                <span>Mobile 50-Char Cutoff</span>
              </h3>
              <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                {anatomy.length} chars
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 text-xs font-medium leading-relaxed">
              <span className="text-emerald-300">{anatomy.mobileVisible}</span>
              {anatomy.isTruncatedOnMobile && (
                <span className="text-rose-400/80 line-through">{anatomy.mobileTruncated}</span>
              )}
            </div>
          </div>

          {/* REAL GEMINI DIAGNOSIS */}
          {loading ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-6 flex flex-col items-center justify-center gap-2 text-center">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <p className="text-xs font-bold text-slate-900">
                Running real Gemini diagnosis on this video + real viewer comments…
              </p>
              <p className="text-[11px] text-slate-500">
                Calibrating angles for {connectedChannel?.title || `your ${niche} channel`}.
              </p>
            </div>
          ) : diagError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-2">
              <p className="text-xs font-bold text-red-800">Real Gemini diagnosis couldn&apos;t run</p>
              <p className="text-xs text-red-700">{diagError}</p>
              <button
                type="button"
                onClick={() => runDiagnosis(target)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-bold text-red-700 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry Gemini Diagnosis</span>
              </button>
            </div>
          ) : diagnosis ? (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 leading-snug">
                    {diagnosis.headlineVerdict}
                  </p>
                  <button
                    type="button"
                    onClick={() => runDiagnosis(target)}
                    title="Re-run Gemini diagnosis"
                    className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {diagnosis.whyItWorkedOrFailed}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                    <p className="text-[10px] font-bold uppercase text-emerald-800">Copy This</p>
                    <p className="text-[11px] text-slate-800 leading-relaxed">{diagnosis.copyThis}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200/80 space-y-1">
                    <p className="text-[10px] font-bold uppercase text-amber-800">Skip This</p>
                    <p className="text-[11px] text-slate-800 leading-relaxed">{diagnosis.skipThis}</p>
                  </div>
                </div>

                {diagnosis.thumbTitleSynergy && (
                  <p className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 leading-relaxed">
                    <strong>Thumb + Title Synergy:</strong> {diagnosis.thumbTitleSynergy}
                  </p>
                )}

                {diagnosis.weakSpots.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Weak Spots to Beat
                    </p>
                    <ul className="space-y-1 text-[11px] text-slate-700">
                      {diagnosis.weakSpots.map((w, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* 3 Real Original Gemini Angles */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900">
                  3 Original Angles Calibrated for {connectedChannel?.title || "Your Channel"}
                </h3>
                {angles.map((angle) => {
                  const isSelected = selectedAngle?.id === angle.id
                  const isSaved = savedTitles.has(angle.title.trim().toLowerCase())
                  return (
                    <div
                      key={angle.id}
                      onClick={() => setSelectedAngleId(angle.id)}
                      className={`rounded-xl border p-3.5 space-y-2 cursor-pointer transition-all ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/20"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-700">
                          {angle.label}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                          {angle.title.length}/52 chars
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-snug">{angle.title}</p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono font-bold text-[10px]">
                          THUMB: {angle.thumbText}
                        </span>
                        <span className="text-slate-600">{angle.whyItWorks}</span>
                      </div>
                      <p className="text-[11px] text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 italic leading-relaxed">
                        <span className="font-semibold not-italic text-slate-900">15s Opening Hook: </span>
                        &ldquo;{angle.hook10s}&rdquo;
                      </p>
                      <div className="flex items-center justify-end gap-3 pt-1 text-[11px]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleToggleSave(angle)
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-3.5 h-3.5 text-blue-600" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          <span>{isSaved ? "Saved" : "Save Angle"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCopy(
                              angle.id,
                              `${angle.title}\nThumb: ${angle.thumbText}\n15s Hook: ${angle.hook10s}`
                            )
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          {copiedId === angle.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === angle.id ? "Copied Pack" : "Copy Pack"}</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          ) : null}

          {/* Safe-Zone Reference */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-slate-600" />
              <span>Thumbnail Layout &amp; Duration Badge Safe Zone</span>
            </h3>
            <ul className="space-y-1.5 text-[11px] text-slate-600">
              {THUMBNAIL_SAFE_ZONE_CHECKLIST.map((line, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/dashboard/analyze?view=mobile&title=${encodeURIComponent(activeHandoffTitle)}`}
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Preview on Phone</span>
          </Link>
          <Link
            href={`/dashboard/analyze?title=${encodeURIComponent(activeHandoffTitle)}`}
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>Send Selected Angle to Audit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
