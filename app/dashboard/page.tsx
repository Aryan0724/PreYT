"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { getStoredSession, setConnectedYouTubeChannel, AuthSession } from "@/lib/api/auth"
import { SafeAvatar } from "@/components/ui/safe-avatar"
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
  Globe,
  Smartphone,
  Moon,
  ShieldAlert,
  Zap,
  Target
} from "lucide-react"
import { cn } from "@/lib/utils"

const RECOMMENDED_CHANNELS = [
  { handle: "@MrBeast", title: "MrBeast", subs: "524M" },
  { handle: "@MKBHD", title: "MKBHD", subs: "19.4M" },
  { handle: "@AliAbdaal", title: "Ali Abdaal", subs: "5.6M" },
  { handle: "@Veritasium", title: "Veritasium", subs: "16.8M" },
  { handle: "@CleoAbram", title: "Cleo Abram", subs: "2.5M" },
  { handle: "@Fireship", title: "Fireship", subs: "3.4M" },
]

function DashboardIndexContent() {
  const router = useRouter()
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

  // Pre-Upload Intelligence Quick Bar
  const [draftTitle, setDraftTitle] = useState("")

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

  const handleQuickConnect = async (targetHandle?: string) => {
    const handleToUse = targetHandle || quickHandle
    if (!handleToUse.trim()) return
    setConnectingHandle(true)
    setConnectError(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: handleToUse.trim() })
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

  const handleQuickAudit = () => {
    const params = new URLSearchParams()
    if (draftTitle.trim()) {
      params.set("title", draftTitle.trim())
    }
    router.push(`/dashboard/analyze?${params.toString()}`)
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

      {/* CORE USP: Pre-Upload Intelligence Hub */}
      <section className="rounded-2xl border-2 border-neutral-900 bg-neutral-950 text-white p-6 sm:p-8 card-shadow space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-neutral-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-red-600 text-white">
                PRE-UPLOAD INTELLIGENCE
              </span>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                Audit Before You Spend 50 Hours Filming
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Verify mobile truncation &amp; thumbnail contrast before you hit record.
            </h2>
            <p className="text-xs text-neutral-400 max-w-2xl">
              78% of your viewers browse on mobile devices. Test how your title cuts off, verify thumbnail pop against dark YouTube feeds, and check safe-zone clearance before filming.
            </p>
          </div>

          <Link
            href="/dashboard/analyze"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer shadow-md"
          >
            <span>Launch Full Diagnostic</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Interactive Title Truncation Quick-Test */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-neutral-200 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-red-500" />
              <span>Quick Test Draft Title (Mobile Viewport Simulator):</span>
            </label>
            <span className={`text-[11px] font-mono ${draftTitle.length <= 45 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}`}>
              {draftTitle.length} chars {draftTitle.length > 0 ? (draftTitle.length <= 45 ? "(Mobile Safe Zone ✅)" : "(Truncates on Phone ⚠️)") : ""}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Type your draft video title here to preview mobile truncation..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-700 bg-neutral-950 text-white text-xs placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-red-500"
              onKeyDown={(e) => e.key === "Enter" && handleQuickAudit()}
            />
            <button
              type="button"
              onClick={handleQuickAudit}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Audit Title &amp; Thumbnail</span>
            </button>
          </div>
        </div>

        {/* 4 Pillars of Pre-Upload Intelligence */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-400">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile Truncation</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-snug">
              Guarantees curiosity tension is front-loaded in first 45 chars on phone feeds.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400">
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Theme Contrast</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-snug">
              Ensures thumbnail subject pops against YouTube's #0F0F0F dark mode app.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Safe-Zone Map</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-snug">
              Prevents faces and text from being covered by the bottom-right timestamp badge.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Target className="w-3.5 h-3.5" />
              <span>Curiosity Tension</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-snug">
              Checks title &amp; thumbnail synergy to create an irresistible open loop.
            </p>
          </div>
        </div>
      </section>

      {/* Connected Channel Status Banner */}
      {channel ? (
        <div className="p-4 rounded-2xl bg-white border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-shadow">
          <div className="flex items-center gap-3.5">
            <SafeAvatar
              src={channel.avatarUrl}
              alt={channel.title}
              width={48}
              height={48}
              className="w-12 h-12 rounded-full object-cover border border-neutral-200 shrink-0"
              fallbackClassName="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold shrink-0"
              fallbackIcon={<Youtube className="w-6 h-6 fill-red-600" />}
              fallbackText={channel.title}
            />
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
                onClick={() => handleQuickConnect()}
                disabled={connectingHandle || !quickHandle.trim()}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {connectingHandle ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Connect Instantly</span>
              </button>
            </div>
          </div>

          {/* Quick Recommendations */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-mono text-neutral-400 mr-1">Recommended:</span>
            {RECOMMENDED_CHANNELS.map((rc) => (
              <button
                key={rc.handle}
                type="button"
                onClick={() => {
                  setQuickHandle(rc.handle)
                  handleQuickConnect(rc.handle)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors cursor-pointer border border-neutral-200"
              >
                <span className="font-semibold">{rc.title}</span>
                <span className="text-[10px] text-neutral-400 font-mono">({rc.subs})</span>
              </button>
            ))}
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
                      <img src={o.thumbnail_url} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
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
              <div className="text-xl font-bold font-mono text-foreground mb-4">
                {Math.round(topic.opportunity.score)}
                <span className="text-xs text-muted-foreground font-normal">/100</span>
              </div>
              <Link 
                href={`/dashboard/ideas?topic=${topic.slug}`}
                className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline"
              >
                <span>Generate packaging angles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )) : (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="h-40 rounded-xl border bg-muted/20 animate-pulse" />
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default function DashboardIndex() {
  return (
    <Suspense fallback={
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
      </div>
    }>
      <DashboardIndexContent />
    </Suspense>
  )
}
