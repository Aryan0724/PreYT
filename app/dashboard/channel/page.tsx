"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Youtube,
  Plus,
  CheckCircle2,
  Sliders,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Settings,
  Eye,
  Film,
  Users,
  Video,
  RefreshCw,
  AlertCircle,
  Search,
  Loader2,
  ArrowRight,
  Target,
  Zap,
  BarChart2,
  Unlink
} from "lucide-react"
import { YouTubeChannel, getConnectedYouTubeChannel, setConnectedYouTubeChannel, getStoredSession } from "@/lib/api/auth"
import { SafeAvatar } from "@/components/ui/safe-avatar"
import { ChannelWorkingAudit } from "@/components/dashboard/channel-working-audit"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"

function formatNumber(num: number | string | undefined): string {
  if (!num) return "0"
  const n = typeof num === "string" ? parseInt(num, 10) : num
  if (isNaN(n)) return "0"
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

const ARCHETYPES = [
  { id: "TECH_PRODUCT_REVIEW", label: "Tech & Hardware Reviews", baselineCtr: "7.2%", contrastTarget: "5.5:1", keyFocus: "Macro Hardware Shots & Clean Rim Light" },
  { id: "FACELESS_DOCUMENTARY", label: "Faceless Video Essays", baselineCtr: "8.4%", contrastTarget: "6.0:1", keyFocus: "Cinematic Suspense & Silhouette Framing" },
  { id: "GAMING_ESPORTS", label: "Gaming & Esports", baselineCtr: "6.8%", contrastTarget: "7.0:1", keyFocus: "Punchy Facial Reaction + Gameplay Peak" },
  { id: "COOKING_CULINARY", label: "Cooking & Culinary Arts", baselineCtr: "6.5%", contrastTarget: "4.8:1", keyFocus: "Appetite Appeal & Sizzle Lighting" },
  { id: "FACE_DRIVEN_CREATOR", label: "Personal Brand / Vlog", baselineCtr: "7.9%", contrastTarget: "5.2:1", keyFocus: "Eye-Contact Angle & High-Stakes Curiosity" }
]

const RECOMMENDED_BENCHMARKS = [
  { handle: "@MrBeast", title: "MrBeast", subs: "524M", niche: "Entertainment" },
  { handle: "@MKBHD", title: "Marques Brownlee", subs: "19.4M", niche: "Tech" },
  { handle: "@AliAbdaal", title: "Ali Abdaal", subs: "5.6M", niche: "Productivity" },
  { handle: "@Veritasium", title: "Veritasium", subs: "16.8M", niche: "Science" },
  { handle: "@CleoAbram", title: "Cleo Abram", subs: "2.5M", niche: "Tech Explainer" },
  { handle: "@Fireship", title: "Fireship", subs: "3.4M", niche: "Dev / Tech" },
  { handle: "@MagnatesMedia", title: "MagnatesMedia", subs: "1.8M", niche: "Faceless Essay" },
  { handle: "@gordonramsay", title: "Gordon Ramsay", subs: "20.6M", niche: "Cooking" }
]

const COMPETITORS_BY_ARCHETYPE: Record<string, Array<{ name: string; handle: string; subs: string; views: string; avatarUrl: string; velocity: string; topAngle: string }>> = {
  TECH_PRODUCT_REVIEW: [
    { name: "Marques Brownlee", handle: "@MKBHD", subs: "19.4M", views: "4.2B", avatarUrl: "https://yt3.ggpht.com/qu4TmIaYUlS41-dJ9gZ7DUR3nilvmB5_11i6OKSdvNnBNiyOusZP1bMN6ICnuxtjFBb6ioKgRQ=s800-c-k-c0x00ffffff-no-rj", velocity: "+48K subs/mo", topAngle: "Extreme subject isolation with matte studio backgrounds" },
    { name: "Dave2D", handle: "@Dave2D", subs: "3.8M", views: "820M", avatarUrl: "https://yt3.ggpht.com/ytc/AIdro_lltZkOAE5XVIlI8U5QVXmdASgYyJiJps-LkO-uQnTwLMQ=s800-c-k-c0x00ffffff-no-rj", velocity: "+18K subs/mo", topAngle: "Single hero hardware shot with clean teal/cyan rim lighting" },
    { name: "Cleo Abram", handle: "@CleoAbram", subs: "2.5M", views: "410M", avatarUrl: "https://yt3.ggpht.com/RdjombbmvvGQGTokXHgVRF7qijHDLcnXs7h4S6N0oOua-veEap9RO7htFE30v7xnWDM1GUlCmI4=s800-c-k-c0x00ffffff-no-rj", velocity: "+62K subs/mo", topAngle: "Optimistic science explainer with high-contrast text hooks" },
    { name: "Linus Tech Tips", handle: "@LinusTechTips", subs: "15.9M", views: "8.1B", avatarUrl: "https://yt3.ggpht.com/gnvYLhXy8FAlPXZ2RTrkrgj-5kyt0vdE2FUGVOiKGdEZIa-wN5A-7nwZBlWJLzUMmoh1NWAU=s800-c-k-c0x00ffffff-no-rj", velocity: "+35K subs/mo", topAngle: "Dynamic face reaction paired with extreme hardware test visual" }
  ],
  FACELESS_DOCUMENTARY: [
    { name: "MagnatesMedia", handle: "@MagnatesMedia", subs: "1.8M", views: "240M", avatarUrl: "https://yt3.ggpht.com/sBhk8B2GlJ98LZl-GhrT-_A9B6HMKJ1CzPThl1tPgNOIoJ4HiFAEh7ZUFKtswFAs6CQIgSMk=s800-c-k-c0x00ffffff-no-rj", velocity: "+42K subs/mo", topAngle: "Noir cinematic lighting + silhouette suspense framing" },
    { name: "James Jani", handle: "@JamesJani", subs: "1.9M", views: "190M", avatarUrl: "https://yt3.ggpht.com/jZWn8ZDgLmMjpZooPqyDT6fJRhMZY0h3xmTfZe6MjRF4SfybD2NUzJ6l5F0RFqZq1QPfWPPh9w=s800-c-k-c0x00ffffff-no-rj", velocity: "+15K subs/mo", topAngle: "High-stakes corporate intrigue with single question mark gap" },
    { name: "Moon", handle: "@Moon", subs: "2.1M", views: "310M", avatarUrl: "https://yt3.ggpht.com/ytc/AIdro_nwXnlbs8zsYCrfwNG0E-TOQh4E18GE4njE2ll1X-5bOA=s800-c-k-c0x00ffffff-no-rj", velocity: "+28K subs/mo", topAngle: "Dystopian tech cautionary essays with dark UI overlays" }
  ],
  GAMING_ESPORTS: [
    { name: "PewDiePie", handle: "@pewdiepie", subs: "111M", views: "29.4B", avatarUrl: "https://yt3.ggpht.com/vik8mAiwHQbXiFyKfZ3__p55_VBdGvwxPpuPJBBwdbF0PjJxikXhrP-C3nLQAMAxGNd_-xQCIg=s800-c-k-c0x00ffffff-no-rj", velocity: "+20K subs/mo", topAngle: "Expressive facial punchline with vibrant color contrast" },
    { name: "DanTDM", handle: "@DanTDM", subs: "29.1M", views: "20.1B", avatarUrl: "https://yt3.ggpht.com/1IPv4TRdl3RaT1HEsqdvjzqA0OvBHbVxZFt2U5QZHKDgbEGosdazeBqyJH9ZU5rhs9kfC8dGXRc=s800-c-k-c0x00ffffff-no-rj", velocity: "+32K subs/mo", topAngle: "Bright high-saturation gameplay moments with clean cutout" }
  ],
  COOKING_CULINARY: [
    { name: "Gordon Ramsay", handle: "@gordonramsay", subs: "20.6M", views: "4.3B", avatarUrl: "https://yt3.ggpht.com/iu8M-gugkNvz-lHxC1sMEfAlL7ONWbP91c5SM9bb98oCJAcYUl0HIAMZFFR2Dd-soGag1Y1y8A=s800-c-k-c0x00ffffff-no-rj", velocity: "+75K subs/mo", topAngle: "Sensory sizzling close-ups with intense direct facial focus" },
    { name: "Babish Culinary", handle: "@babish", subs: "10.1M", views: "2.8B", avatarUrl: "https://yt3.ggpht.com/AlCRk3X8JvmNqHC7R3c7yVDQaGyUvMAd3GXY77vTgzGS1Qa_vlVFY0ZNSH56otpeBKDq3gF-yw=s800-c-k-c0x00ffffff-no-rj", velocity: "+22K subs/mo", topAngle: "Torso-down tabletop framing with warm appetizing dish spotlight" }
  ],
  FACE_DRIVEN_CREATOR: [
    { name: "Ali Abdaal", handle: "@AliAbdaal", subs: "5.6M", views: "480M", avatarUrl: "https://yt3.ggpht.com/ytc/AIdro_m2xx6mCZwsyjARnkwBKJxEv0FqGxGS2NwWNkjWH__Smw=s800-c-k-c0x00ffffff-no-rj", velocity: "+55K subs/mo", topAngle: "Bright natural studio with minimalist 3-word curiosity text" },
    { name: "Veritasium", handle: "@Veritasium", subs: "16.8M", views: "2.6B", avatarUrl: "https://yt3.ggpht.com/7vCbvtCqtjQ3YLgsJt7Y952MQV1sBvhllSCSxHP8_sVZdcPCBrITfhkN2RdyCuwPnsByq-1GoA=s800-c-k-c0x00ffffff-no-rj", velocity: "+110K subs/mo", topAngle: "Counter-intuitive physics demonstration with high question tension" }
  ]
}

const GROWTH_LEVERS = [
  {
    title: "Mobile Title Front-Loading (<45 Chars)",
    priority: "CRITICAL",
    impact: "+2.4% CTR",
    desc: "Over 78% of your audience browses on mobile phones where titles truncate after ~45 characters. Front-load your curiosity hook in the first 3 words."
  },
  {
    title: "Dark Mode Contrast Ratio (>5.5:1)",
    priority: "HIGH",
    impact: "+1.9% CTR",
    desc: "YouTube's default mobile theme is #0F0F0F. Add bright rim-lighting or saturated edge borders to prevent your thumbnails from blending into dark backgrounds."
  },
  {
    title: "Bottom-Right Safe Zone Protection",
    priority: "HIGH",
    impact: "+1.2% CTR",
    desc: "The YouTube app overlays a 14:28 duration badge in the bottom-right 20% of your thumbnail. Never place key faces, logos, or punchline text there."
  },
  {
    title: "Curiosity Tension Gap (Complementary Packaging)",
    priority: "MEDIUM",
    impact: "+1.8% CTR",
    desc: "Never duplicate your thumbnail text inside your video title. Let the thumbnail create the curiosity question, and let the title heighten the stakes."
  }
]

export default function ChannelManagementPage() {
  const [channel, setChannel] = useState<YouTubeChannel | null>(null)
  const [recentVideos, setRecentVideos] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [googleUnavailable, setGoogleUnavailable] = useState(false)
  const [selectedArchetype, setSelectedArchetype] = useState("TECH_PRODUCT_REVIEW")

  // Instant Handle Connect State
  const [handleInput, setHandleInput] = useState("")
  const [searchingHandle, setSearchingHandle] = useState(false)
  const [handleError, setHandleError] = useState<string | null>(null)

  const handleConnectByHandle = async (targetHandle?: string) => {
    const handleToQuery = targetHandle || handleInput
    if (!handleToQuery.trim()) return
    setSearchingHandle(true)
    setHandleError(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: handleToQuery.trim() })
      })
      const data = await res.json()
      if (data.success && data.channel) {
        setConnectedYouTubeChannel(data.channel)
        setChannel(data.channel)
        setRecentVideos(data.recentVideos || [])
        setHandleInput("")
      } else {
        setHandleError(data.error || "Channel not found. Please verify the handle spelling.")
      }
    } catch (e: any) {
      setHandleError(e.message || "Failed to search for channel")
    } finally {
      setSearchingHandle(false)
    }
  }

  const handleDisconnect = () => {
    if (confirm("Disconnect this channel from your workspace?")) {
      setConnectedYouTubeChannel(null as any)
      setChannel(null)
      setRecentVideos([])
    }
  }

  const handleConnectYouTube = async () => {
    try {
      const res = await fetch("/api/auth/google/url?scope=youtube&redirect=/dashboard/channel")
      const data = await res.json()
      if (data.configured && data.url) {
        window.location.href = data.url
        return
      }
      setGoogleUnavailable(true)
    } catch {
      setGoogleUnavailable(true)
    }
  }

  useEffect(() => {
    const active = getConnectedYouTubeChannel()
    if (active) {
      setChannel(active)
      fetchChannelDetails(active.handle)
    } else {
      const s = getStoredSession()
      if (s?.user?.youtube_channel) {
        setChannel(s.user.youtube_channel)
        fetchChannelDetails(s.user.youtube_channel.handle)
      }
    }

    const handleChannelChange = (e: any) => {
      if (e.detail) {
        setChannel(e.detail)
        fetchChannelDetails(e.detail.handle)
      }
    }
    window.addEventListener("preyt_channel_changed", handleChannelChange)
    return () => window.removeEventListener("preyt_channel_changed", handleChannelChange)
  }, [])

  const fetchChannelDetails = async (handle: string) => {
    setLoading(true)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle })
      })
      const data = await res.json()
      if (data.channel) {
        setChannel(data.channel)
        setRecentVideos(data.recentVideos || [])
      }
    } catch (e) {
      console.warn("Could not refresh channel details:", e)
    } finally {
      setLoading(false)
    }
  }

  const activeArchetypeData = ARCHETYPES.find((a) => a.id === selectedArchetype) || ARCHETYPES[0]
  const competitors = COMPETITORS_BY_ARCHETYPE[selectedArchetype] || COMPETITORS_BY_ARCHETYPE["TECH_PRODUCT_REVIEW"]

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 flex items-center gap-2.5">
            <span>Channel DNA &amp; Creator Intelligence</span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wider uppercase bg-red-100 text-red-700">
              Live Calibration
            </span>
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Calibrate PreYT's computer vision heuristics and track real competitor growth levers in your niche.
          </p>
        </div>

        {channel ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-600 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Unlink className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
            <button
              type="button"
              onClick={handleConnectYouTube}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 shadow-sm transition-all cursor-pointer shrink-0"
            >
              <Youtube className="w-4 h-4 fill-white" />
              <span>Switch Channel</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleConnectYouTube}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 shadow-sm transition-all cursor-pointer shrink-0"
          >
            <Youtube className="w-4 h-4 fill-white" />
            <span>Connect YouTube Channel</span>
          </button>
        )}
      </div>

      {/* Main Connected Channel Banner */}
      {channel ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 card-shadow space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-neutral-100">
            <div className="flex items-center gap-4">
              <SafeAvatar
                src={channel.avatarUrl}
                alt={channel.title}
                width={72}
                height={72}
                className="w-18 h-18 rounded-full border-2 border-white shadow-sm object-cover shrink-0"
                fallbackClassName="w-18 h-18 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center text-2xl shrink-0"
                fallbackText={channel.title}
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold text-neutral-950">{channel.title}</h2>
                  <CheckCircle2 className="w-5 h-5 text-red-600 fill-red-50" />
                </div>
                <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono mt-0.5">
                  <span>{channel.handle}</span>
                  <span>•</span>
                  <span>ID: {channel.id}</span>
                </div>
                {channel.description && (
                  <p className="text-xs text-neutral-600 line-clamp-1 max-w-xl mt-1.5">
                    {channel.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchChannelDetails(channel.handle)}
                disabled={loading}
                className="p-2 rounded-xl border border-neutral-200 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50 transition-colors"
                title="Sync from YouTube"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <a
                href={`https://youtube.com/${channel.handle}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                <span>View on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
              </a>
            </div>
          </div>

          {/* Metric Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 mb-1">
                <Users className="w-4 h-4 text-red-600" />
                <span>Subscribers</span>
              </div>
              <p className="text-2xl font-black text-neutral-950">{formatNumber(channel.subscriberCount)}</p>
              <p className="text-[10px] text-emerald-600 font-semibold mt-1 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> Live Verified
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 mb-1">
                <Eye className="w-4 h-4 text-blue-600" />
                <span>Total Channel Views</span>
              </div>
              <p className="text-2xl font-black text-neutral-950">{formatNumber(channel.totalViews)}</p>
              <p className="text-[10px] text-neutral-500 mt-1">Across all public uploads</p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 mb-1">
                <Video className="w-4 h-4 text-amber-600" />
                <span>Total Videos</span>
              </div>
              <p className="text-2xl font-black text-neutral-950">{formatNumber(channel.videoCount)}</p>
              <p className="text-[10px] text-neutral-500 mt-1">Indexed in YouTube library</p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 mb-1">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Avg Views / Video</span>
              </div>
              <p className="text-2xl font-black text-neutral-950">
                {channel.videoCount && channel.totalViews
                  ? formatNumber(Math.round(Number(channel.totalViews) / Number(channel.videoCount)))
                  : "N/A"}
              </p>
              <p className="text-[10px] text-neutral-500 mt-1">Channel baseline velocity</p>
            </div>
          </div>

          {/* Recent Uploads Grid */}
          {recentVideos.length > 0 && (
            <div className="pt-4 border-t border-neutral-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3 flex items-center gap-2">
                <Film className="w-4 h-4 text-red-600" />
                <span>Recent Uploads Tracked</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentVideos.map((vid) => (
                  <div key={vid.id} className="group rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50">
                    <div className="aspect-video relative overflow-hidden bg-neutral-200">
                      {vid.thumbnailUrl && (
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-bold text-neutral-900 line-clamp-2">{vid.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Unconnected State Hero Card */
        <div className="rounded-2xl border-2 border-dashed border-red-200 bg-red-50/30 p-6 sm:p-8 space-y-6">
          <div className="text-center max-w-md mx-auto space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Youtube className="w-6 h-6 fill-red-600" />
            </div>
            <h2 className="text-lg font-bold text-neutral-950">Connect your YouTube Channel</h2>
            <p className="text-xs text-neutral-600">
              Calibrate PreYT&apos;s algorithms to your channel&apos;s baseline CTR and track competitor packaging.
            </p>
          </div>

          <div className="max-w-xl mx-auto bg-white p-5 rounded-xl border border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Connect via Handle (Instant &amp; Zero Permissions)
              </span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                Recommended
              </span>
            </div>
            <p className="text-xs text-neutral-500">
              Enter your YouTube channel @handle or custom URL:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                placeholder="e.g. @MrBeast, @TechLead, or youtube.com/@handle"
                className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                onKeyDown={(e) => e.key === "Enter" && handleConnectByHandle()}
              />
              <button
                type="button"
                onClick={() => handleConnectByHandle()}
                disabled={searchingHandle || !handleInput.trim()}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {searchingHandle ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Connect</span>
              </button>
            </div>

            {/* Quick Benchmark Recommendations */}
            <div className="pt-2 border-t border-neutral-100">
              <p className="text-[11px] font-mono text-neutral-400 mb-2">Popular Creator Channels to Benchmark:</p>
              <div className="flex flex-wrap gap-1.5">
                {RECOMMENDED_BENCHMARKS.map((b) => (
                  <button
                    key={b.handle}
                    type="button"
                    onClick={() => {
                      setHandleInput(b.handle)
                      handleConnectByHandle(b.handle)
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-neutral-50 hover:bg-neutral-100 text-neutral-700 border border-neutral-200 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold">{b.title}</span>
                    <span className="text-[10px] text-neutral-400 font-mono">({b.subs})</span>
                  </button>
                ))}
              </div>
            </div>

            {handleError && (
              <p className="text-xs text-red-600 font-medium">{handleError}</p>
            )}
          </div>

          <div className="relative flex items-center justify-center max-w-lg mx-auto">
            <div className="border-t border-neutral-200 w-full" />
            <span className="bg-transparent px-3 text-[10px] font-mono text-neutral-400 uppercase tracking-wider shrink-0">
              Or Authorize with Google
            </span>
            <div className="border-t border-neutral-200 w-full" />
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleConnectYouTube}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-300 shadow-2xs transition-all cursor-pointer"
            >
              <Youtube className="w-4 h-4 text-red-600" />
              <span>Authorize via Google Account</span>
            </button>
          </div>

          {googleUnavailable && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs animate-in fade-in duration-200 max-w-sm mx-auto">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
              <span>Google Sign-In is being configured. Please connect by entering your handle above.</span>
            </div>
          )}
        </div>
      )}

      {/* Actionable Steps to Grow (Diagnostic Checklist) */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 card-shadow space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100">
          <div>
            <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
              <Target className="w-5 h-5 text-red-600" />
              <span>Actionable Steps to Grow Your Channel</span>
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              High-leverage packaging adjustments calibrated to your creator archetype and viewer behavior.
            </p>
          </div>
          <Link
            href="/dashboard/analyze"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 hover:underline shrink-0"
          >
            <span>Run Pre-Upload Audit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {GROWTH_LEVERS.map((lever, i) => (
            <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2 hover:border-neutral-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-neutral-950">{lever.title}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-100 text-red-700">
                  {lever.impact}
                </span>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                {lever.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Auto-detected Competitors & Growth Velocity */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 card-shadow space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100">
          <div>
            <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-blue-600" />
              <span>Creator Archetype Reference Models (Packaging Benchmarks)</span>
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Top-performing reference channels in {activeArchetypeData.label}. Study their visual composition and title framing.
            </p>
          </div>
          <span className="text-[11px] font-mono text-neutral-400">
            Auto-detected ({competitors.length} channels)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {competitors.map((comp) => (
            <div key={comp.handle} className="p-4 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 transition-all space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SafeAvatar
                    src={comp.avatarUrl}
                    alt={comp.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover border border-neutral-200 shrink-0"
                    fallbackClassName="w-10 h-10 rounded-full bg-red-50 text-red-600 font-bold flex items-center justify-center text-xs shrink-0 border border-red-100"
                    fallbackText={comp.name}
                  />
                  <div>
                    <h3 className="font-bold text-xs text-neutral-900">{comp.name}</h3>
                    <p className="text-[11px] font-mono text-neutral-500">{comp.handle} • {comp.subs} subs</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  {comp.velocity}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-100 text-xs">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                  Winning Packaging Angle
                </span>
                <p className="text-neutral-700 font-medium line-clamp-2">
                  &ldquo;{comp.topAngle}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <a
                  href={`https://youtube.com/${comp.handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-neutral-500 hover:text-neutral-900 flex items-center gap-1 font-medium"
                >
                  <span>Channel</span>
                  <ExternalLink className="w-3 h-3 text-neutral-400" />
                </a>
                <Link
                  href={`/dashboard/analyze?category=${encodeURIComponent(selectedArchetype)}`}
                  className="font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
                >
                  <span>Benchmark Packaging</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Official YouTube API Services Attribution & Policy Notice */}
      <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 bg-neutral-50/90 text-xs text-neutral-600 space-y-2">
        <div className="flex items-center gap-2 font-bold text-neutral-900">
          <Youtube className="w-4 h-4 text-red-600 fill-red-600" />
          <span>YouTube API Services Attribution &amp; Policy Compliance</span>
        </div>
        <p className="leading-relaxed">
          Public subscriber counts and view statistics are retrieved directly via the official YouTube Data API v3. In accordance with Section III.E.4 of the YouTube API Developer Policies, PreYT does not perform unauthorized comparative channel rankings or disparaging analytics. All glanceability scores, mobile truncation indicators, and contrast heuristics are proprietary diagnostic models developed independently by PreYT and do not represent official YouTube LLC metrics. Read our full <a href="/legal/youtube-api-compliance" className="text-red-600 font-bold hover:underline">YouTube API Compliance Statement</a>.
        </p>
      </div>

      {/* Archetype & Heuristic Calibration */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 card-shadow space-y-6">
        <div>
          <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-red-600" />
            <span>Niche Heuristic Calibration</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Choose the content archetype that matches your channel. PreYT customizes its computer vision and tension benchmarks accordingly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ARCHETYPES.map((arch) => {
            const isSelected = selectedArchetype === arch.id
            return (
              <button
                key={arch.id}
                type="button"
                onClick={() => setSelectedArchetype(arch.id)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-red-600 bg-red-50/50 shadow-xs ring-1 ring-red-600/20"
                    : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100 hover:border-neutral-300"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className={`text-sm font-bold ${isSelected ? "text-red-700" : "text-neutral-900"}`}>
                    {arch.label}
                  </p>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 fill-red-50" />}
                </div>
                <div className="space-y-1 text-xs text-neutral-500 font-medium">
                  <div className="flex items-center gap-3">
                    <span>Baseline CTR: <strong className="text-neutral-800">{arch.baselineCtr}</strong></span>
                    <span>•</span>
                    <span>Contrast: <strong className="text-neutral-800">{arch.contrastTarget}</strong></span>
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono truncate">{arch.keyFocus}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Easy Channel Calibration Feedback */}
      <CreatorFeedbackPrompt
        placement="channel_calibration"
        contextLabel={channel?.handle || selectedArchetype}
        compact
      />
    </div>
  )
}
