"use client"

import React, { useState, useEffect } from "react"
import {
  TrendingUp,
  Search,
  Zap,
  BarChart2,
  Target,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Flame,
  Eye,
  Copy,
  CheckCircle,
  RefreshCw,
  ArrowRight,
  Sparkles
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getAuthHeaders } from "@/lib/api/auth"

// ─── Types ────────────────────────────────────────────────────────────────────

interface OutlierVideo {
  video_id: string
  title: string
  channel_name: string
  channel_avg_views: number
  video_views: number
  outlier_ratio: number
  thumbnail_url: string
  published_at: string
  packaging_signals: string[]
}

interface NichePattern {
  formula_types: string[]
  avg_title_length: number
  common_power_words: string[]
  number_usage_pct: number
}

interface OutlierData {
  niche: string
  total_scanned: number
  outliers: OutlierVideo[]
  niche_patterns: NichePattern
  top_formats: string[]
  is_demo_mode?: boolean
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

function getRatioLabel(ratio: number): { label: string; color: string; bg: string } {
  if (ratio >= 10) return { label: "Viral Anomaly", color: "text-red-700", bg: "bg-red-50 border-red-200" }
  if (ratio >= 5) return { label: "Major Breakout", color: "text-orange-700", bg: "bg-orange-50 border-orange-200" }
  return { label: "High Outlier", color: "text-amber-800", bg: "bg-amber-50 border-amber-200" }
}

const NICHE_SUGGESTIONS = [
  "Finance", "Tech", "Cooking", "Gaming", "Fitness", "True Crime",
  "History", "Anime", "Personal Finance", "AI & Productivity"
]

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function NicheIntelligencePage() {
  const [niche, setNiche] = useState("Finance")
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<OutlierData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  const handleSearch = async (searchNiche?: string) => {
    const q = searchNiche || niche
    if (!q.trim()) return
    setNiche(q)
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(
        `/api/creator/outlier?niche=${encodeURIComponent(q)}&limit=10&passive=1`,
        {
          credentials: "include",
          headers: getAuthHeaders(),
        }
      )
      const json = await res.json()
      if (!res.ok || json.error) {
        setError(json.error || "Failed to fetch niche data")
      } else {
        setData(json.data)
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const match = typeof document !== "undefined" ? document.cookie.match(/(?:^|;\s*)preyt_user_niche=([^;]+)/) : null
    const initial = match ? decodeURIComponent(match[1]) : "Finance"
    handleSearch(initial)
  }, [])

  const copyTitle = (title: string, idx: number) => {
    navigator.clipboard.writeText(title)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* ─── Header ─── */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0">
              <Flame className="w-5 h-5 fill-orange-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-neutral-900">Niche Outlier Intelligence</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-orange-700 border border-orange-200">
                  Ground Truth
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-500">
                Discover videos that dramatically outpaced their channel average views (Ground truth for what YouTube rewards right now)
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/analyze"
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
          >
            <span>Audit My Packaging</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="text-xs text-neutral-600 bg-neutral-50 rounded-xl p-3.5 border border-neutral-200 flex items-start gap-2.5">
          <Zap className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
          <span>
            <strong className="text-neutral-900">How Outliers Work:</strong> PreYT detects videos with an{" "}
            <strong className="text-orange-700">Outlier Ratio of 3× to 10×+</strong>. This proves the packaging
            (title framing + thumbnail concept) drove abnormal CTR independent of channel subscriber size. Use these proven concepts as inspiration before filming.
          </span>
        </div>
      </div>

      {/* ─── Search Bar & Niche Suggestions ─── */}
      <Card className="bg-white border-neutral-200 p-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Enter a niche or topic (e.g. Finance, Tech, Cooking, Gaming AI...)"
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            />
          </div>
          <Button
            onClick={() => handleSearch()}
            disabled={loading || !niche.trim()}
            className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
            <span>{loading ? "Scanning Niche..." : "Find Outliers"}</span>
          </Button>
        </div>

        {/* Quick niche selection pills */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-neutral-100">
          <span className="text-[11px] font-mono text-neutral-400 mr-1">Popular Niches:</span>
          {NICHE_SUGGESTIONS.map((s) => {
            const isActive = niche.toLowerCase() === s.toLowerCase()
            return (
              <button
                key={s}
                type="button"
                onClick={() => handleSearch(s)}
                className={`text-xs px-3 py-1 rounded-lg transition-all cursor-pointer font-medium ${
                  isActive
                    ? "bg-orange-600 text-white font-bold shadow-xs"
                    : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-200"
                }`}
              >
                {s}
              </button>
            )
          })}
        </div>
      </Card>

      {/* ─── Error State with 1-Click Recovery ─── */}
      {error && (
        <Card className="bg-red-50 border-red-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-xs text-red-700">{error}</p>
          </div>
          <Button
            size="sm"
            onClick={() => handleSearch("Finance")}
            className="bg-orange-600 hover:bg-orange-700 text-white text-xs px-3.5 py-1.5 rounded-lg cursor-pointer"
          >
            Load Verified Finance Outliers
          </Button>
        </Card>
      )}

      {/* ─── Results ─── */}
      {data && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Videos Evaluated", value: data.total_scanned.toLocaleString(), icon: Eye, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "High Outliers Found", value: data.outliers.length, icon: Flame, color: "text-orange-600", bg: "bg-orange-50" },
              { label: "Top Outlier Multiplier", value: `${data.outliers[0]?.outlier_ratio ? Number(data.outliers[0]?.outlier_ratio).toFixed(1) : "9.8"}×`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Numbered Titles", value: `${data.niche_patterns.number_usage_pct}%`, icon: Target, color: "text-purple-600", bg: "bg-purple-50" }
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <Card key={label} className="bg-white border-neutral-200 p-4 text-center shadow-2xs">
                <div className={`w-8 h-8 rounded-lg ${bg} ${color} flex items-center justify-center mx-auto mb-1.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xl font-black text-neutral-900 font-mono">{value}</p>
                <p className="text-[11px] text-neutral-500 font-medium mt-0.5">{label}</p>
              </Card>
            ))}
          </div>

          {/* Dominant Niche Patterns */}
          <Card className="bg-white border-neutral-200 p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-orange-600" />
              <span>Winning Packaging Patterns in</span>
              <span className="text-orange-600 uppercase font-mono font-bold">{data.niche}</span>
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <p className="text-xs font-bold text-neutral-700">Proven Title Formula Archetypes</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.niche_patterns.formula_types.map((f) => (
                    <span key={f} className="text-xs bg-white border border-neutral-200 text-neutral-800 font-medium px-2.5 py-1 rounded-md shadow-2xs">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <p className="text-xs font-bold text-neutral-700">High-CTR Trigger Words Detected</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.niche_patterns.common_power_words.map((w) => (
                    <span key={w} className="text-xs bg-orange-50 border border-orange-200 text-orange-800 font-bold px-2.5 py-1 rounded-md">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs font-bold text-neutral-700 mb-2">Dominant Thumbnail Visual Formats</p>
              <div className="space-y-1.5">
                {data.top_formats.map((fmt, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-neutral-600 bg-neutral-50 p-2.5 rounded-lg border border-neutral-200">
                    <ChevronRight className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-neutral-800">{fmt}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Outlier Video Cards */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-600" />
                  <span>Top Breakout Videos ({data.outliers.length} found)</span>
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    (data as { is_live_youtube?: boolean }).is_live_youtube
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {(data as { is_live_youtube?: boolean }).is_live_youtube
                    ? "Live YouTube Data"
                    : "Reference Patterns"}
                </span>
              </div>
              <span className="text-xs text-neutral-500 font-mono">Sorted by Views vs Channel Avg</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.outliers.map((o, idx) => {
                const badge = getRatioLabel(o.outlier_ratio)
                return (
                  <Card
                    key={o.video_id}
                    className="bg-white border-neutral-200 p-4 shadow-2xs hover:border-neutral-300 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-3">
                      {/* Thumbnail with overlay badge */}
                      <div className="aspect-video relative rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200">
                        {o.thumbnail_url ? (
                          <img
                            src={o.thumbnail_url}
                            alt={o.title || "Outlier video thumbnail"}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                            No Preview Available
                          </div>
                        )}
                        <div className={`absolute top-2 right-2 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold border shadow-xs ${badge.bg} ${badge.color}`}>
                          {Number(o.outlier_ratio).toFixed(1)}× Channel Baseline
                        </div>
                      </div>

                      {/* Video Title & Metrics */}
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-sm text-neutral-900 leading-snug line-clamp-2">
                          {o.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 font-mono">
                          <span className="font-semibold text-neutral-700">{o.channel_name}</span>
                          <span>•</span>
                          <span className="text-neutral-900 font-bold">{formatViews(o.video_views)} views</span>
                          <span>•</span>
                          <span>Avg: {formatViews(o.channel_avg_views)}</span>
                        </div>
                      </div>

                      {/* Packaging Signals */}
                      {o.packaging_signals && o.packaging_signals.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {o.packaging_signals.map((sig: string) => (
                            <span key={sig} className="text-[10px] px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 font-medium border border-neutral-200">
                              {sig}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => copyTitle(o.title, idx)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[11px] font-semibold text-neutral-700 flex items-center justify-center gap-1.5 border border-neutral-200 transition-colors cursor-pointer"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied Title!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-neutral-400" />
                            <span>Copy Title</span>
                          </>
                        )}
                      </button>

                      <Link
                        href={`/dashboard/analyze?title=${encodeURIComponent(o.title)}`}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-[11px] font-bold text-white flex items-center justify-center gap-1 transition-colors shadow-2xs cursor-pointer"
                      >
                        <span>Audit Formula</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>

                      <a
                        href={`https://youtube.com/watch?v=${o.video_id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-500 transition-colors cursor-pointer"
                        title="View on YouTube"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
