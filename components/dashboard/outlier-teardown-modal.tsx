"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  ExternalLink,
  Flame,
  GitCompareArrows,
  LayoutGrid,
  Loader2,
  MessageSquareText,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Timer,
  UserPlus,
  X,
} from "lucide-react"
import {
  analyzeTitleAnatomy,
  generateRemixedAngles,
  type RemixedAngle,
} from "@/lib/angle-insights"
import { getAuthHeaders, getConnectedYouTubeChannel, getStoredSession } from "@/lib/api/auth"
import { getSavedAngles, isAngleSaved, removeSavedAngle, saveAngleItem } from "@/lib/saved-angles"

export interface OutlierTeardownTarget {
  video_id?: string
  id?: string
  title: string
  channel_name?: string
  channel?: string
  channel_title?: string
  thumbnail_url?: string
  thumbnail?: string
  youtube_url?: string
  outlier_ratio?: number
  multiplier?: number
  outlierScore?: number
  video_views?: number | string
  views?: number | string
  channel_avg_views?: number | string
}

interface FeedVideoPreview {
  id: string
  title: string
  channel: string
  views: string
  timeAgo: string
  duration: string
  thumbnail: string
  isUserDraft?: boolean
  isOutlierRef?: boolean
}

interface OutlierTeardownModalProps {
  outlier: OutlierTeardownTarget | null
  niche: string
  peerOutliers?: OutlierTeardownTarget[]
  userChannelContext?: {
    title?: string
    medianViews?: number
    winningPattern?: string
    subscriberCount?: number | string
  }
  onClose: () => void
}

