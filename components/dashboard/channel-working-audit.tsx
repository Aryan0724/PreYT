"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, XCircle, ExternalLink, TrendingUp } from "lucide-react"

export interface PeerOutlierItem {
  video_id: string
  title: string
  channel_name: string
  video_views: number
  channel_avg_views: number
  outlier_ratio: number
  thumbnail_url?: string
}

interface ChannelWorkingAuditProps {
  channelName?: string
  topicLabel: string
  peerOutliers: PeerOutlierItem[]
  loadingPeers?: boolean
  onSelectTopic?: (topic: string) => void
  avgTopTitleLen?: number
  avgLowTitleLen?: number
}

const TOPIC_PILLS = ["Tech", "Business", "Education", "Finance", "Gaming", "Fitness", "Cooking"]

function formatViews(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return String(num)
}

export function ChannelWorkingAudit({
  channelName = "Similar Creators",
  topicLabel,
  peerOutliers,
  loadingPeers = false,
  onSelectTopic,
  avgTopTitleLen = 46,
  avgLowTitleLen = 64,
}: ChannelWorkingAuditProps) {
  const peerAvgLen =
    peerOutliers.length > 0
      ? Math.round(peerOutliers.reduce((acc, p) => acc + p.title.length, 0) / peerOutliers.length)
      : 47
  const peerNumbersPct =
    peerOutliers.length > 0
      ? Math.round((peerOutliers.filter((p) => /\d/.test(p.title)).length / peerOutliers.length) * 100)
      : 60

  const doingRight = [
    {
      title: `Short titles that fit on a phone screen (~${peerAvgLen} letters on average)`,
      detail:
        "Breakout videos put the exciting part first so viewers on YouTube's phone app can read the whole hook without it cutting off.",
    },
    {
      title: `Clear numbers or specific proof (${peerNumbersPct}% of top outliers use specifics)`,
      detail:
        'Viewers click faster on concrete details like "I Tested 7 Apps" or "$10 vs $1,000" instead of vague phrases like "My Thoughts on...".',
    },
    {
      title: "One clear focal point on the thumbnail",
      detail:
        "The highest-performing channels show one main person, object, or before/after comparison — never 5 tiny icons competing for attention.",
    },
  ]

  const mistakesMade = [
    {
      title: "Burying the point at the end of a long title",
      detail: `When titles stretch past 58–65 letters (your weaker videos average ~${avgLowTitleLen} vs ${avgTopTitleLen} for winners), phones turn the ending into "..." before people care.`,
    },
    {
      title: "Putting words or arrows where the video length covers them",
      detail:
        "YouTube places the video timer (like 12:45) in the bottom-right corner on every screen. Important words there get hidden automatically.",
    },
    {
      title: "Using generic series or vlog titles without a hook",
      detail:
        'Titles like "Weekly Update #14" or "Trying Something New" only work for existing superfans — new viewers scrolling the home feed scroll right past.',
    },
  ]

  return (
    <section className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            What Other Channels in Your Topic Do Right vs Wrong
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real examples from fast-growing YouTube videos in <span className="font-semibold text-slate-700">{topicLabel}</span> compared to common mistakes around {channelName}.
          </p>
        </div>

        {onSelectTopic && (
          <div className="flex flex-wrap gap-1.5">
            {TOPIC_PILLS.map((t) => {
              const active = topicLabel.toLowerCase() === t.toLowerCase()
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectTopic(t)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  {t}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* What Competitors Do Right vs Mistakes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-3.5">
          <div className="flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              What Winning Competitors Do Right
            </h3>
          </div>
          <div className="space-y-3">
            {doingRight.map((item) => (
              <div key={item.title} className="p-3 rounded-lg bg-white border border-emerald-100 space-y-1">
                <p className="text-xs font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-3.5">
          <div className="flex items-center gap-2 text-amber-800">
            <XCircle className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Mistakes Channels Make That Cost Views
            </h3>
          </div>
          <div className="space-y-3">
            {mistakesMade.map((item) => (
              <div key={item.title} className="p-3 rounded-lg bg-white border border-amber-100 space-y-1">
                <p className="text-xs font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Competitor Examples */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span>Recent Breakout Videos From Similar Channels</span>
          </p>
          <Link
            href="/dashboard/discover"
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>See all outliers</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </div>

        {loadingPeers ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : peerOutliers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {peerOutliers.slice(0, 6).map((v) => (
              <div
                key={v.video_id}
                className="rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] overflow-hidden flex flex-col justify-between hover:border-blue-200 transition-colors"
              >
                <div>
                  <div className="aspect-video relative bg-slate-200 overflow-hidden">
                    {v.thumbnail_url ? (
                      <img
                        src={v.thumbnail_url}
                        alt={v.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/85 text-white text-[10px] font-bold">
                      {Number(v.outlier_ratio).toFixed(1)}× normal views
                    </span>
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                      {v.title}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {v.channel_name} · {formatViews(v.video_views)} views
                    </p>
                  </div>
                </div>
                <div className="px-3 pb-3 flex items-center justify-between gap-2">
                  <Link
                    href={`/dashboard/analyze?title=${encodeURIComponent(v.title)}`}
                    className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <span>Test style in Studio</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                  <a
                    href={`https://youtube.com/watch?v=${v.video_id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-slate-700"
                    title="Watch on YouTube"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 p-4 rounded-xl bg-slate-50 border border-slate-200">
            Pick a topic above to see live breakout videos from other YouTube channels.
          </p>
        )}
      </div>
    </section>
  )
}
