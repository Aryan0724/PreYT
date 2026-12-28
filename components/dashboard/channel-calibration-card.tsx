"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
  Tv,
} from "lucide-react"
import { SafeAvatar } from "@/components/ui/safe-avatar"
import type { YouTubeChannel } from "@/lib/api/auth"

export interface ChannelCalibrationRescueItem {
  videoId: string
  title: string
  thumbnailUrl: string
  viewCount: number
  viewCountFormatted: string
  performanceRatio: number
  engagementRate: number
  whyItMissed: string | null
  rewrittenTitle: string | null
  thumbText: string | null
  expectedLiftNote: string | null
}

export interface ChannelCalibrationPayload {
  aiPowered: boolean
  aiModel: string | null
  aiError: string | null
  calibration: {
    baseline: {
      videosAnalyzed: number
      medianViews: number
      avgViews: number
      outlierThreshold2x: number
      avgWinnerTitleLen: number
      avgLoserTitleLen: number
      avgWinnerEngagement: number
      avgLoserEngagement: number
      avgDaysBetweenUploads: number | null
    }
    dna: {
      summary: string
      winningPattern: string
      biggestLeak: string
      nextVideoFormula: string
      bestTitleRange: string
    } | null
    rescueQueue: ChannelCalibrationRescueItem[]
  } | null
}

interface ChannelCalibrationCardProps {
  channel: YouTubeChannel | null
  niche: string
  onConnectChannel: () => void
  onCalibrated?: (payload: ChannelCalibrationPayload | null) => void
}

function formatCompact(n: number): string {
  if (!n || n <= 0) return "0"
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

export function ChannelCalibrationCard({
  channel,
  niche,
  onConnectChannel,
  onCalibrated,
}: ChannelCalibrationCardProps) {
  const [data, setData] = useState<ChannelCalibrationPayload | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadCalibration = async (refresh = false) => {
    if (!channel?.uploadsPlaylistId) {
      setData(null)
      onCalibrated?.(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams({
        playlistId: channel.uploadsPlaylistId,
        title: channel.title || "",
        handle: channel.handle || "",
        niche: niche || "General",
        ...(refresh ? { refresh: "1" } : {}),
      })
      const res = await fetch(`/api/creator/channel-diagnosis?${qs.toString()}`, {
        cache: "no-store",
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not calibrate channel right now.")
        return
      }
      setData(json as ChannelCalibrationPayload)
      onCalibrated?.(json as ChannelCalibrationPayload)
    } catch {
      setError("Network error while calibrating channel.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCalibration(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel?.uploadsPlaylistId, niche])

  const cal = data?.calibration
  const base = cal?.baseline
  const dna = cal?.dna

  return (
    <div className="lg:col-span-8 rounded-2xl border border-[#EAEFF4] bg-white p-5 flex flex-col justify-between gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {channel ? (
            <SafeAvatar
              src={channel.avatarUrl}
              alt={channel.title}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
              fallbackClassName="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0"
              fallbackText={channel.title}
            />
          ) : (
            <span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
              <Tv className="w-5 h-5" />
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Channel Calibration {channel ? `· ${channel.title}` : ""}
              </h2>
              {data?.aiPowered && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>Gemini DNA</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {base
                ? `Calibrated on your last ${base.videosAnalyzed} uploads (${formatCompact(base.medianViews)} median views · ${base.avgWinnerTitleLen}c winners vs ${base.avgLoserTitleLen}c weak)`
                : "Real baseline math + Gemini diagnosis comparing your winners vs. underperformers."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {channel && (
            <button
              type="button"
              onClick={() => loadCalibration(true)}
              disabled={loading}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Analyzing" : "Re-calibrate"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onConnectChannel}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer"
          >
            {channel ? "Switch" : "Connect"}
          </button>
        </div>
      </div>

      {/* Body */}
      {!channel ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center space-y-2.5">
          <p className="text-sm font-bold text-slate-900">Connect your channel to unlock real calibration</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            PreYT compares your actual winning videos against your weakest uploads using Gemini to find your exact winning formula, biggest leak, and rescue queue.
          </p>
          <button
            type="button"
            onClick={onConnectChannel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
          >
            <span>Connect YouTube Channel</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : loading && !cal ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          <span>Pulling your last 16 uploads &amp; running real Gemini channel diagnosis...</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadCalibration(true)}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : base ? (
        <div className="space-y-4">
          {/* Real Baseline Calibration Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-[10px] font-bold uppercase text-slate-400">Median Baseline</p>
              <p className="text-lg font-black text-slate-900 tabular-nums">
                {formatCompact(base.medianViews)}
              </p>
              <p className="text-[10px] text-slate-500">views / video</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
              <p className="text-[10px] font-bold uppercase text-emerald-700">2× Outlier Bar</p>
              <p className="text-lg font-black text-emerald-900 tabular-nums">
                {formatCompact(base.outlierThreshold2x)}
              </p>
              <p className="text-[10px] text-emerald-700/80">to beat normal</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70">
              <p className="text-[10px] font-bold uppercase text-blue-700">Title Sweet Spot</p>
              <p className="text-lg font-black text-blue-900 tabular-nums">
                {dna?.bestTitleRange || `${base.avgWinnerTitleLen} chars`}
              </p>
              <p className="text-[10px] text-blue-700/80">
                vs {base.avgLoserTitleLen}c on weak
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-[10px] font-bold uppercase text-slate-400">Upload Cadence</p>
              <p className="text-lg font-black text-slate-900 tabular-nums">
                {base.avgDaysBetweenUploads ? `${base.avgDaysBetweenUploads}d` : "—"}
              </p>
              <p className="text-[10px] text-slate-500">avg between uploads</p>
            </div>
          </div>

          {/* Real Gemini Channel DNA Breakdown */}
          {dna ? (
            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                {dna.summary}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>What&apos;s Winning on Your Channel</span>
                  </p>
                  <p className="text-xs text-slate-800 leading-relaxed">{dna.winningPattern}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>#1 Leak Costing You Views</span>
                  </p>
                  <p className="text-xs text-slate-800 leading-relaxed">{dna.biggestLeak}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    Your Calibrated Next-Video Formula
                  </p>
                  <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                    {dna.nextVideoFormula}
                  </p>
                </div>
                <Link
                  href="/dashboard/channel"
                  className="text-xs font-bold text-blue-700 hover:underline whitespace-nowrap inline-flex items-center gap-1 shrink-0"
                >
                  <span>Full Breakdown</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Baseline math is live, but Gemini diagnosis couldn&apos;t run: {data?.aiError || "API unavailable"}. Click <strong>Re-calibrate</strong> to retry.
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
