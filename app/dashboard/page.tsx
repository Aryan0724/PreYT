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
  ArrowRight,
  Youtube,
  CheckCircle2,
  Flame,
  Search,
  Sparkles,
  ExternalLink,
  Smartphone,
  Moon,
  ShieldCheck,
  Zap,
  Target,
  Tv,
  Lightbulb,
  ActivitySquare,
  Compass,
  Layers,
  HelpCircle,
  PlayCircle
} from "lucide-react"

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

  // Quick Audit Bar
  const [draftTitle, setDraftTitle] = useState("")

  const userNiche = searchParams.get("niche") || session?.user?.niche || "tech"
  const userCountry = session?.user?.country || "India"

  useEffect(() => {
    const s = getStoredSession()
    if (s) setSession(s)

    fetchRadarTopics({ limit: 4 })
      .then(res => setRadarTopics(res.topics?.slice(0, 4) || []))
      .catch(() => {})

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

  const firstName = session?.user?.full_name?.split(" ")[0] || "Creator"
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
    <div className="flex flex-col gap-8 pb-16 max-w-6xl mx-auto">
      {/* ─── Top Greeting & Channel Badge ─── */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              Welcome to PreYT, {firstName} 👋
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
              Active Studio
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 flex flex-wrap items-center gap-1.5">
            <span>Packaging &amp; CTR prediction workspace for</span>
            <span className="font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded uppercase text-[11px] font-mono">
              {userNiche}
            </span>
            <span>({userCountry})</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {channel ? (
            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-neutral-50 rounded-xl border border-neutral-200">
              <SafeAvatar
                src={channel.avatarUrl}
                alt={channel.title}
                width={32}
                height={32}
                className="w-8 h-8 rounded-full object-cover border border-neutral-200 shrink-0"
                fallbackClassName="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs"
                fallbackText={channel.title}
              />
              <div className="text-left">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-neutral-900 truncate max-w-[140px]">{channel.title}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-red-600 fill-red-50" />
                </div>
                <span className="text-[10px] text-neutral-500 font-mono">
                  {channel.handle} • {channel.subscriberCount ? `${Number(channel.subscriberCount).toLocaleString()} subs` : "Connected"}
                </span>
              </div>
            </div>
          ) : (
            <button
              onClick={() => handleQuickConnect("@MKBHD")}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Youtube className="w-3.5 h-3.5 text-red-600 fill-red-600" />
              <span>Connect Channel</span>
            </button>
          )}

          <Link
            href="/dashboard/analyze"
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>Predict Packaging CTR</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* ─── P0 SINGLE HERO CTA: FOCUSED VALUE FIRST (Eliminates Choice Paralysis) ─── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 p-8 sm:p-10 text-white shadow-xl border border-neutral-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 fill-red-400" />
            <span>Pre-Filming Packaging Intelligence</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
            Audit Your Video Packaging Before Filming.
          </h2>

          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
            Never spend 40 hours shooting and editing until you know your title and thumbnail will stop the scroll. Predict mobile CTR, 14:28 timestamp safe-zone clearance, and 30-second viewer bounce risk in 5 seconds.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <Link
              href="/dashboard/analyze"
              className="px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-lg hover:shadow-red-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Audit Your Video Package Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard/analyze?sample=tech_docker"
              className="px-5 py-3.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 text-neutral-200 hover:text-white text-sm font-semibold border border-neutral-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>⚡ Try Live Sample Demo (1-Click)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── P0 ONBOARDING CHECKLIST: GUIDED PATH TO ACTIVATION (Zeigarnik Effect) ─── */}
      <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-red-600" />
              <h2 className="text-base font-bold text-neutral-900">
                Creator Onboarding Checklist
              </h2>
            </div>
            <p className="text-xs text-neutral-500">
              Complete these 4 rapid steps to calibrate your channel packaging for maximum click-through rate.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="w-32 bg-neutral-100 h-2 rounded-full overflow-hidden">
              <div className="bg-red-600 h-full rounded-full transition-all duration-500" style={{ width: "25%" }} />
            </div>
            <span className="text-xs font-mono font-bold text-neutral-700">1 of 4 (25%)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Step 1: Completed */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-emerald-700">STEP 1</span>
              <span className="text-xs font-bold text-emerald-600">✓ Done</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900">Creator Studio Activated</h4>
            <p className="text-[11px] text-neutral-500">Workspace initialized with full OpenCV &amp; CatBoost engine access.</p>
          </div>

          {/* Step 2 */}
          <Link
            href="/dashboard/analyze"
            className="p-4 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 hover:bg-red-50/20 space-y-2 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-red-600">STEP 2</span>
              <span className="text-[11px] text-neutral-400 group-hover:text-red-600 font-bold">Action →</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
              Run First Video Package Audit
            </h4>
            <p className="text-[11px] text-neutral-500">Upload a thumbnail and title to test glanceability and CTR tier.</p>
          </Link>

          {/* Step 3 */}
          <Link
            href="/tools/youtube-feed-preview"
            className="p-4 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 hover:bg-red-50/20 space-y-2 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-red-600">STEP 3</span>
              <span className="text-[11px] text-neutral-400 group-hover:text-red-600 font-bold">Preview →</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
              Check 14:28 Duration Safe Zone
            </h4>
            <p className="text-[11px] text-neutral-500">Simulate dark-mode phone feed and ensure duration badge won\'t cover text.</p>
          </Link>

          {/* Step 4 */}
          <Link
            href="/dashboard/analyze?sample=tech_docker"
            className="p-4 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 hover:bg-red-50/20 space-y-2 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-red-600">STEP 4</span>
              <span className="text-[11px] text-neutral-400 group-hover:text-red-600 font-bold">Audit Hook →</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
              Verify 30s Retention Hook
            </h4>
            <p className="text-[11px] text-neutral-500">Ensure video script delivers on the thumbnail premise in the first 30 seconds.</p>
          </Link>
        </div>
      </section>

      {/* ─── SECTION 1: HOW PREYT WORKS (Eliminates User Confusion) ─── */}
      <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
              <Compass className="w-4 h-4 text-red-600" />
              <span>How PreYT Works (Your 3-Step YouTube Packaging Workflow)</span>
            </h2>
            <p className="text-xs text-neutral-500">
              Never spend 50 hours filming a video until you verify the packaging will stop the scroll.
            </p>
          </div>
          <span className="hidden sm:inline-block text-[11px] font-mono font-semibold text-neutral-400">
            PRE-UPLOAD FORMULA
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Step 1 */}
          <Link
            href="/dashboard/niche"
            className="group p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 hover:bg-neutral-50 hover:border-neutral-300 transition-all flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded">
                  STEP 1 · FIND ANOMALIES
                </span>
                <Flame className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
                Niche Outliers &amp; High-Demand Ideas
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Scan YouTube for videos outperforming their channel averages by 3x–10x. Discover what concepts and visual hooks are breaking through right now.
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-neutral-700 group-hover:text-red-600">
              <span>Explore Outliers</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* Step 2 */}
          <Link
            href="/dashboard/analyze"
            className="group p-4 rounded-xl border-2 border-red-200 bg-red-50/20 hover:bg-red-50/40 hover:border-red-300 transition-all flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-600 bg-red-100 px-2 py-0.5 rounded">
                  STEP 2 · CORE ACTION
                </span>
                <Zap className="w-4 h-4 text-red-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
                Predict Packaging Performance
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Upload your draft thumbnail and title. Our CatBoost ML + OpenCV engine evaluates mobile truncation, dark-mode contrast, and safe-zone clearance before you hit record.
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-red-600">
              <span>Launch Packaging Audit</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* Step 3 */}
          <Link
            href="/dashboard/channel"
            className="group p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 hover:bg-neutral-50 hover:border-neutral-300 transition-all flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-600 bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded">
                  STEP 3 · AUDIT &amp; RETENTION
                </span>
                <Tv className="w-4 h-4 text-neutral-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
                Channel DNA &amp; Closed-Loop Sync
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Benchmark your recent uploads. PreYT extracts your top 3 proven winning patterns and 3 performance drag leaks to continuously refine your packaging formula.
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-neutral-700 group-hover:text-red-600">
              <span>View Channel DNA</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* ─── SECTION 2: HERO PACKAGING LAUNCHPAD ─── */}
      <section className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-red-600 text-white">
                PRE-UPLOAD SIMULATOR
              </span>
              <span className="text-xs font-mono text-emerald-600 font-semibold">
                Test Before Rendering or Uploading
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900">
              Audit your draft video title &amp; thumbnail right now
            </h2>
            <p className="text-xs text-neutral-500 max-w-2xl">
              Preview how your title truncates on iPhone and Android screens, check subject pop against YouTube's dark theme, and verify the timestamp badge won't cover critical details.
            </p>
          </div>

          <Link
            href="/dashboard/analyze"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0 shadow-xs"
          >
            <span>Full Diagnostic Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Quick Title Truncation Simulator Input */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-red-600" />
              <span>Mobile Truncation Preview:</span>
            </label>
            <span className={`text-[11px] font-mono font-bold ${draftTitle.length <= 45 ? "text-emerald-600" : "text-amber-600"}`}>
              {draftTitle.length} characters {draftTitle.length > 0 ? (draftTitle.length <= 45 ? "(Fits Mobile Feed ✅)" : "(Truncates on Phones ⚠️)") : ""}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Type your draft video title here to preview mobile feed truncation..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-xs placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              onKeyDown={(e) => e.key === "Enter" && handleQuickAudit()}
            />
            <button
              type="button"
              onClick={handleQuickAudit}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-xs"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Predict Packaging CTR</span>
            </button>
          </div>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-600">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile Truncation</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-snug">
              Ensures core tension and curiosity loop are placed in the first 45 characters.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600">
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Feed Contrast</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-snug">
              Checks 4.5:1 WCAG contrast against YouTube's dark mode app background.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Safe-Zone Map</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-snug">
              Guarantees the bottom-right timestamp badge doesn't hide faces or key words.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <Target className="w-3.5 h-3.5" />
              <span>Curiosity Loop</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-snug">
              Scores title and thumbnail synergy to prevent viewer click-away bounce.
            </p>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: LIVE VIRAL OUTLIERS IN CREATOR'S NICHE ─── */}
      <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-sm text-neutral-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>Live Breakthrough Outliers in {userNiche.toUpperCase()}</span>
            </h2>
            <p className="text-xs text-neutral-500">
              Videos dramatically outperforming their channel's average view count (Ground truth for what works right now)
            </p>
          </div>
          <Link
            href="/dashboard/niche"
            className="text-xs text-red-600 font-bold hover:underline flex items-center gap-1"
          >
            <span>Explore All Outliers</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {outliers.length > 0 ? (
            outliers.slice(0, 4).map((o: any) => (
              <div
                key={o.video_id}
                className="rounded-xl border border-neutral-200 overflow-hidden bg-white hover:border-neutral-300 transition-all shadow-2xs group flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video relative bg-neutral-100 overflow-hidden">
                    {o.thumbnail_url ? (
                      <img
                        src={o.thumbnail_url}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                        No Preview
                      </div>
                    )}
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-orange-600 text-white font-mono text-[10px] font-bold shadow-xs">
                      {Number(o.outlier_ratio || 5.0).toFixed(1)}x Multiplier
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
                    className="w-full py-1.5 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[11px] font-semibold text-neutral-700 flex items-center justify-center gap-1 transition-colors border border-neutral-200"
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

      {/* ─── SECTION 4: YOUTUBE POLICY COMPLIANCE & DATA INTEGRITY NOTICE ─── */}
      <footer className="p-4 rounded-xl bg-neutral-100/70 border border-neutral-200 text-neutral-500 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>YouTube API Compliance:</strong> PreYT operates in full accordance with YouTube API Services Terms. Zero automated scraping. No raw PII retained beyond 30 days.
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/legal/youtube-api-compliance" className="text-neutral-700 hover:text-neutral-950 font-semibold underline">
            API Compliance Audit
          </Link>
          <span>·</span>
          <Link href="/legal/privacy" className="text-neutral-700 hover:text-neutral-950 font-semibold underline">
            Privacy Policy
          </Link>
          <span>·</span>
          <a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer" className="text-neutral-700 hover:text-neutral-950 font-semibold underline">
            YouTube ToS
          </a>
        </div>
      </footer>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-neutral-500">Loading PreYT Creator Studio...</div>}>
      <DashboardIndexContent />
    </Suspense>
  )
}
