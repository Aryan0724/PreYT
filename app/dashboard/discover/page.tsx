"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  Flame,
  Radar,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  ExternalLink,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  RefreshCw,
  Compass
} from "lucide-react"
import { getAuthHeaders, getConnectedYouTubeChannel, getStoredSession } from "@/lib/api/auth"
import { notifyCreditsUpdated } from "@/lib/api/credits-client"
import { CREATOR_NICHE_OPTIONS, detectChannelNiche } from "@/lib/channel-niche"
import { fetchRadarTopics, RadarTopicItem } from "@/lib/api/radar"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { OutlierTeardownModal, type OutlierTeardownTarget } from "@/components/dashboard/outlier-teardown-modal"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

function DiscoverContent() {
  const searchParams = useSearchParams()
  const initialTab = (searchParams.get("tab") as "outliers" | "radar" | "ideas") || "outliers"
  const [activeTab, setActiveTab] = useState<"outliers" | "radar" | "ideas">(initialTab)

  const initialNicheParam = searchParams.get("niche")
  const [niche, setNiche] = useState(initialNicheParam || "Faceless Documentary")
  const [outliers, setOutliers] = useState<any[]>([])
  const [loadingOutliers, setLoadingOutliers] = useState(true)
  const [radarTopics, setRadarTopics] = useState<RadarTopicItem[]>([])
  const [loadingRadar, setLoadingRadar] = useState(true)
  const [activeOutlier, setActiveOutlier] = useState<OutlierTeardownTarget | null>(null)

  const fetchOutliersForNiche = (targetNiche: string, passive = false) => {
    setLoadingOutliers(true)
    fetch(
      `/api/creator/outlier?niche=${encodeURIComponent(targetNiche)}&limit=12${passive ? "&passive=1" : ""}`,
      {
        credentials: "include",
        headers: getAuthHeaders(),
      }
    )
      .then((res) => res.json())
      .then((json) => {
        if (json?._credits) {
          notifyCreditsUpdated(json._credits)
        }
        if (json.data?.outliers) {
          setOutliers(json.data.outliers)
        } else {
          setOutliers([])
        }
      })
      .catch(() => setOutliers([]))
      .finally(() => setLoadingOutliers(false))
  }

  useEffect(() => {
    const session = getStoredSession()
    const ch = getConnectedYouTubeChannel() || session?.user?.youtube_channel || null

    const initOutliers = async () => {
      let savedNiche: string | null = initialNicheParam
      if (!savedNiche) {
        try {
          savedNiche = localStorage.getItem("preyt_user_niche")
        } catch {}
      }
      if (!savedNiche && session?.user?.niche) {
        savedNiche = session.user.niche
      }

      let videoTitles: string[] = []
      if (ch?.uploadsPlaylistId && !savedNiche) {
        try {
          const vidRes = await fetch(
            `/api/youtube/videos?playlistId=${encodeURIComponent(ch.uploadsPlaylistId)}&maxResults=8`,
            { cache: "no-store" }
          )
          const vidJson = await vidRes.json().catch(() => ({}))
          if (vidRes.ok && Array.isArray(vidJson.videos)) {
            videoTitles = vidJson.videos
              .map((v: { title?: string }) => String(v?.title || ""))
              .filter(Boolean)
          }
        } catch {}
      }

      const detected = detectChannelNiche(ch, videoTitles, savedNiche)
      setNiche(detected)
      fetchOutliersForNiche(detected, true)
    }

    initOutliers()

    // Fetch Radar Topics
    fetchRadarTopics({ limit: 6 })
      .then((res) => {
        if (res.topics) setRadarTopics(res.topics)
      })
      .catch(() => {})
      .finally(() => setLoadingRadar(false))
  }, [])

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto pb-16">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-red-600" />
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              Opportunity Discovery
            </h1>
          </div>
          <p className="text-sm text-neutral-500 mt-1">
            Discover what's gaining unusual traction in your niche and validate concepts before filming.
          </p>
        </div>

        {/* 3 Unified Tabs */}
        <div className="flex items-center p-1 bg-neutral-100 rounded-xl border border-neutral-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("outliers")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "outliers"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-red-600" />
            <span>Niche Outliers</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("radar")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "radar"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Radar className="w-3.5 h-3.5 text-red-600" />
            <span>Creator Radar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ideas")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "ideas"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>Idea Sandbox</span>
          </button>
        </div>
      </div>

      {/* ─── TAB 1: NICHE OUTLIERS ─── */}
      {activeTab === "outliers" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-neutral-900">
                Breakthrough Outliers in {niche}
              </h2>
              <p className="text-xs text-neutral-500">
                {outliers.length > 0
                  ? `${outliers.length} distinct creators outperforming channel median views by 2x to 10x+ (1 video per creator).`
                  : "Videos outperforming the creator's channel median views by 2x to 10x+."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                aria-label="Select creator niche"
                value={niche}
                onChange={(e) => {
                  const next = e.target.value
                  setNiche(next)
                  try {
                    localStorage.setItem("preyt_user_niche", next)
                  } catch {}
                  fetchOutliersForNiche(next)
                }}
                className="text-xs font-semibold text-neutral-800 bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-500/30 cursor-pointer"
              >
                {(CREATOR_NICHE_OPTIONS.includes(niche as (typeof CREATOR_NICHE_OPTIONS)[number])
                  ? [...CREATOR_NICHE_OPTIONS]
                  : [niche, ...CREATOR_NICHE_OPTIONS]
                ).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <Link
                href="/dashboard/niche"
                className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>Open Dedicated Outlier Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {loadingOutliers ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-neutral-100 animate-pulse border border-neutral-200" />
              ))}
            </div>
          ) : outliers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {outliers.slice(0, 12).map((v: any, idx: number) => {
                const multiplier = v.outlier_ratio ?? v.multiplier ?? v.outlierScore ?? 0
                const thumb = v.thumbnail_url || v.thumbnail
                const chName = v.channel_name || v.channel || v.channel_title || "YouTube Creator"
                const vidViews = v.video_views ?? v.views
                const watchUrl =
                  v.youtube_url ||
                  (v.video_id ? `https://www.youtube.com/watch?v=${v.video_id}` : undefined)
                return (
                  <Card
                    key={v.video_id || v.id || idx}
                    className="overflow-hidden border border-[#EAEFF4] rounded-2xl bg-white hover:border-blue-200 transition-all shadow-2xs flex flex-col group"
                  >
                    <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt={v.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full bg-linear-to-br from-slate-800 to-slate-950 flex items-center justify-center p-3 text-center text-xs font-mono text-slate-300">
                          {v.title}
                        </div>
                      )}
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/85 text-white font-mono font-bold text-[10px] shadow-sm">
                        {multiplier > 0 ? `${Number(multiplier).toFixed(1)}× Channel Avg` : "Live Outlier"}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                          {v.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {chName}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-slate-600">
                          {vidViews ? `${Number(vidViews).toLocaleString()} views` : "Live velocity"}
                        </span>
                        <div className="flex items-center gap-2">
                          {watchUrl && (
                            <a
                              href={watchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-500 hover:text-slate-800"
                              title="Watch on YouTube"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setActiveOutlier({
                                ...v,
                                video_views: Number(vidViews || 0) || undefined,
                              })
                            }
                            className="text-red-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <span>Test Angle</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : (
            <div className="p-8 text-center rounded-2xl border border-neutral-200 bg-neutral-50 space-y-3">
              <p className="text-sm font-semibold text-neutral-700">No outliers found for this niche filter.</p>
              <Link
                href="/dashboard/niche"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                Explore Full Outlier Feed
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 2: CREATOR RADAR ─── */}
      {activeTab === "radar" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-neutral-900">
                Trending Radar Topics & Competitors
              </h2>
              <p className="text-xs text-neutral-500">
                Emerging trends and patterns across top creators in your niche.
              </p>
            </div>
            <Link
              href="/dashboard/radar"
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <span>Open Full Creator Radar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {radarTopics.map((topic, i) => (
              <Card key={i} className="p-5 border border-neutral-200 rounded-2xl bg-white space-y-3 hover:border-neutral-300 transition-all shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-red-50 text-red-700 border border-red-200 font-mono">
                    {topic.category || "Trending"}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-600 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +{Math.round(topic.metrics?.momentum ?? 45)}%
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-neutral-900">{topic.canonical_name}</h3>
                  <p className="text-xs text-neutral-500 line-clamp-2">
                    {topic.why_this_matters || "Topic velocity increasing across multiple channel publications."}
                  </p>
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 font-mono">
                    {Math.round(topic.metrics?.current_value ?? 12)} demand index
                  </span>
                  <Link
                    href={`/dashboard/ideas?topic=${encodeURIComponent(topic.canonical_name)}`}
                    className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1"
                  >
                    <span>Draft Hooks</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ─── TAB 3: IDEA SANDBOX ─── */}
      {activeTab === "ideas" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-neutral-900">
                Content Angle &amp; Idea Sandbox
              </h2>
              <p className="text-xs text-neutral-500">
                Brainstorm, validate curiosity gaps, and craft high-CTR packaging angles.
              </p>
            </div>
            <Link
              href="/dashboard/ideas"
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <span>Open Dedicated Idea Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-8 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-4">
            <div className="max-w-xl space-y-2">
              <h3 className="text-base font-bold text-neutral-900">
                Have a raw video topic in mind?
              </h3>
              <p className="text-xs text-neutral-500">
                Enter your broad concept below. The Idea Sandbox will generate proven curiosity-gap angles and title frameworks calibrated for your audience.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <input
                type="text"
                placeholder="e.g. Learning Python in 2026, or Cheap Home Studio..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-red-500"
              />
              <Link
                href="/dashboard/ideas"
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Generate Angles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Easy Viewpoint Feedback */}
      <CreatorFeedbackPrompt
        placement="discover_hub"
        contextLabel={`Discover tab: ${activeTab} (${niche})`}
        compact
      />

      <OutlierTeardownModal
        outlier={activeOutlier}
        niche={niche}
        peerOutliers={outliers}
        onClose={() => setActiveOutlier(null)}
      />
    </div>
  )
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-neutral-400">Loading discovery hub...</div>}>
      <DiscoverContent />
    </Suspense>
  )
}
