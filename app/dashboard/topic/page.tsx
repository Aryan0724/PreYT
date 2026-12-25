"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ExternalLink,
  Eye,
  Flame,
  Globe,
  Loader2,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { getAuthHeaders } from "@/lib/api/auth"
import { notifyCreditsUpdated } from "@/lib/api/credits-client"

interface RelatedQueryRow {
  query: string
  rank: number
  intent: string
  yt_interest_score: number
  monthly_search_volume: number | null
  competition: string | null
  trend_direction: "rising" | "steady"
}

interface TopVideoRow {
  video_id: string
  title: string
  channel_name: string
  views: number
  published_at: string
  thumbnail_url: string
  youtube_url: string
}

interface TopicPayload {
  topic: string
  region: string
  volume_provider: string
  has_exact_monthly_volume: boolean
  avg_top_views: number
  median_top_views: number
  total_results_estimate: number
  related_queries: RelatedQueryRow[]
  top_videos: TopVideoRow[]
  metrics: {
    demand_level: "High" | "Moderate" | "Low"
    momentum_label: string
    confidence: string
  }
}

const QUICK_TOPICS = [
  "AI agents",
  "Home workout",
  "Video editing",
  "Personal finance",
  "MacBook review",
  "Cooking recipes",
]

function formatCompact(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

export default function TopicIntelligencePage() {
  const [keyword, setKeyword] = useState("AI agents")
  const [region, setRegion] = useState("US")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TopicPayload | null>(null)
  const [quickTopics, setQuickTopics] = useState<string[]>(QUICK_TOPICS)

  useEffect(() => {
    let active = true
    fetch("/api/cms/public", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: { siteConfig?: { topicQuickTopics?: string[] } } } | null) => {
        const list = json?.data?.siteConfig?.topicQuickTopics
        if (active && Array.isArray(list) && list.length > 0) {
          setQuickTopics(list)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const searchTopic = async (overrideTopic?: string, overrideRegion?: string, passive = false) => {
    const q = (overrideTopic ?? keyword).trim()
    const r = overrideRegion ?? region
    if (!q) {
      setError("Please enter a keyword to look up what viewers search for.")
      return
    }
    if (overrideTopic) setKeyword(overrideTopic)

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/creator/topic?q=${encodeURIComponent(q)}&region=${encodeURIComponent(r)}${passive ? "&passive=1" : ""}`,
        {
          credentials: "include",
          headers: getAuthHeaders(),
        }
      )
      const json = await res.json()
      if (json?._credits) {
        notifyCreditsUpdated(json._credits)
      }
      if (!res.ok || !json.data) {
        throw new Error(json.error || "Could not look up searches for this keyword.")
      }
      setResult(json.data)
    } catch (err: any) {
      setError(err.message || "Search failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchTopic("AI agents", "US", true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
          <Search className="w-3.5 h-3.5" />
          <span>YouTube Search &amp; Demand Explorer</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          What People Search For on YouTube
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Type any topic keyword to see exact phrases viewers type into YouTube Search, how strong demand is right now, and which videos currently get the views.
        </p>
      </div>

      {/* Search Form */}
      <Card className="p-5 sm:p-6 border-[#EAEFF4] bg-white rounded-2xl space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            searchTopic()
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Enter any keyword (e.g. budget camera, coding interview, sourdough bread)..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-slate-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={region}
                onChange={(e) => {
                  const nextReg = e.target.value
                  setRegion(nextReg)
                  searchTopic(keyword, nextReg)
                }}
                aria-label="Search country"
                className="h-11 pl-9 pr-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="US">United States</option>
                <option value="IN">India</option>
                <option value="GB">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
                <option value="GLOBAL">Worldwide</option>
              </select>
            </div>

            <Button
              type="submit"
              disabled={loading || !keyword.trim()}
              className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? "Searching..." : "Check Demand"}</span>
            </Button>
          </div>
        </form>

        {/* Quick Topic Suggestions */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-slate-400 mr-1">Try examples:</span>
          {quickTopics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => searchTopic(t, region)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                keyword.toLowerCase() === t.toLowerCase()
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </Card>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Viewer Demand Level
              </p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-slate-900">
                  {result.metrics.demand_level} Demand
                </span>
                <Flame
                  className={`w-5 h-5 ${
                    result.metrics.demand_level === "High" ? "text-orange-500" : "text-blue-500"
                  }`}
                />
              </div>
              <p className="text-xs text-slate-500">
                {result.has_exact_monthly_volume
                  ? "Measured via Google Ads Monthly Volume + YouTube"
                  : "Measured via real YouTube Autocomplete & live video views"}
              </p>
            </Card>

            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Exact Search Phrases Found
              </p>
              <p className="text-2xl font-black text-slate-900 tabular-nums">
                {result.related_queries.length} queries
              </p>
              <p className="text-xs text-slate-500">
                Real suggestions viewers type in {result.region}
              </p>
            </Card>

            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Average Views on Top Results
              </p>
              <p className="text-2xl font-black text-emerald-600 tabular-nums">
                {result.avg_top_views > 0 ? `${formatCompact(result.avg_top_views)} views` : "Live check"}
              </p>
              <p className="text-xs text-slate-500">
                Median top result: {result.median_top_views > 0 ? `${formatCompact(result.median_top_views)} views` : "—"}
              </p>
            </Card>
          </div>

          {/* Exact User Searches Table */}
          <Card className="border-[#EAEFF4] bg-white rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EAEFF4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Exact Phrases People Search for &ldquo;{result.topic}&rdquo;
                </h2>
                <p className="text-xs text-slate-500">
                  Ordered from highest YouTube Search autocomplete priority down to long-tail angles.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold w-fit">
                Live YouTube Suggestions
              </span>
            </div>

            {/* Mobile Stacked Cards (Zero Horizontal Overflow / Clipping) */}
            <div className="sm:hidden divide-y divide-[#EAEFF4]">
              {result.related_queries.map((row) => (
                <div key={row.query} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-mono text-[11px] text-slate-400 shrink-0">#{row.rank}</span>
                      <span className="font-semibold text-sm text-slate-900 leading-snug break-words">
                        {row.query}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium whitespace-nowrap shrink-0">
                      {row.intent}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    {row.monthly_search_volume !== null ? (
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        {row.monthly_search_volume.toLocaleString()} / mo
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden shrink-0">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${row.yt_interest_score}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                          {row.yt_interest_score >= 85
                            ? "Very High"
                            : row.yt_interest_score >= 65
                            ? "Strong"
                            : "Steady"}{" "}
                          ({row.yt_interest_score}/100)
                        </span>
                      </div>
                    )}

                    <Link
                      href={`/dashboard/analyze?title=${encodeURIComponent(row.query)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 whitespace-nowrap shrink-0"
                    >
                      <span>Use Idea</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#EAEFF4] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-5">#</th>
                    <th className="py-3 px-4">Exact Search Query</th>
                    <th className="py-3 px-4">Why Viewers Search It</th>
                    <th className="py-3 px-4">
                      {result.has_exact_monthly_volume ? "Monthly Volume" : "YouTube Search Demand"}
                    </th>
                    <th className="py-3 px-5 text-right">Next Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEFF4] text-xs sm:text-sm">
                  {result.related_queries.map((row) => (
                    <tr key={row.query} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-5 font-mono text-xs text-slate-400">{row.rank}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {row.query}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                          {row.intent}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {row.monthly_search_volume !== null ? (
                          <span className="font-mono font-bold text-emerald-700">
                            {row.monthly_search_volume.toLocaleString()} / mo
                          </span>
                        ) : (
                          <div className="flex items-center gap-2.5">
                            <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${row.yt_interest_score}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-700 tabular-nums">
                              {row.yt_interest_score >= 85
                                ? "Very High"
                                : row.yt_interest_score >= 65
                                ? "Strong"
                                : "Steady"}{" "}
                              ({row.yt_interest_score}/100)
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <Link
                          href={`/dashboard/analyze?title=${encodeURIComponent(row.query)}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          <span>Use as Video Idea</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Top Currently Ranking Videos */}
          {result.top_videos.length > 0 && (
            <Card className="p-5 sm:p-6 border-[#EAEFF4] bg-white rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <span>Videos Currently Winning for &ldquo;{result.topic}&rdquo;</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Study these thumbnails and titles before making yours so your video stands out.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.top_videos.map((v) => (
                  <div
                    key={v.video_id}
                    className="rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-video relative bg-slate-200">
                        <img
                          src={v.thumbnail_url}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3.5 space-y-1">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                          {v.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <span>{v.channel_name}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Eye className="w-3 h-3" />
                            {formatCompact(v.views)} views
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 flex items-center justify-between">
                      <Link
                        href={`/dashboard/analyze?title=${encodeURIComponent(v.title)}`}
                        className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                      >
                        <span>Test competing title</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <a
                        href={v.youtube_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-slate-700"
                        title="Open on YouTube"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      <CreatorFeedbackPrompt
        placement="discover_hub"
        contextLabel={`Topic search: ${keyword}`}
        compact
      />
    </div>
  )
}
