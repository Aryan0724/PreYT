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
  youtube_url?: string
  packaging_signals?: string[]
}

export interface CompetitorChannelItem {
  channel_id: string
  channel_name: string
  subscriber_count: number
  channel_avg_views: number
  top_video_id: string
  top_video_title: string
  top_video_views: number
  outlier_ratio: number
  title_length: number
  youtube_url?: string
  video_url?: string
}

export interface AuditCompetitorInsights {
  what_competitors_do_right?: Array<{
    competitor_channel: string
    competitor_video_title: string
    video_id?: string
    youtube_url?: string
    views_formatted?: string
    outlier_ratio?: number
    headline: string
    detail: string
  }>
  mistakes_to_avoid?: Array<{
    competitor_channel?: string
    competitor_video_title?: string
    video_id?: string
    youtube_url?: string
    headline: string
    detail: string
  }>
}

interface ChannelWorkingAuditProps {
  channelName?: string
  channelAvgViews?: number
  topicLabel: string
  topicQuery?: string
  peerOutliers: PeerOutlierItem[]
  competitorChannels?: CompetitorChannelItem[]
  competitorInsights?: AuditCompetitorInsights
  loadingPeers?: boolean
  onSelectTopic?: (topic: string) => void
  avgTopTitleLen?: number
  avgLowTitleLen?: number
}

const TOPIC_PILLS = [
  "Faceless Documentary",
  "History & Science",
  "Education & Explainers",
  "Technology",
  "AI & Productivity",
  "Finance & Business",
  "Gaming",
  "Fitness & Health",
  "Cooking & Food",
  "Creator Vlogs & Storytelling",
]

function formatViews(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return String(num)
}

