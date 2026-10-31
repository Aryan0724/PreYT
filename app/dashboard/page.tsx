"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { getStoredSession, setConnectedYouTubeChannel, AuthSession } from "@/lib/api/auth"
import { fetchRadarTopics, RadarTopicItem } from "@/lib/api/radar"
import Link from "next/link"
import Image from "next/image"
import {
  TrendingUp,
  TrendingDown,
  Bookmark,
  Settings,
  ArrowRight,
  Youtube,
  CheckCircle2,
  Flame,
  Search,
  Loader2,
  Sparkles,
  ExternalLink,
  Globe
} from "lucide-react"
import { cn } from "@/lib/utils"

function DashboardIndexContent() {
  const searchParams = useSearchParams()
  const [session, setSession] = useState<AuthSession | null>(null)
  const [radarTopics, setRadarTopics] = useState<RadarTopicItem[]>([])
  
  // Live Niche Outliers State
  const [outliers, setOutliers] = useState<any[]>([])
  const [loadingOutliers, setLoadingOutliers] = useState(false)

  // Direct In-Conversation Channel Connect State
  const [quickHandle, setQuickHandle] = useState("")
  const [connectingHandle, setConnectingHandle] = useState(false)
  const [connectError, setConnectError] = useState<string | null>(null)

  const userNiche = searchParams.get("niche") || session?.user?.niche || "tech"
  const userCountry = session?.user?.country || "India"

  useEffect(() => {
    const s = getStoredSession()
    if (s) setSession(s)

    fetchRadarTopics({ limit: 4 })
      .then(res => setRadarTopics(res.topics.slice(0, 4)))
      .catch(console.error)

    // Fetch Outliers in the creator's calibrated niche
    setLoadingOutliers(true)
    fetch(`/api/creator/outlier?niche=${encodeURIComponent(userNiche)}&limit=4`)
      .then(res => res.json())
      .then(json => {
        if (json.data?.outliers) {
          setOutliers(json.data.outliers)
        }
      })
      .catch(() => {})
      .finally(() => setLoadingOutliers(false))
  }, [userNiche])

  const firstName = session?.user?.full_name?.split(" ")[0] || "User"
  const channel = session?.user?.youtube_channel

  const handleQuickConnect = async () => {
    if (!quickHandle.trim()) return
    setConnectingHandle(true)
    setConnectError(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: quickHandle.trim() })
      })
      const data = await res.json()
      if (data.success && data.channel) {
        setConnectedYouTubeChannel(data.channel)
        const updated = getStoredSession()
        if (updated) setSession(updated)
        setQuickHandle("")
      } else {
        setConnectError(data.error || "Channel not found. Please verify the handle.")
      }
    } catch (e: any) {
      setConnectError(e.message || "Failed to connect channel")
    } finally {
      setConnectingHandle(false)
    }
  }

  const handleOAuthConnect = async () => {
    try {
      const res = await fetch("/api/auth/google/url?scope=youtube&redirect=/dashboard")
      const data = await res.json()
      if (data.configured && data.url) {
        window.location.href = data.url
      }
    } catch {}
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">
            Good morning, {firstName} 👋
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 flex items-center gap-1.5">
            <span>Intelligence feed calibrated for</span>
            <span className="font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded uppercase text-[11px] font-mono">
              {userNiche}
            </span>
            <span>({userCountry})</span>
          </p>
        </div>

        <Link
          href="/dashboard/analyze"
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <span>Audit New Video</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* Connected Channel Status Banner */}
      {channel ? (
        <div className="p-4 rounded-2xl bg-white border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-shadow">
          <div className="flex items-center gap-3.5">
            {channel.avatarUrl ? (
              <Image
                src={channel.avatarUrl}
                alt={channel.title}
                width={48}
                height={48}
                className="w-12 h-12 rounded-full object-cover border border-neutral-200"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                <Youtube className="w-6 h-6 fill-red-600" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-neutral-900">{channel.title}</h2>
                <CheckCircle2 className="w-4 h-4 text-red-600 fill-red-50" />
              </div>
              <p className="text-xs text-neutral-500 font-mono">
                {channel.handle} • {channel.subscriberCount ? `${Number(channel.subscriberCount).toLocaleString()} subscribers` : "Verified Channel"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/channel"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              Channel DNA
            </Link>
            <Link
              href="/dashboard/analyze"
              className="text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
            >
              Audit New Video
            </Link>
          </div>
        </div>
      ) : (
        /* In-Conversation Natural Channel Connection Prompt */
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <Youtube className="w-5 h-5 fill-red-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-neutral-900">Compare your channel against these niche outliers</h2>
                <p className="text-xs text-neutral-500">
                  Connect your YouTube channel to benchmark thumbnail contrast, title hooks, and baseline CTR against the top 1% in {userNiche}.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/channel"
              className="text-xs text-neutral-500 hover:text-neutral-900 font-semibold underline shrink-0"
            >
              Channel Settings
            </Link>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={quickHandle}
                onChange={(e) => setQuickHandle(e.target.value)}
                placeholder="Enter YouTube handle (e.g. @MrBeast, @YourChannel)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                onKeyDown={(e) => e.key === "Enter" && handleQuickConnect()}
              />
              <button
                type="button"
                onClick={handleQuickConnect}
                disabled={connectingHandle || !quickHandle.trim()}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {connectingHandle ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Connect Instantly</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-semibold shrink-0">
              <span className="text-neutral-400 font-mono text-[11px]">or</span>
              <button
                type="button"
                onClick={handleOAuthConnect}
                className="text-xs font-bold text-red-600 hover:text-red-700 underline cursor-pointer"
              >
                Authorize via Google
              </button>
            </div>
          </div>

          {connectError && (
            <p className="text-xs text-red-600 font-medium px-1">{connectError}</p>
          )}
        </div>
      )}

      {/* Live Outliers in Creator's Niche */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-sm text-neutral-950 flex items-center gap-2">
              <Flame className="w-4 h-4 text-red-600" />
              <span>Live Outliers in {userNiche.toUpperCase()} ({userCountry})</span>
            </h2>
            <p className="text-xs text-neutral-500">
              Videos dramatically outperforming their channel average views right now
            </p>
          </div>
          <Link href="/dashboard/niche" className="text-xs text-red-600 font-bold hover:underline flex items-center gap-1">
            <span>Explore All Outliers</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {outliers.length > 0 ? (
            outliers.map((o: any) => (
              <div key={o.video_id} className="rounded-xl border border-neutral-200 overflow-hidden bg-white hover:border-neutral-300 transition-all shadow-2xs group flex flex-col justify-between">
                <div>
                  <div className="aspect-video relative bg-neutral-100 overflow-hidden">
                    {o.thumbnail_url ? (
                      <img src={o.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">No Preview</div>
                    )}
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold shadow-xs">
                      {Number(o.outlier_ratio).toFixed(1)}x Viral Multiplier
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1">
                    <h3 className="font-bold text-xs text-neutral-950 line-clamp-2 leading-snug">
                      {o.title}
                    </h3>
                    <p className="text-[11px] font-mono text-neutral-500">
                      {o.channel_name} · {Number(o.video_views).toLocaleString()} views
                    </p>
                  </div>
                </div>

                <div className="p-3.5 pt-0">
                  <a
                    href={`https://youtube.com/watch?v=${o.video_id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-1.5 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[11px] font-semibold text-neutral-700 flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>View Packaging</span>
                    <ExternalLink className="w-3 h-3 text-neutral-400" />
                  </a>
                </div>
              </div>
            ))
          ) : (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 rounded-xl border border-neutral-200 bg-neutral-50 animate-pulse" />
            ))
          )}
        </div>
      </section>

      {/* What's happening now (Radar Topics) */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-sm">What's happening now (Radar Topics)</h2>
          <Link href="/dashboard/radar" className="text-xs text-primary font-medium hover:underline">
            View Radar &rarr;
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {radarTopics.length > 0 ? radarTopics.map(topic => (
            <div key={topic.id} className="p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors">
              <span className={cn(
                "inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border mb-3",
                topic.classification === "BREAKING" ? "bg-red-50 text-red-600 border-red-100" :
                topic.classification === "HOT" ? "bg-orange-50 text-orange-600 border-orange-100" :
                "bg-primary/10 text-primary border-primary/20"
              )}>
                {topic.classification}
              </span>
              <h3 className="font-semibold text-[13px] leading-snug mb-4 line-clamp-1">{topic.canonical_name}</h3>
              <div className="text-[10px] text-muted-foreground mb-1">Opportunity Score</div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-semibold leading-none">{Math.round(topic.opportunity.score)}</span>
                {topic.metrics.momentum > 0.5 ? (
                  <span className="text-[10px] font-medium leading-none mb-0.5 text-primary flex items-center">
                    <TrendingUp className="w-3 h-3 mr-0.5" /> {(topic.metrics.momentum * 100).toFixed(0)}%
                  </span>
                ) : (
                  <span className="text-[10px] font-medium leading-none mb-0.5 text-muted-foreground flex items-center">
                    {(topic.metrics.momentum * 100).toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
          )) : (
            [1, 2, 3, 4].map(i => (
              <div key={i} className="p-4 rounded-xl border bg-card h-[120px] animate-pulse" />
            ))
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Opportunities */}
        <section className="border rounded-2xl p-6 bg-card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-semibold text-sm">Top opportunities for you</h2>
            <Link href="/dashboard/ideas" className="text-xs text-primary font-medium hover:underline">
              View all &rarr;
            </Link>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-muted-foreground mb-2">No ideas generated yet.</p>
              <Link href="/dashboard/ideas" className="text-xs font-semibold text-primary">
                Find your first idea
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="border rounded-2xl p-6 bg-card flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-sm mb-4">Quick Packaging Diagnostics</h2>
            <p className="text-xs text-neutral-500 mb-4">
              Test your thumbnail contrast ratio, visual safe zone occlusion, and title truncation on mobile viewports.
            </p>
          </div>
          <Link
            href="/dashboard/analyze"
            className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold text-center transition-colors block"
          >
            Launch Packaging Audit →
          </Link>
        </section>
      </div>
    </div>
  )
}

export default function DashboardIndex() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-6 h-6 animate-spin text-red-600" />
      </div>
    }>
      <DashboardIndexContent />
    </Suspense>
  )
}
