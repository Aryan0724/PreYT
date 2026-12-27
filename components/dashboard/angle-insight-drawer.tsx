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
  Smartphone,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react"
import {
  analyzeTitleAnatomy,
  clampMobileTitle,
  generateMistakeFixes,
  generateRemixedAngles,
  THUMBNAIL_SAFE_ZONE_CHECKLIST,
  type RemixedAngle,
} from "@/lib/angle-insights"
import { getAuthHeaders, getConnectedYouTubeChannel, getStoredSession } from "@/lib/api/auth"
import { isAngleSaved, removeSavedAngle, saveAngleItem, getSavedAngles } from "@/lib/saved-angles"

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

interface AngleInsightDrawerProps {
  target: CompetitorInsightTarget | null
  niche: string
  onClose: () => void
}

export function AngleInsightDrawer({ target, niche, onClose }: AngleInsightDrawerProps) {
  const [selectedAngleId, setSelectedAngleId] = useState<string>("curiosity")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [savedTitles, setSavedTitles] = useState<Set<string>>(new Set())
  const [liveAngles, setLiveAngles] = useState<RemixedAngle[]>([])
  const [loadingLive, setLoadingLive] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)
  const [trackingState, setTrackingState] = useState<"idle" | "loading" | "tracked" | "error">("idle")
  const [trackingMsg, setTrackingMsg] = useState<string | null>(null)

  const session = useMemo(() => (typeof window !== "undefined" ? getStoredSession() : null), [target])
  const connectedChannel = useMemo(
    () => (typeof window !== "undefined" ? getConnectedYouTubeChannel() : null),
    [target]
  )
  const scopeId = session?.user?.id || connectedChannel?.id || "guest"

  useEffect(() => {
    if (!target) return
    setSelectedAngleId("curiosity")
    setLiveAngles([])
    setLiveError(null)
    setTrackingState("idle")
    setTrackingMsg(null)
    const saved = getSavedAngles(scopeId)
    setSavedTitles(new Set(saved.map((x) => x.title.trim().toLowerCase())))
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

  const baseAngles = useMemo(() => {
    if (!target) return []
    return generateRemixedAngles({
      sourceTitle: target.competitor_video_title || target.headline,
      niche,
      channelName: connectedChannel?.title,
    })
  }, [target, niche, connectedChannel?.title])

  const mistakeFixes = useMemo(() => {
    if (!target) return []
    return generateMistakeFixes(target.competitor_video_title || target.headline)
  }, [target])

  const displayAngles = liveAngles.length > 0 ? liveAngles : baseAngles
  const selectedAngle = displayAngles.find((a) => a.id === selectedAngleId) || displayAngles[0]

  if (!target) return null

  const watchUrl =
    target.youtube_url ||
    (target.video_id ? `https://www.youtube.com/watch?v=${target.video_id}` : undefined)
  const thumbUrl =
    target.thumbnail_url ||
    (target.video_id ? `https://i.ytimg.com/vi/${target.video_id}/hqdefault.jpg` : undefined)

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

  const handleGenerateLiveAngles = async () => {
    setLoadingLive(true)
    setLiveError(null)
    try {
      const res = await fetch("/api/creator/ideas/generate", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          topic: `${anatomy.topicCore} ${niche}`.trim(),
        }),
      })
      const json = await res.json().catch(() => ({}))
      const ideas = json?.data?.ideas || json?.ideas || []
      if (!res.ok || !Array.isArray(ideas) || ideas.length === 0) {
        setLiveError(json?.error || "Could not fetch fresh ideas right now — showing instant blueprints.")
        return
      }
      const mapped: RemixedAngle[] = ideas.slice(0, 3).map((idea: any, i: number) => ({
        id: `live_${i}`,
        label:
          i === 0 ? "Curiosity Gap" : i === 1 ? "Contrarian / Stakes" : "Specific Proof",
        title: clampMobileTitle(String(idea.title_concept || idea.title || anatomy.topicCore), 52),
        thumbText: String(idea.angle || "KEY TWIST")
          .replace(/[^\w\s]/g, " ")
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 3)
          .join(" ")
          .toUpperCase() || "KEY TWIST",
        hook10s: String(idea.hook || `"Here's the twist on ${anatomy.topicCore.toLowerCase()} nobody mentions."`),
        whyItWorks: String(idea.why_now || idea.evidence || "Grounded in live YouTube topic velocity."),
      }))
      setLiveAngles(mapped)
      if (mapped[0]) setSelectedAngleId(mapped[0].id)
    } catch {
      setLiveError("Network error while fetching fresh angles.")
    } finally {
      setLoadingLive(false)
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

  const activeHandoffTitle =
    target.mode === "avoid"
      ? mistakeFixes[0]?.rewrite || target.competitor_video_title
      : selectedAngle?.title || target.competitor_video_title

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Competitor Angle Blueprint"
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
                {target.mode === "working" ? "Competitor Angle Blueprint" : "Mistake → Fix Rewriter"}
              </span>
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
          {/* Source Snapshot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
            <div className="flex gap-3">
              {thumbUrl && (
                <div className="w-32 aspect-video rounded-lg overflow-hidden bg-slate-900 shrink-0 relative border border-slate-200">
                  <img
                    src={thumbUrl}
                    alt={target.competitor_video_title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/80 text-white text-[8px] font-mono">
                    10:24
                  </span>
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                  &ldquo;{target.competitor_video_title}&rdquo;
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed">{target.detail}</p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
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
                    <span
                      className={`text-[10px] font-medium ${
                        trackingState === "error" ? "text-red-600" : "text-emerald-700"
                      }`}
                    >
                      {trackingMsg}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile 50-char Title Anatomy */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                <span>Why It Works — Mobile Cutoff Anatomy</span>
              </h3>
              <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                {anatomy.length} chars · Score {anatomy.score}/100
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 text-xs font-medium leading-relaxed">
              <span className="text-emerald-300">{anatomy.mobileVisible}</span>
              {anatomy.isTruncatedOnMobile && (
                <span className="text-rose-400/80 line-through decoration-rose-400">
                  {anatomy.mobileTruncated}
                </span>
              )}
              {anatomy.isTruncatedOnMobile && (
                <p className="text-[10px] text-rose-300 mt-1.5 font-mono">
                  ↑ Struck text gets cut off on mobile feeds (~50 chars). Front-load your hook.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {anatomy.triggers.map((t, idx) => (
                <span
                  key={idx}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border inline-flex items-center gap-1 ${
                    t.kind === "positive"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {t.kind === "positive" ? (
                    <CheckCircle2 className="w-2.5 h-2.5" />
                  ) : (
                    <AlertTriangle className="w-2.5 h-2.5" />
                  )}
                  <span>{t.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Mode: Mistakes to Avoid -> Fixes */}
          {target.mode === "avoid" ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900">
                2 Mobile-Safe Fixes for This Mistake
              </h3>
              {mistakeFixes.map((fix, idx) => {
                const isSaved = savedTitles.has(fix.rewrite.trim().toLowerCase())
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-amber-200/80 bg-amber-50/30 p-3.5 space-y-2"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      Fixes: {fix.flaw}
                    </p>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">{fix.rewrite}</p>
                      <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">
                        {fix.rewrite.length}c
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">{fix.reason}</p>
                    <div className="flex items-center justify-between pt-1 border-t border-amber-200/60 text-[11px]">
                      <span className="font-mono font-bold text-slate-700">
                        Thumb text: <span className="text-blue-700">{fix.thumbText}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleSave({ title: fix.rewrite, thumbText: fix.thumbText })}
                          className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-3.5 h-3.5 text-blue-600" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          <span>{isSaved ? "Saved" : "Save"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(`fix_${idx}`, fix.rewrite)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          {copiedId === `fix_${idx}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === `fix_${idx}` ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            /* Mode: What Works -> Remixed Angles for Your Channel */
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    3 Remixed Angles for {connectedChannel?.title || "Your Channel"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    All titles kept ≤ 52 chars · original wording (don&apos;t copy the competitor verbatim).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateLiveAngles}
                  disabled={loadingLive}
                  className="px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {loadingLive ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{loadingLive ? "Scanning..." : "Refresh AI"}</span>
                </button>
              </div>

              {liveError && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {liveError}
                </p>
              )}

              <div className="space-y-2.5">
                {displayAngles.map((angle) => {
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
                        <span className="text-slate-500">{angle.whyItWorks}</span>
                      </div>
                      <p className="text-[11px] text-slate-700 bg-white/80 border border-slate-200/80 rounded-lg p-2 italic leading-relaxed">
                        <span className="font-semibold not-italic text-slate-900">10s Hook: </span>
                        {angle.hook10s}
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
                            handleCopy(angle.id, `${angle.title}\nThumb: ${angle.thumbText}\nHook: ${angle.hook10s}`)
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
            </div>
          )}

          {/* Thumbnail Safe Zone Checklist */}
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

        {/* Footer Actions */}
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
