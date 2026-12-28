"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Tv,
  Type,
  Youtube,
} from "lucide-react"
import {
  getAuthHeaders,
  getConnectedYouTubeChannel,
  getStoredSession,
  refreshConnectedChannelMetadata,
  setConnectedYouTubeChannel,
  type YouTubeChannel,
} from "@/lib/api/auth"
import { SafeAvatar } from "@/components/ui/safe-avatar"
import {
  ChannelWorkingAudit,
  type AuditCompetitorInsights,
  type CompetitorChannelItem,
  type PeerOutlierItem,
} from "@/components/dashboard/channel-working-audit"
import { detectChannelNiche, extractChannelTopicQuery } from "@/lib/channel-niche"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { StudioReachPanel } from "@/components/dashboard/studio-reach-panel"

interface ChannelVideo {
  videoId: string
  title: string
  thumbnailUrl: string
  publishedAt: string
  viewCount: number
  viewCountFormatted: string
  likeCount: number
  relativeTime: string
  status: "OUTPERFORMED" | "STABLE" | "UNDERPERFORMING"
  performanceRatio: number
  youtubeUrl: string
}

const SAMPLE_HANDLES = [
  { handle: "@MKBHD", label: "Tech (@MKBHD)" },
  { handle: "@AliAbdaal", label: "Productivity (@AliAbdaal)" },
  { handle: "@Fireship", label: "Coding (@Fireship)" },
  { handle: "@Veritasium", label: "Science (@Veritasium)" },
]