export function ChannelWorkingAudit({
  channelName = "Similar Creators",
  channelAvgViews = 0,
  topicLabel,
  topicQuery,
  peerOutliers,
  competitorChannels = [],
  competitorInsights,
  loadingPeers = false,
  onSelectTopic,
  avgTopTitleLen = 46,
  avgLowTitleLen = 64,
}: ChannelWorkingAuditProps) {
  const peerAvgLen =
    peerOutliers.length > 0
      ? Math.round(peerOutliers.reduce((acc, p) => acc + p.title.length, 0) / peerOutliers.length)
      : 47

  const doingRight =
    competitorInsights?.what_competitors_do_right &&
    competitorInsights.what_competitors_do_right.length > 0
      ? competitorInsights.what_competitors_do_right.map((item) => ({
          title: item.headline,
          detail: item.detail,
          competitorChannel: item.competitor_channel,
          videoTitle: item.competitor_video_title,
          watchUrl:
            item.youtube_url ||
            (item.video_id ? `https://www.youtube.com/watch?v=${item.video_id}` : undefined),
          badge:
            item.outlier_ratio && item.views_formatted
              ? `${Number(item.outlier_ratio).toFixed(1)}× · ${item.views_formatted}`
              : undefined,
        }))
      : peerOutliers.slice(0, 3).map((peer, idx) => ({
          title:
            idx === 0
              ? `${peer.channel_name} front-loaded a ${peer.title.length}-char hook (${peer.outlier_ratio.toFixed(1)}× avg)`
              : idx === 1
                ? `${peer.channel_name} drove ${formatViews(peer.video_views)} views with a curiosity narrative`
                : `${peer.channel_name} outperformed median by ${peer.outlier_ratio.toFixed(1)}× in ${topicLabel}`,
          detail: `Referenced video: "${peer.title}" (${formatViews(peer.video_views)} views vs ${formatViews(peer.channel_avg_views)} channel baseline; niche winner avg ~${peerAvgLen} chars).`,
          competitorChannel: peer.channel_name,
          videoTitle: peer.title,
          watchUrl: peer.youtube_url || `https://www.youtube.com/watch?v=${peer.video_id}`,
          badge: `${peer.outlier_ratio.toFixed(1)}× · ${formatViews(peer.video_views)}`,
        }))

  const mistakesMade =
    competitorInsights?.mistakes_to_avoid && competitorInsights.mistakes_to_avoid.length > 0
      ? competitorInsights.mistakes_to_avoid.map((item) => ({
          title: item.headline,
          detail: item.detail,
          competitorChannel: item.competitor_channel,
          videoTitle: item.competitor_video_title,
          watchUrl:
            item.youtube_url ||
            (item.video_id ? `https://www.youtube.com/watch?v=${item.video_id}` : undefined),
        }))
      : [
          ...(peerOutliers[0]
            ? [
                {
                  title: `Overrunning phone truncation compared to ${peerOutliers[0].channel_name} (${peerAvgLen} chars avg)`,
                  detail: `${peerOutliers[0].channel_name}'s breakout "${peerOutliers[0].title}" keeps key tension visible on mobile, whereas slower uploads averaging ~${avgLowTitleLen} chars vs ${avgTopTitleLen} get cut off.`,
                  competitorChannel: peerOutliers[0].channel_name,
                  videoTitle: peerOutliers[0].title,
                  watchUrl:
                    peerOutliers[0].youtube_url ||
                    `https://www.youtube.com/watch?v=${peerOutliers[0].video_id}`,
                },
              ]
            : []),
          ...(peerOutliers[1]
            ? [
                {
                  title: `Weak stakes vs ${peerOutliers[1].channel_name}'s ${peerOutliers[1].outlier_ratio.toFixed(1)}× hook`,
                  detail: `Unlike "${peerOutliers[1].title}" (${formatViews(peerOutliers[1].video_views)} views), vague vlog/episode labels fail cold browse traffic in ${topicLabel}.`,
                  competitorChannel: peerOutliers[1].channel_name,
                  videoTitle: peerOutliers[1].title,
                  watchUrl:
                    peerOutliers[1].youtube_url ||
                    `https://www.youtube.com/watch?v=${peerOutliers[1].video_id}`,
                },
              ]
            : []),
          ...(peerOutliers[2]
            ? [
                {
                  title: `Low contrast or bottom-right clutter vs ${peerOutliers[2].channel_name}`,
                  detail: `Keep essential text/subjects out of the bottom-right video timer corner so your frame competes directly next to "${peerOutliers[2].title}".`,
                  competitorChannel: peerOutliers[2].channel_name,
                  videoTitle: peerOutliers[2].title,
                  watchUrl:
                    peerOutliers[2].youtube_url ||
                    `https://www.youtube.com/watch?v=${peerOutliers[2].video_id}`,
                },
              ]
            : []),
        ]

  return (
    <section className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            What Other Channels in Your Topic Do Right vs Wrong
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real competing YouTube channels &amp; breakout videos in{" "}
            <span className="font-semibold text-slate-700">{topicLabel}</span>
            {topicQuery ? (
              <span> (matched from &ldquo;{topicQuery}&rdquo;)</span>
            ) : null}{" "}
            benchmarked against {channelName}.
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
            {loadingPeers ? (
              [1, 2].map((n) => (
                <div key={n} className="h-20 rounded-lg bg-white/80 animate-pulse border border-emerald-100" />
              ))
            ) : doingRight.length > 0 ? (
              doingRight.map((item, idx) => (
                <div key={`${item.title}-${idx}`} className="p-3 rounded-lg bg-white border border-emerald-100 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{item.title}</p>
                    {item.badge && (
                      <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                  {item.competitorChannel && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-100 text-[11px]">
                      <span className="font-semibold text-slate-800 truncate max-w-[240px]">
                        @{item.competitorChannel} — &ldquo;{item.videoTitle}&rdquo;
                      </span>
                      {item.watchUrl && (
                        <a
                          href={item.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline shrink-0"
                        >
                          <span>Watch</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">Load niche outliers to see competitor citations.</p>
            )}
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
            {loadingPeers ? (
              [1, 2].map((n) => (
                <div key={n} className="h-20 rounded-lg bg-white/80 animate-pulse border border-amber-100" />
              ))
            ) : mistakesMade.length > 0 ? (
              mistakesMade.map((item, idx) => (
                <div key={`${item.title}-${idx}`} className="p-3 rounded-lg bg-white border border-amber-100 space-y-1.5">
                  <p className="text-xs font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                  {item.competitorChannel && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-100 text-[11px]">
                      <span className="font-semibold text-slate-700 truncate max-w-[240px]">
                        Benchmark: @{item.competitorChannel}
                      </span>
                      {item.watchUrl && (
                        <a
                          href={item.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline shrink-0"
                        >
                          <span>Compare</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">Load niche outliers to compare packaging gaps.</p>
            )}
          </div>
        </div>
      </div>

      {/* Direct Competitor Channels Comparison */}
      {competitorChannels.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">
                Direct Competitor Channels in Your Topic
              </p>
              <p className="text-[11px] text-slate-500">
                Compare your baseline ({channelAvgViews > 0 ? `${formatViews(channelAvgViews)} avg views` : "sync channel"} · ~{avgTopTitleLen}ch best titles) against competing creators in {topicLabel}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {competitorChannels.slice(0, 6).map((comp) => (
              <div
                key={`${comp.channel_id}-${comp.top_video_id}`}
                className="p-3.5 rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {comp.channel_name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold shrink-0">
                      {comp.outlier_ratio.toFixed(1)}× breakout
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                    <span>{comp.subscriber_count > 0 ? `${formatViews(comp.subscriber_count)} subs` : "Creator"}</span>
                    <span>·</span>
                    <span>{formatViews(comp.channel_avg_views)} avg/vid</span>
                    <span>·</span>
                    <span>{comp.title_length}ch title</span>
                  </div>
                  <p className="text-xs font-medium text-slate-800 line-clamp-2 leading-snug pt-0.5">
                    &ldquo;{comp.top_video_title}&rdquo; ({formatViews(comp.top_video_views)} views)
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px]">
                  <Link
                    href={`/dashboard/analyze?title=${encodeURIComponent(comp.top_video_title)}`}
                    className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Test angle</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                  {comp.video_url && (
                    <a
                      href={comp.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                    >
                      <span>Watch</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
            {peerOutliers.slice(0, 9).map((v) => (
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