function formatCompact(num: number | undefined): string {
  if (!num || num <= 0) return "—"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

export function OutlierTeardownModal({
  outlier,
  niche,
  peerOutliers = [],
  userChannelContext,
  onClose,
}: OutlierTeardownModalProps) {
  const [draftTitle, setDraftTitle] = useState("")
  const [draftThumbText, setDraftThumbText] = useState("")
  const [draftHook, setDraftHook] = useState("")
  const [showSafeZone, setShowSafeZone] = useState(true)
  const [feedMode, setFeedMode] = useState<"desktop" | "mobile">("desktop")
  const [feedPeers, setFeedPeers] = useState<FeedVideoPreview[]>([])
  const [loadingFeed, setLoadingFeed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [trackState, setTrackState] = useState<"idle" | "loading" | "tracked" | "error">("idle")
  const [trackMsg, setTrackMsg] = useState<string | null>(null)
  const [liveCount, setLiveCount] = useState<number | null>(null)
  const [xrayData, setXrayData] = useState<any | null>(null)
  const [loadingXray, setLoadingXray] = useState(false)
  const [aiDiagnosis, setAiDiagnosis] = useState<{
    headlineVerdict: string
    whyItWorkedOrFailed: string
    copyThis: string
    skipThis: string
    thumbTitleSynergy: string
    weakSpots: string[]
    angles: RemixedAngle[]
  } | null>(null)
  const [loadingAi, setLoadingAi] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  const session = useMemo(() => (typeof window !== "undefined" ? getStoredSession() : null), [outlier])
  const connectedChannel = useMemo(
    () => (typeof window !== "undefined" ? getConnectedYouTubeChannel() : null),
    [outlier]
  )
  const scopeId = session?.user?.id || connectedChannel?.id || "guest"

  const channelName = outlier?.channel_name || outlier?.channel || outlier?.channel_title || "YouTube Creator"
  const thumbUrl = outlier?.thumbnail_url || outlier?.thumbnail || (outlier?.video_id ? `https://i.ytimg.com/vi/${outlier.video_id}/hqdefault.jpg` : "")
  const multiplier = Number(outlier?.outlier_ratio ?? outlier?.multiplier ?? outlier?.outlierScore ?? 0)
  const views = Number(outlier?.video_views ?? outlier?.views ?? 0)
  const watchUrl = outlier?.youtube_url || (outlier?.video_id ? `https://www.youtube.com/watch?v=${outlier.video_id}` : undefined)

  const variations: RemixedAngle[] = useMemo(() => {
    if (aiDiagnosis?.angles && aiDiagnosis.angles.length > 0) {
      return aiDiagnosis.angles
    }
    if (!outlier) return []
    return generateRemixedAngles({
      sourceTitle: outlier.title,
      niche,
      channelName: connectedChannel?.title,
    })
  }, [aiDiagnosis, outlier, niche, connectedChannel?.title])

  useEffect(() => {
    if (!outlier) return
    const first = variations[0]
    const initialTitle = first?.title || outlier.title.slice(0, 50)
    setDraftTitle(initialTitle)
    setDraftThumbText(first?.thumbText || "KEY TWIST")
    setDraftHook(first?.hook10s || "")
    setShowSafeZone(true)
    setFeedMode("desktop")
    setTrackState("idle")
    setTrackMsg(null)
    setLiveCount(null)
    setSaved(isAngleSaved(initialTitle, scopeId))
  }, [outlier?.video_id, outlier?.title])

  useEffect(() => {
    if (!outlier) return
    setSaved(isAngleSaved(draftTitle, scopeId))
  }, [draftTitle, scopeId, outlier])

  useEffect(() => {
    if (!outlier) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [outlier, onClose])

  // Load real YouTube feed peers so the user can test their angle right next to real videos
  useEffect(() => {
    if (!outlier) return
    let cancelled = false
    setLoadingFeed(true)

    const fallbackPeers: FeedVideoPreview[] = peerOutliers
      .filter((p) => (p.video_id || p.id) !== (outlier.video_id || outlier.id))
      .slice(0, 4)
      .map((p, i) => ({
        id: String(p.video_id || p.id || `peer_${i}`),
        title: p.title,
        channel: p.channel_name || p.channel || p.channel_title || "Creator",
        views: p.video_views || p.views ? `${formatCompact(Number(p.video_views || p.views))} views` : "Live video",
        timeAgo: "Recently",
        duration: "12:18",
        thumbnail: p.thumbnail_url || p.thumbnail || (p.video_id ? `https://i.ytimg.com/vi/${p.video_id}/hqdefault.jpg` : ""),
      }))

    fetch(
      `/api/creator/feed-sim?title=${encodeURIComponent(outlier.title)}&niche=${encodeURIComponent(niche)}&limit=8`,
      { credentials: "include", headers: getAuthHeaders() }
    )
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return
        const vids = json?.data?.videos
        if (Array.isArray(vids) && vids.length > 0) {
          setLiveCount(json?.data?.unique_channels || vids.length)
          setFeedPeers(
            vids
              .filter((v: any) => v.id !== outlier.video_id)
              .slice(0, 4)
              .map((v: any) => ({
                id: String(v.id),
                title: String(v.title || ""),
                channel: String(v.channel || "Creator"),
                views: String(v.views || "10K views"),
                timeAgo: String(v.timeAgo || "Recently"),
                duration: String(v.duration || "10:15"),
                thumbnail: String(v.thumbnail || ""),
              }))
          )
        } else {
          setFeedPeers(fallbackPeers)
        }
      })
      .catch(() => {
        if (!cancelled) setFeedPeers(fallbackPeers)
      })
      .finally(() => {
        if (!cancelled) setLoadingFeed(false)
      })

    return () => {
      cancelled = true
    }
  }, [outlier?.video_id, outlier?.title, niche])

  // Load REAL Gemini outlier diagnosis + 3 original channel-calibrated angles
  useEffect(() => {
    if (!outlier) {
      setAiDiagnosis(null)
      setAiError(null)
      return
    }
    let cancelled = false
    setLoadingAi(true)
    setAiError(null)
    setAiDiagnosis(null)
    fetch("/api/creator/diagnose-angle", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({
        mode: "outlier",
        sourceTitle: outlier.title,
        sourceChannel: channelName,
        videoId: outlier.video_id,
        outlierRatio: multiplier || undefined,
        views: views || undefined,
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
      .then((res) => res.json().then((j) => ({ ok: res.ok, j })))
      .then(({ ok, j }) => {
        if (cancelled) return
        if (!ok || !j?.diagnosis) {
          setAiError(j?.error || "Gemini diagnosis unavailable right now.")
          return
        }
        setAiDiagnosis(j.diagnosis)
        const firstAi = j.diagnosis.angles?.[0]
        if (firstAi) {
          setDraftTitle(firstAi.title)
          setDraftThumbText(firstAi.thumbText)
          setDraftHook(firstAi.hook10s)
        }
      })
      .catch(() => {
        if (!cancelled) setAiError("Network error running Gemini diagnosis.")
      })
      .finally(() => {
        if (!cancelled) setLoadingAi(false)
      })
    return () => {
      cancelled = true
    }
  }, [outlier?.video_id, outlier?.title, niche])

  // Load real X-Ray + Comment-Gap Miner insights for this outlier
  useEffect(() => {
    if (!outlier?.video_id) {
      setXrayData(null)
      return
    }
    let cancelled = false
    setLoadingXray(true)
    fetch(
      `/api/creator/video-xray?videoId=${encodeURIComponent(outlier.video_id)}&niche=${encodeURIComponent(niche)}`,
      { credentials: "include", headers: getAuthHeaders() }
    )
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json?.xray) setXrayData(json.xray)
      })
      .catch(() => {
        if (!cancelled) setXrayData(null)
      })
      .finally(() => {
        if (!cancelled) setLoadingXray(false)
      })
    return () => {
      cancelled = true
    }
  }, [outlier?.video_id, niche])

  if (!outlier) return null

  const sourceAnatomy = analyzeTitleAnatomy(outlier.title)
  const draftAnatomy = analyzeTitleAnatomy(draftTitle)
  const thumbWordCount = draftThumbText.trim().split(/\s+/).filter(Boolean).length
  const pctUsed = Math.min(100, Math.round((draftTitle.length / 52) * 100))

  const handleTrackChannel = async () => {
    setTrackState("loading")
    setTrackMsg(null)
    try {
      const res = await fetch("/api/creator/competitors", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ handle: channelName }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setTrackState("error")
        setTrackMsg(json?.error || "Could not track channel right now.")
        return
      }
      setTrackState("tracked")
      setTrackMsg(json?.already_tracked ? "Already tracked." : "Channel tracked!")
    } catch {
      setTrackState("error")
      setTrackMsg("Network error tracking channel.")
    }
  }

  const handleToggleSave = () => {
    const key = draftTitle.trim().toLowerCase()
    if (!key) return
    if (saved) {
      const existing = getSavedAngles(scopeId).find((x) => x.title.trim().toLowerCase() === key)
      if (existing) removeSavedAngle(existing.id, scopeId)
      setSaved(false)
    } else {
      saveAngleItem(
        {
          title: draftTitle.trim(),
          thumbText: draftThumbText.trim(),
          hook10s: draftHook.trim(),
          sourceTitle: outlier.title,
          sourceChannel: channelName,
          sourceVideoId: outlier.video_id,
          sourceThumbUrl: thumbUrl,
          outlierRatio: multiplier || undefined,
          niche,
        },
        scopeId
      )
      setSaved(true)
    }
  }

  const handleCopyPack = () => {
    const text = [
      `Title (${draftTitle.length} chars): ${draftTitle}`,
      `Thumbnail Text: ${draftThumbText}`,
      draftHook ? `10s Opening Hook: ${draftHook}` : "",
      `Inspired by: ${channelName} (${multiplier > 0 ? `${multiplier.toFixed(1)}x` : "Outlier"})`,
    ]
      .filter(Boolean)
      .join("\n")
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const simulatedGrid: FeedVideoPreview[] = [
    {
      id: "user_draft",
      title: draftTitle || "Your Remixed Title",
      channel: connectedChannel?.title || "Your Channel",
      views: connectedChannel?.subscriberCount ? "New upload" : "Your test draft",
      timeAgo: "Just now",
      duration: "DRAFT",
      thumbnail: thumbUrl,
      isUserDraft: true,
    },
    {
      id: outlier.video_id || "outlier_ref",
      title: outlier.title,
      channel: channelName,
      views: views > 0 ? `${formatCompact(views)} views` : "Outlier",
      timeAgo: multiplier > 0 ? `${multiplier.toFixed(1)}× avg` : "Trending",
      duration: xrayData?.durationFormatted || "—",
      thumbnail: thumbUrl,
      isOutlierRef: true,
    },
    ...feedPeers.slice(0, feedMode === "mobile" ? 2 : 4),
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Outlier Teardown and Remix Studio"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Bar */}
        <div className="px-5 py-4 bg-slate-950 text-white flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/30 text-orange-300 text-[10px] font-bold uppercase tracking-wider">
                <Flame className="w-3 h-3" />
                <span>Outlier Teardown Studio</span>
              </span>
              {multiplier > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold">
                  {multiplier.toFixed(1)}× Channel Avg
                </span>
              )}
              {views > 0 && (
                <span className="text-[11px] font-mono text-slate-300">
                  {formatCompact(views)} views
                </span>
              )}
              <span className="text-[11px] text-slate-400">· {niche}</span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-1">
              Test Your Angle Against &ldquo;{outlier.title}&rdquo;
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTrackChannel}
              disabled={trackState === "loading" || trackState === "tracked"}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60 transition-colors"
            >
              {trackState === "loading" ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : trackState === "tracked" ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <UserPlus className="w-3 h-3" />
              )}
              <span>{trackState === "tracked" ? "Tracked" : `Track ${channelName}`}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close outlier teardown"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#F8FAFC]">
          {trackMsg && (
            <div
              className={`px-3 py-2 rounded-lg text-xs font-medium border ${
                trackState === "error"
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700"
              }`}
            >
              {trackMsg}
            </div>
          )}

          {/* REAL Gemini Diagnosis Summary */}
          {loadingAi ? (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 flex items-center gap-2.5 text-xs font-semibold text-blue-900">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
              <span>Running real Gemini diagnosis on this outlier + viewer comments for {connectedChannel?.title || "your channel"}…</span>
            </div>
          ) : aiError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              Gemini diagnosis note: {aiError}
            </div>
          ) : aiDiagnosis ? (
            <div className="rounded-2xl border border-blue-200 bg-white p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-bold text-slate-900">{aiDiagnosis.headlineVerdict}</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{aiDiagnosis.whyItWorkedOrFailed}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200/80">
                  <strong className="text-emerald-800 uppercase text-[10px] block mb-0.5">Copy This Mechanism</strong>
                  <span className="text-slate-800">{aiDiagnosis.copyThis}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80">
                  <strong className="text-amber-800 uppercase text-[10px] block mb-0.5">Skip / Beat This</strong>
                  <span className="text-slate-800">{aiDiagnosis.skipThis}</span>
                </div>
              </div>
            </div>
          ) : null}

          {/* Section 1: Side-by-Side Outlier Forensics vs Your Remix Sandbox */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT: Original Outlier Forensics */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Original Outlier ({channelName})
                </span>
                <button
                  type="button"
                  onClick={() => setShowSafeZone((v) => !v)}
                  className="text-[10px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{showSafeZone ? "Hide" : "Show"} Safe Zone</span>
                </button>
              </div>

              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                {thumbUrl && (
                  <img
                    src={thumbUrl}
                    alt={outlier.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                {showSafeZone && (
                  <div
                    className="absolute bottom-0 right-0 w-[24%] h-[26%] bg-rose-600/35 border-t-2 border-l-2 border-dashed border-rose-300 flex items-center justify-center p-1"
                    title="YouTube duration badge zone (~24% x 26%) — keep faces and text out"
                  >
                    <span className="text-[8px] font-mono font-bold text-white bg-black/80 px-1.5 py-0.5 rounded">
                      {xrayData?.durationFormatted || "TIMER"}
                    </span>
                  </div>
                )}
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/85 text-white font-mono text-[10px] font-bold">
                  {sourceAnatomy.length} chars
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-900 leading-snug">
                  <span className="text-slate-900">{sourceAnatomy.mobileVisible}</span>
                  {sourceAnatomy.isTruncatedOnMobile && (
                    <span className="text-rose-500 line-through">{sourceAnatomy.mobileTruncated}</span>
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {sourceAnatomy.triggers.slice(0, 3).map((t, idx) => (
                    <span
                      key={idx}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        t.kind === "positive"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {t.label}
                    </span>
                  ))}
                </div>
                {watchUrl && (
                  <a
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline pt-1"
                  >
                    <span>Watch original on YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* RIGHT: Your Angle Sandbox */}
            <div className="lg:col-span-7 rounded-2xl border border-blue-200 bg-white p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Your Angle Sandbox</span>
                </span>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  Packaging Score: {draftAnatomy.score}/100
                </span>
              </div>

              {/* 1-Click Angle Variation Chips */}
              <div className="flex flex-wrap gap-1.5">
                {variations.map((v) => {
                  const active = draftTitle === v.title
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setDraftTitle(v.title)
                        setDraftThumbText(v.thumbText)
                        setDraftHook(v.hook10s)
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                        active
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {v.label}
                    </button>
                  )
                })}
              </div>

              {/* Editable Title + Live 52-char Mobile Cutoff Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <label htmlFor="outlier-draft-title" className="font-bold text-slate-800">
                    Your Title Draft (aim for ≤ 52 chars)
                  </label>
                  <span
                    className={`font-mono font-bold ${
                      draftTitle.length > 54
                        ? "text-rose-600"
                        : draftTitle.length > 52
                        ? "text-amber-600"
                        : "text-emerald-700"
                    }`}
                  >
                    {draftTitle.length}/52 chars
                  </span>
                </div>
                <input
                  id="outlier-draft-title"
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  placeholder="Write your mobile-safe title..."
                />
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      draftTitle.length > 54
                        ? "bg-rose-500"
                        : draftTitle.length > 52
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${pctUsed}%` }}
                  />
                </div>
                {draftAnatomy.isTruncatedOnMobile && (
                  <p className="text-[11px] text-rose-600">
                    On mobile, &ldquo;{draftAnatomy.mobileTruncated}&rdquo; gets cut off. Tighten it so the payoff stays visible.
                  </p>
                )}
              </div>

              {/* Thumbnail Text Overlay Idea (2–4 words) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="outlier-thumb-text" className="font-bold text-slate-800">
                      Thumbnail Text (2–4 words)
                    </label>
                    <span
                      className={`font-mono font-bold ${
                        thumbWordCount > 4 ? "text-amber-600" : "text-emerald-700"
                      }`}
                    >
                      {thumbWordCount} words
                    </span>
                  </div>
                  <input
                    id="outlier-thumb-text"
                    type="text"
                    value={draftThumbText}
                    onChange={(e) => setDraftThumbText(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-black tracking-wide text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                    placeholder="e.g. MYTH BUSTED"
                  />
                  <p className="text-[10px] text-slate-500">
                    Don&apos;t repeat the title verbatim. Keep clear of the bottom-right timer.
                  </p>
                </div>

                {/* Live Mini Overlay Preview */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                  {thumbUrl && (
                    <img
                      src={thumbUrl}
                      alt="Draft thumbnail concept"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-55"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-center p-3">
                    <span className="text-base sm:text-lg font-black text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] max-w-[75%] leading-tight">
                      {draftThumbText || "YOUR HOOK"}
                    </span>
                  </div>
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[9px] font-bold">
                    DRAFT
                  </span>
                </div>
              </div>

              {/* 10s Opening Spoken Hook */}
              {draftHook && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900">Suggested 10s Spoken Hook: </span>
                  <span className="italic">{draftHook}</span>
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Live YouTube Feed Simulation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
                  <span>Live YouTube Feed Simulation — Would Yours Steal the Click?</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  {liveCount
                    ? `Comparing your draft directly against the outlier and ${liveCount} real niche creators.`
                    : "Previewing your draft side-by-side against the breakthrough outlier."}
                </p>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px]">
                <button
                  type="button"
                  onClick={() => setFeedMode("desktop")}
                  className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    feedMode === "desktop" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeedMode("mobile")}
                  className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    feedMode === "mobile" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  <span>Phone</span>
                </button>
              </div>
            </div>

            {loadingFeed ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-40 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
                ))}
              </div>
            ) : (
              <div
                className={
                  feedMode === "mobile"
                    ? "max-w-sm mx-auto space-y-3 border border-slate-200 rounded-2xl p-3 bg-slate-50"
                    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                }
              >
                {simulatedGrid.map((card) => (
                  <div
                    key={card.id}
                    className={`rounded-xl overflow-hidden border bg-white ${
                      card.isUserDraft
                        ? "border-blue-500 ring-2 ring-blue-500/20"
                        : card.isOutlierRef
                        ? "border-orange-300 ring-1 ring-orange-200"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="relative aspect-video bg-slate-900 overflow-hidden">
                      {card.thumbnail && (
                        <img
                          src={card.thumbnail}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${card.isUserDraft ? "opacity-60" : ""}`}
                        />
                      )}
                      {card.isUserDraft && (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-center p-2.5">
                            <span className="text-sm font-black text-white drop-shadow leading-tight max-w-[75%]">
                              {draftThumbText || "YOUR HOOK"}
                            </span>
                          </div>
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[9px] font-bold uppercase">
                            Your Draft
                          </span>
                        </>
                      )}
                      {card.isOutlierRef && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-orange-600 text-white text-[9px] font-bold uppercase">
                          Outlier
                        </span>
                      )}
                      <span className="absolute bottom-1.5 right-1.5 px-1 py-0.5 rounded bg-black/85 text-white font-mono text-[9px] font-bold">
                        {card.duration}
                      </span>
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                        {feedMode === "mobile" && card.title.length > 50
                          ? `${card.title.slice(0, 50)}…`
                          : card.title}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {card.channel} · {card.views} · {card.timeAgo}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: Viewer Comment-Gaps & Video X-Ray (Chapters, VPH, Questions) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <MessageSquareText className="w-3.5 h-3.5 text-emerald-600" />
                <span>Video X-Ray &amp; Viewer Comment Gaps</span>
              </h3>
              {xrayData?.metrics?.viewsPerHour ? (
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {Number(xrayData.metrics.viewsPerHour).toLocaleString()} views/hr
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {xrayData.metrics.engagementRate}% eng.
                  </span>
                  {xrayData.scriptDiagnostic?.hookLandsAtFormatted && (
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1">
                      <Timer className="w-2.5 h-2.5" />
                      Hook lands {xrayData.scriptDiagnostic.hookLandsAtFormatted}
                    </span>
                  )}
                </div>
              ) : null}
            </div>

            {loadingXray ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
                <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
              </div>
            ) : !xrayData ? (
              <p className="text-xs text-slate-500">
                Open this video in YouTube with the PreYT extension for full live transcript &amp; hook timing diagnostics.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Unanswered Viewer Questions (Next Video Ideas)
                  </p>
                  {xrayData.commentInsights?.viewerQuestions?.length > 0 ? (
                    <div className="space-y-1.5">
                      {xrayData.commentInsights.viewerQuestions.slice(0, 4).map((q: any, i: number) => (
                        <div key={i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 space-y-1">
                          <p className="leading-snug">&ldquo;{q.text}&rdquo;</p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            {q.author} · {q.likes} likes
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      No top-question comments surfaced yet — use the Angles Sandbox above to test a fresh curiosity gap.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Structure &amp; Chapter Pacing
                  </p>
                  <div className="space-y-1.5">
                    {(xrayData.chapters?.length > 0
                      ? xrayData.chapters.slice(0, 6)
                      : xrayData.scriptDiagnostic?.structure || []
                    ).map((ch: any, i: number) => (
                      <div key={i} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                        <span className="font-mono font-bold text-blue-700 shrink-0">{ch.time}</span>
                        <span className="text-slate-700 truncate flex-1">{ch.label}</span>
                        {ch.role && (
                          <span className="text-[9px] font-bold uppercase text-slate-400 shrink-0">{ch.role}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                saved
                  ? "bg-blue-50 border-blue-200 text-blue-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{saved ? "Saved to Swipe File" : "Save Angle"}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyPack}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied Pack" : "Copy Pack"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/analyze?tab=compare&title=${encodeURIComponent(draftTitle)}`}
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>A/B Split Lab</span>
            </Link>
            <Link
              href={`/dashboard/analyze?title=${encodeURIComponent(draftTitle)}`}
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>Full Audit in Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