function formatCompact(num: number | string | undefined): string {
  if (!num) return "0"
  const n = typeof num === "string" ? parseInt(String(num).replace(/,/g, ""), 10) : num
  if (isNaN(n) || n <= 0) return "0"
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

function guessTopicFromChannel(ch: YouTubeChannel | null, videos: ChannelVideo[]): string {
  let savedNiche: string | null = null
  try {
    const savedCh = localStorage.getItem("preyt_user_niche_channel")
    if (!ch || !savedCh || savedCh === (ch.id || ch.handle)) {
      savedNiche = localStorage.getItem("preyt_user_niche")
    }
  } catch {}
  return detectChannelNiche(
    ch,
    videos.map((v) => v.title),
    savedNiche
  )
}

function explainWinningTitle(title: string, ratio: number): string {
  const tips: string[] = []
  if (title.length <= 52) tips.push(`Short title (${title.length} letters — fits on phones)`)
  if (/\d/.test(title)) tips.push("Uses a specific number")
  if (/\b(why|how|secret|tested|mistake|best|worst|never|stop|truth|vs)\b/i.test(title)) {
    tips.push("Clear curiosity hook")
  }
  if (tips.length === 0) tips.push(`Strong topic fit (${ratio.toFixed(1)}× your normal views)`)
  return tips.slice(0, 2).join(" · ")
}

function explainWeakTitle(title: string): string {
  const issues: string[] = []
  if (title.length > 55) {
    issues.push(`Too long (${title.length} letters — phones cut it off after letter 50)`)
  }
  if (!/\d|\?|!|\b(why|how|best|worst|vs|secret|truth|stop|mistake|tested)\b/i.test(title)) {
    issues.push("Missing a clear hook, number, or question")
  }
  if (/part\s*\d|ep\.?\s*\d|episode|vlog\s*#?\d/i.test(title)) {
    issues.push("Episode/Part wording hides why new viewers should care")
  }
  if (issues.length === 0) {
    issues.push("Topic may feel too narrow or thumbnail didn't create enough curiosity")
  }
  return issues[0]
}

export default function ChannelIntelligencePage() {
  const [channel, setChannel] = useState<YouTubeChannel | null>(null)
  const [videos, setVideos] = useState<ChannelVideo[]>([])
  const [avgViews, setAvgViews] = useState<number>(0)
  const [loadingVideos, setLoadingVideos] = useState(false)
  const [videoError, setVideoError] = useState<string | null>(null)

  const [peerTopic, setPeerTopic] = useState("Faceless Documentary")
  const [peerTopicQuery, setPeerTopicQuery] = useState("")
  const [peerOutliers, setPeerOutliers] = useState<PeerOutlierItem[]>([])
  const [competitorChannels, setCompetitorChannels] = useState<CompetitorChannelItem[]>([])
  const [peerCompetitorInsights, setPeerCompetitorInsights] = useState<AuditCompetitorInsights | undefined>(undefined)
  const [loadingPeers, setLoadingPeers] = useState(false)

  const [quickHandle, setQuickHandle] = useState("")
  const [connecting, setConnecting] = useState(false)
  const [connectErr, setConnectErr] = useState<string | null>(null)

  const [videoTab, setVideoTab] = useState<"latest" | "winners" | "underperformers">("latest")
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const lastAutoSyncRef = React.useRef<number>(0)

  const loadPeerOutliers = useCallback(
    async (topic: string, topicQuery = "", excludeChannelId = "", region = "US") => {
      setLoadingPeers(true)
      try {
        const params = new URLSearchParams({
          niche: topic,
          limit: "9",
          region: region || "US",
          passive: "1",
        })
        if (topicQuery) params.set("topicQuery", topicQuery)
        if (excludeChannelId) params.set("excludeChannelId", excludeChannelId)

        const res = await fetch(`/api/creator/outlier?${params.toString()}`)
        const json = await res.json().catch(() => ({}))
        const rows = json?.data?.outliers || json?.outliers || []
        const comps = json?.data?.competitor_channels || []
        setPeerOutliers(Array.isArray(rows) ? rows : [])
        setCompetitorChannels(Array.isArray(comps) ? comps : [])
        setPeerCompetitorInsights(json?.data?.competitor_insights || undefined)
      } catch {
        setPeerOutliers([])
        setCompetitorChannels([])
        setPeerCompetitorInsights(undefined)
      } finally {
        setLoadingPeers(false)
      }
    },
    []
  )

  const loadChannelVideos = useCallback(
    async (targetChannel: YouTubeChannel, forceRefresh = false) => {
      setLoadingVideos(true)
      setVideoError(null)
      try {
        let playlistId = targetChannel.uploadsPlaylistId
        let activeCh = targetChannel

        // Refresh channel metadata (subscribers, upload count, views, uploadsPlaylistId)
        if (forceRefresh || !playlistId) {
          const refreshed = await refreshConnectedChannelMetadata(targetChannel, forceRefresh)
          if (refreshed?.channel) {
            activeCh = refreshed.channel
            playlistId = activeCh.uploadsPlaylistId
            setChannel(activeCh)
          } else if (!playlistId && (targetChannel.handle || targetChannel.title)) {
            const resolveRes = await fetch("/api/youtube/connect", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json", ...getAuthHeaders() },
              body: JSON.stringify({
                handle: targetChannel.handle || targetChannel.title,
                forceRefresh,
              }),
            })
            const resolveJson = await resolveRes.json().catch(() => ({}))
            if (resolveRes.ok && resolveJson.channel) {
              activeCh = resolveJson.channel
              playlistId = activeCh.uploadsPlaylistId
              setConnectedYouTubeChannel(activeCh, { silent: true })
              setChannel(activeCh)
            }
          }
        } else {
          // Silently update channel counters in parallel without delaying video load
          refreshConnectedChannelMetadata(targetChannel, false).then((refreshed) => {
            if (refreshed?.channel) setChannel(refreshed.channel)
          })
        }

        if (!playlistId) {
          setVideoError("Could not find recent uploads for this channel. Try reconnecting your @handle.")
          setVideos([])
          const guessedFallback = guessTopicFromChannel(activeCh, [])
          const topicQ = extractChannelTopicQuery(activeCh, [])
          setPeerTopic(guessedFallback)
          setPeerTopicQuery(topicQ)
          loadPeerOutliers(guessedFallback, topicQ, activeCh.id, activeCh.country || "US")
          return
        }

        const vidUrl = `/api/youtube/videos?playlistId=${encodeURIComponent(playlistId)}&maxResults=16${forceRefresh ? "&refresh=1" : ""}`
        const vidRes = await fetch(vidUrl, { cache: "no-store" })
        const vidJson = await vidRes.json().catch(() => ({}))
        if (!vidRes.ok || !Array.isArray(vidJson.videos)) {
          setVideoError(vidJson.error || "Could not load recent videos from YouTube right now.")
          setVideos([])
          const guessedFallback = guessTopicFromChannel(activeCh, [])
          const topicQ = extractChannelTopicQuery(activeCh, [])
          setPeerTopic(guessedFallback)
          setPeerTopicQuery(topicQ)
          loadPeerOutliers(guessedFallback, topicQ, activeCh.id, activeCh.country || "US")
          return
        }

        const list: ChannelVideo[] = vidJson.videos
        setVideos(list)
        setAvgViews(vidJson.avgViews || 0)
        lastAutoSyncRef.current = Date.now()
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))

        const guessed = guessTopicFromChannel(activeCh, list)
        const topicQ = extractChannelTopicQuery(
          activeCh,
          list.map((v) => v.title)
        )
        setPeerTopic(guessed)
        setPeerTopicQuery(topicQ)
        loadPeerOutliers(guessed, topicQ, activeCh.id, activeCh.country || "US")
      } catch {
        setVideoError("Network error while fetching channel videos.")
      } finally {
        setLoadingVideos(false)
      }
    },
    [loadPeerOutliers]
  )

  useEffect(() => {
    const s = getStoredSession()
    const ch = getConnectedYouTubeChannel() || s?.user?.youtube_channel || null
    if (ch) {
      setChannel(ch)
      loadChannelVideos(ch)
    } else {
      const fallbackNiche = guessTopicFromChannel(null, [])
      setPeerTopic(fallbackNiche)
      loadPeerOutliers(fallbackNiche)
    }

    const onChChange = (e: Event) => {
      const next = (e as CustomEvent).detail as YouTubeChannel | null
      setChannel(next)
      if (next) {
        loadChannelVideos(next, true)
      } else {
        setVideos([])
      }
    }
    const onFocusSync = () => {
      if (document.visibilityState === "hidden") return
      if (Date.now() - lastAutoSyncRef.current < 90_000) return
      const latestCh = getConnectedYouTubeChannel() || getStoredSession()?.user?.youtube_channel || null
      if (latestCh) {
        loadChannelVideos(latestCh, true)
      }
    }
    window.addEventListener("preyt_channel_changed", onChChange)
    window.addEventListener("focus", onFocusSync)
    document.addEventListener("visibilitychange", onFocusSync)
    return () => {
      window.removeEventListener("preyt_channel_changed", onChChange)
      window.removeEventListener("focus", onFocusSync)
      document.removeEventListener("visibilitychange", onFocusSync)
    }
  }, [loadChannelVideos, loadPeerOutliers])

  const handleQuickConnect = async (override?: string) => {
    const q = (override ?? quickHandle).trim()
    if (!q) return
    setConnecting(true)
    setConnectErr(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ handle: q, forceRefresh: true }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.channel) {
        setConnectErr(data.error || "Could not find that YouTube handle.")
        return
      }
      try {
        localStorage.removeItem("preyt_user_niche")
        localStorage.removeItem("preyt_user_niche_channel")
      } catch {}
      setConnectedYouTubeChannel(data.channel)
      setChannel(data.channel)
      setQuickHandle("")
    } catch {
      setConnectErr("Could not reach YouTube right now. Please try again.")
    } finally {
      setConnecting(false)
    }
  }

  const insights = useMemo(() => {
    if (videos.length === 0) {
      return {
        winners: [] as ChannelVideo[],
        underperformers: [] as ChannelVideo[],
        avgTopLen: 46,
        avgLowLen: 64,
        topNumbersPct: 60,
        lowNumbersPct: 20,
        topQuestionsPct: 40,
        lowQuestionsPct: 10,
      }
    }

    const sortedHigh = [...videos].sort((a, b) => b.performanceRatio - a.performanceRatio)
    const sortedLow = [...videos].sort((a, b) => a.performanceRatio - b.performanceRatio)

    if (videos.length === 1) {
      return {
        winners: sortedHigh,
        underperformers: [] as ChannelVideo[],
        avgTopLen: sortedHigh[0].title.length,
        avgLowLen: 0,
        topNumbersPct: /\d/.test(sortedHigh[0].title) ? 100 : 0,
        lowNumbersPct: 0,
        topQuestionsPct: /\?|\b(why|how|what)\b/i.test(sortedHigh[0].title) ? 100 : 0,
        lowQuestionsPct: 0,
      }
    }

    const splitCount = Math.max(1, Math.min(6, Math.floor(videos.length / 2)))
    const winners = sortedHigh.slice(0, splitCount)
    const winnerIds = new Set(winners.map((w) => w.videoId))
    const underperformers = sortedLow.filter((v) => !winnerIds.has(v.videoId)).slice(0, splitCount)

    const avgLen = (arr: ChannelVideo[]) =>
      arr.length
        ? Math.round(arr.reduce((sum, v) => sum + v.title.length, 0) / arr.length)
        : 0
    const pctMatch = (arr: ChannelVideo[], re: RegExp) =>
      arr.length ? Math.round((arr.filter((v) => re.test(v.title)).length / arr.length) * 100) : 0

    return {
      winners,
      underperformers,
      avgTopLen: avgLen(winners),
      avgLowLen: avgLen(underperformers),
      topNumbersPct: pctMatch(winners, /\d/),
      lowNumbersPct: pctMatch(underperformers, /\d/),
      topQuestionsPct: pctMatch(winners, /\?|\b(why|how|what)\b/i),
      lowQuestionsPct: pctMatch(underperformers, /\?|\b(why|how|what)\b/i),
    }
  }, [videos])

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* ─── 1. PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Your Channel Breakdown
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            See which of your videos got the most clicks, what your best thumbnails and titles do differently, and what top channels in your topic are doing right.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("preyt_open_connect_channel"))}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Youtube className="w-4 h-4 text-red-600 fill-red-600" />
          <span>{channel ? "Switch Channel" : "Connect Channel"}</span>
        </button>
      </div>

      {/* ─── 2. CONNECTED CHANNEL SUMMARY OR INSTANT SYNC BAR ─── */}
      {channel ? (
        <div className="rounded-2xl border border-[#EAEFF4] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <SafeAvatar
              src={channel.avatarUrl}
              alt={channel.title}
              width={52}
              height={52}
              className="w-13 h-13 rounded-full object-cover border border-slate-200 shrink-0"
              fallbackClassName="w-13 h-13 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0"
              fallbackText={channel.title}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900 truncate">{channel.title}</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                  Synced
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono truncate">{channel.handle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4]">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Subscribers</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {formatCompact(channel.subscriberCount)}
              </p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4]">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Normal Views / Video</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {avgViews > 0 ? formatCompact(avgViews) : "Calculating..."}
              </p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4]">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Recent Analyzed</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {videos.length} videos
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadChannelVideos(channel, true)}
              disabled={loadingVideos}
              className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Fetch latest uploads and subscriber stats from YouTube"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingVideos ? "animate-spin" : ""}`} />
              <span>{loadingVideos ? "Syncing..." : lastSyncedAt ? `Refresh (${lastSyncedAt})` : "Refresh"}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-blue-200 bg-white p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <Tv className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">
                Connect your YouTube channel to see what works on your videos
              </h2>
              <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
                Enter your <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">@handle</code> or paste your channel link below. We&apos;ll pull your latest uploads and compare your highest-view videos against your slower ones in plain language.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 max-w-2xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickHandle}
                onChange={(e) => setQuickHandle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleQuickConnect()}
                placeholder="Type @yourhandle (e.g. @MKBHD) or YouTube channel URL..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleQuickConnect()}
              disabled={connecting || !quickHandle.trim()}
              className="px-5 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{connecting ? "Connecting..." : "Analyze My Channel"}</span>
            </button>
          </div>

          {connectErr && <p className="text-xs text-red-600 font-medium">{connectErr}</p>}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-medium text-slate-400">Or try an example channel:</span>
            {SAMPLE_HANDLES.map((s) => (
              <button
                key={s.handle}
                type="button"
                onClick={() => handleQuickConnect(s.handle)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── 2b. REAL CTR & IMPRESSIONS STUDIO (CSV + Reporting API) ─── */}
      <StudioReachPanel />

      {/* ─── 3. WHICH VIDEOS PERFORMED BEST VS UNDERPERFORMED ─── */}
      {channel && (
        <section className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Which of Your Videos Performed Well vs Underperformed
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Compared against your channel average of{" "}
                <span className="font-bold text-slate-800">{formatCompact(avgViews)} views</span> per upload.
              </p>
            </div>

            <div className="flex flex-wrap items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs w-fit gap-0.5">
              <button
                type="button"
                onClick={() => setVideoTab("latest")}
                className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  videoTab === "latest"
                    ? "bg-white text-blue-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Youtube className="w-3.5 h-3.5" />
                <span>Latest Uploads ({videos.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setVideoTab("winners")}
                className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  videoTab === "winners"
                    ? "bg-white text-emerald-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Performed Well ({insights.winners.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setVideoTab("underperformers")}
                className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  videoTab === "underperformers"
                    ? "bg-white text-amber-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>Got Fewer Views ({insights.underperformers.length})</span>
              </button>
            </div>
          </div>

          {loadingVideos ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-52 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
              ))}
            </div>
          ) : videoError ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              {videoError}
            </div>
          ) : videos.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
              No recent public videos found on this channel yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(videoTab === "latest" ? videos : videoTab === "winners" ? insights.winners : insights.underperformers).map((v) => {
                const isWinner = videoTab === "winners" || (videoTab === "latest" && v.performanceRatio >= 1.2)
                return (
                  <div
                    key={v.videoId}
                    className={`rounded-xl border overflow-hidden flex flex-col justify-between ${
                      isWinner
                        ? "border-emerald-200/80 bg-emerald-50/25"
                        : "border-amber-200/80 bg-amber-50/25"
                    }`}
                  >
                    <div>
                      <div className="aspect-video relative bg-slate-100">
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isWinner
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-900/85 text-amber-200"
                          }`}
                        >
                          {v.performanceRatio.toFixed(1)}× your average
                        </span>
                      </div>
                      <div className="p-3.5 space-y-2">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                          {v.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Eye className="w-3 h-3" />
                            {v.viewCountFormatted} views
                          </span>
                          <span>·</span>
                          <span>{v.relativeTime}</span>
                        </div>
                        <p
                          className={`text-[11px] leading-relaxed p-2 rounded-lg border ${
                            isWinner
                              ? "bg-white border-emerald-100 text-emerald-800"
                              : "bg-white border-amber-100 text-amber-900"
                          }`}
                        >
                          {isWinner
                            ? explainWinningTitle(v.title, v.performanceRatio)
                            : explainWeakTitle(v.title)}
                        </p>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 flex items-center justify-between">
                      <Link
                        href={`/dashboard/analyze?title=${encodeURIComponent(v.title)}`}
                        className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                      >
                        <span>{isWinner ? "Test next idea like this" : "Rewrite & test title"}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* ─── 4. WHAT YOUR BEST TITLES & THUMBNAILS DO DIFFERENTLY ─── */}
      {channel && videos.length >= 2 && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Title Patterns */}
          <div className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Type className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Titles That Work vs Don&apos;t Work for You
                </h2>
                <p className="text-xs text-slate-500">Based on your own top vs lower-view uploads</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70 space-y-1">
                <p className="text-[11px] font-bold text-emerald-800">What Worked in Your Best Videos</p>
                <p className="text-lg font-black text-slate-900 tabular-nums">
                  ~{insights.avgTopLen} letters
                </p>
                <p className="text-[11px] text-slate-600">
                  {insights.topNumbersPct}% use numbers · {insights.topQuestionsPct}% spark a clear question
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/70 space-y-1">
                <p className="text-[11px] font-bold text-amber-800">What Hurt Your Slower Videos</p>
                <p className="text-lg font-black text-slate-900 tabular-nums">
                  ~{insights.avgLowLen} letters
                </p>
                <p className="text-[11px] text-slate-600">
                  {insights.lowNumbersPct}% use numbers · {insights.lowQuestionsPct}% spark a clear question
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4] space-y-1">
                <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Keep doing this on your next title:</span>
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {insights.avgTopLen <= 55
                    ? `Keep titles near ${insights.avgTopLen} letters so the entire hook stays visible on phones.`
                    : "Move your strongest promise into the first 50 letters so mobile viewers never see an important word cut off."}
                </p>
                {insights.winners[0] && (
                  <p className="text-[11px] text-slate-500 italic">
                    Your top example: &ldquo;{insights.winners[0].title}&rdquo; ({insights.winners[0].performanceRatio.toFixed(1)}× normal views)
                  </p>
                )}
              </div>

              {insights.underperformers[0] && (
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4] space-y-1">
                  <p className="text-[11px] font-bold text-amber-700 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>What to avoid next time:</span>
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {explainWeakTitle(insights.underperformers[0].title)}
                  </p>
                  <p className="text-[11px] text-slate-500 italic">
                    Example: &ldquo;{insights.underperformers[0].title}&rdquo; ({insights.underperformers[0].performanceRatio.toFixed(1)}× normal views)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Thumbnail Patterns */}
          <div className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Thumbnails That Work vs Don&apos;t Work for You
                </h2>
                <p className="text-xs text-slate-500">Compare your highest-clicked frames against slower ones</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-bold text-emerald-700 mb-1.5">
                  Your Best-Performing Thumbnails
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {insights.winners.slice(0, 3).map((v) => (
                    <div key={v.videoId} className="space-y-1">
                      <div className="aspect-video rounded-lg overflow-hidden border border-emerald-300 bg-slate-100 relative">
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.2 rounded bg-emerald-700 text-white text-[9px] font-bold">
                          {v.performanceRatio.toFixed(1)}×
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-amber-700 mb-1.5">
                  Thumbnails on Slower Videos
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {insights.underperformers.slice(0, 3).map((v) => (
                    <div key={v.videoId} className="space-y-1">
                      <div className="aspect-video rounded-lg overflow-hidden border border-amber-300 bg-slate-100 relative">
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.2 rounded bg-slate-900/85 text-amber-200 text-[9px] font-bold">
                          {v.performanceRatio.toFixed(1)}×
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4] space-y-2">
              <p className="text-xs font-bold text-slate-900">Simple 3-Second Thumbnail Rule</p>
              <ul className="space-y-1 text-xs text-slate-600">
                <li>1. Look at your winning row above: clear focal subject + minimal words wins the fast scroll.</li>
                <li>2. Keep faces, numbers, or icons out of the bottom-right corner where YouTube puts the timer.</li>
                <li>3. Test your next thumbnail inside the mobile feed before hitting publish.</li>
              </ul>
              <div className="pt-1 flex flex-wrap gap-2">
                <Link
                  href="/dashboard/analyze"
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <span>Audit a Thumbnail</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
                <Link
                  href="/dashboard/analyze?view=mobile"
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <span>Check on Phone Screen</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── 5. COMPETITORS RIGHT VS WRONG + LIVE BREAKOUT EXAMPLES ─── */}
      <ChannelWorkingAudit
        channelName={channel?.title || "Your Channel"}
        channelAvgViews={avgViews}
        topicLabel={peerTopic}
        topicQuery={peerTopicQuery}
        peerOutliers={peerOutliers}
        competitorChannels={competitorChannels}
        competitorInsights={peerCompetitorInsights}
        loadingPeers={loadingPeers}
        onSelectTopic={(t) => {
          setPeerTopic(t)
          setPeerTopicQuery("")
          try {
            localStorage.setItem("preyt_user_niche", t)
            if (channel) {
              localStorage.setItem("preyt_user_niche_channel", channel.id || channel.handle)
            }
          } catch {}
          loadPeerOutliers(t, "", channel?.id || "", channel?.country || "US")
        }}
        avgTopTitleLen={insights.avgTopLen}
        avgLowTitleLen={insights.avgLowLen}
      />

      {/* Easy Viewpoint Feedback */}
      <CreatorFeedbackPrompt
        placement="channel_calibration"
        contextLabel={channel ? `Channel breakdown for ${channel.handle}` : "Channel breakdown (not synced)"}
        compact
      />
    </div>
  )
}
