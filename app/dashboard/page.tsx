"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  TrendingUp,
  Tv,
  X,
  Youtube,
} from "lucide-react"
import {
  AuthSession,
  YouTubeChannel,
  getAuthHeaders,
  getConnectedYouTubeChannel,
  getStoredSession,
  refreshConnectedChannelMetadata,
  setConnectedYouTubeChannel,
} from "@/lib/api/auth"
import {
  PersistedAuditRecord,
  fetchServerAudits,
  getPersistedAudits,
} from "@/lib/api/analysis"
import { SafeAvatar } from "@/components/ui/safe-avatar"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { AngleInsightDrawer, type CompetitorInsightTarget } from "@/components/dashboard/angle-insight-drawer"
import { OutlierTeardownModal, type OutlierTeardownTarget } from "@/components/dashboard/outlier-teardown-modal"
import { RescueQueueCard } from "@/components/dashboard/rescue-queue-card"
import { CREATOR_NICHE_OPTIONS, detectChannelNiche, extractChannelTopicQuery } from "@/lib/channel-niche"
import {
  getSavedAngles,
  removeSavedAngle,
  SAVED_ANGLES_EVENT,
  syncSavedAnglesFromServer,
  updateSavedAngleStatus,
  type SavedAngleItem,
  type SavedAngleStatus,
} from "@/lib/saved-angles"

interface OutlierItem {
  id?: string
  video_id?: string
  title: string
  thumbnail?: string
  thumbnail_url?: string
  channel?: string
  channel_name?: string
  channel_title?: string
  views?: number | string
  video_views?: number | string
  multiplier?: number
  outlier_ratio?: number
  outlierScore?: number
  youtube_url?: string
}

interface CompetitorRightInsight {
  competitor_channel: string
  competitor_video_title: string
  video_id?: string
  youtube_url?: string
  views_formatted: string
  outlier_ratio: number
  headline: string
  detail: string
}

interface CompetitorMistakeInsight {
  competitor_channel?: string
  competitor_video_title?: string
  video_id?: string
  youtube_url?: string
  headline: string
  detail: string
}

interface CompetitorInsightsData {
  what_competitors_do_right: CompetitorRightInsight[]
  mistakes_to_avoid: CompetitorMistakeInsight[]
}

function formatCompact(num: number | string | undefined): string {
  if (!num) return "0"
  const n = typeof num === "string" ? parseInt(num, 10) : num
  if (isNaN(n) || n <= 0) return "0"
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

function DashboardOverviewContent() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [channel, setChannel] = useState<YouTubeChannel | null>(null)
  const [selectedNiche, setSelectedNiche] = useState<string>("Faceless Documentary")
  const [outliers, setOutliers] = useState<OutlierItem[]>([])
  const [competitorInsights, setCompetitorInsights] = useState<CompetitorInsightsData>({
    what_competitors_do_right: [],
    mistakes_to_avoid: [],
  })
  const [isLiveOutliers, setIsLiveOutliers] = useState<boolean>(false)
  const [loadingOutliers, setLoadingOutliers] = useState(true)
  const [recentAudits, setRecentAudits] = useState<PersistedAuditRecord[]>([])
  const [recentChannelVideos, setRecentChannelVideos] = useState<
    Array<{
      videoId: string
      title: string
      thumbnailUrl: string
      viewCountFormatted: string
      relativeTime: string
      youtubeUrl: string
    }>
  >([])
  const [syncingChannel, setSyncingChannel] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [dnaTab, setDnaTab] = useState<"working" | "leaks">("working")
  const [setupDismissed, setSetupDismissed] = useState(true)
  const [activeAngleTarget, setActiveAngleTarget] = useState<CompetitorInsightTarget | null>(null)
  const [activeOutlierTarget, setActiveOutlierTarget] = useState<OutlierTeardownTarget | null>(null)
  const [savedAngles, setSavedAngles] = useState<SavedAngleItem[]>([])
  const lastSyncRef = useRef<number>(0)

  const angleScopeId = session?.user?.id || channel?.id || "guest"

  useEffect(() => {
    setSavedAngles(getSavedAngles(angleScopeId))
    syncSavedAnglesFromServer(angleScopeId).then((synced) => {
      if (Array.isArray(synced)) setSavedAngles(synced)
    })
    const onSavedChange = (e: Event) => {
      const next = (e as CustomEvent<SavedAngleItem[]>).detail
      if (Array.isArray(next)) setSavedAngles(next)
      else setSavedAngles(getSavedAngles(angleScopeId))
    }
    window.addEventListener(SAVED_ANGLES_EVENT, onSavedChange)
    return () => window.removeEventListener(SAVED_ANGLES_EVENT, onSavedChange)
  }, [angleScopeId])

  const loadNicheIntelligence = (
    nicheToLoad: string,
    topicQuery = "",
    excludeChannelId = "",
    region = "US"
  ) => {
    setLoadingOutliers(true)
    const params = new URLSearchParams({
      niche: nicheToLoad,
      limit: "8",
      region: region || "US",
      passive: "1",
    })
    if (topicQuery) params.set("topicQuery", topicQuery)
    if (excludeChannelId) params.set("excludeChannelId", excludeChannelId)

    fetch(`/api/creator/outlier?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.outliers && Array.isArray(json.data.outliers)) {
          setOutliers(json.data.outliers.slice(0, 8))
        } else {
          setOutliers([])
        }
        if (json.data?.competitor_insights) {
          setCompetitorInsights({
            what_competitors_do_right: Array.isArray(json.data.competitor_insights.what_competitors_do_right)
              ? json.data.competitor_insights.what_competitors_do_right
              : [],
            mistakes_to_avoid: Array.isArray(json.data.competitor_insights.mistakes_to_avoid)
              ? json.data.competitor_insights.mistakes_to_avoid
              : [],
          })
        } else {
          setCompetitorInsights({ what_competitors_do_right: [], mistakes_to_avoid: [] })
        }
        setIsLiveOutliers(Boolean(json.data?.is_live_youtube))
      })
      .catch(() => {
        setOutliers([])
      })
      .finally(() => setLoadingOutliers(false))
  }

  const resolveChannelNicheAndLoad = async (
    targetChannel: YouTubeChannel | null,
    currentSession: AuthSession | null,
    forceRefresh = false
  ) => {
    setSyncingChannel(Boolean(targetChannel))
    let savedNiche: string | null = null
    try {
      const savedCh = localStorage.getItem("preyt_user_niche_channel")
      if (!targetChannel || !savedCh || savedCh === (targetChannel.id || targetChannel.handle)) {
        savedNiche = localStorage.getItem("preyt_user_niche")
      }
    } catch {}
    if (!savedNiche && currentSession?.user?.niche) {
      savedNiche = currentSession.user.niche
    }

    let activeChannel = targetChannel
    if (activeChannel) {
      const refreshed = await refreshConnectedChannelMetadata(activeChannel, forceRefresh)
      if (refreshed?.channel) {
        activeChannel = refreshed.channel
        setChannel(activeChannel)
      } else if (!activeChannel.uploadsPlaylistId && (activeChannel.handle || activeChannel.title)) {
        try {
          const res = await fetch("/api/youtube/connect", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json", ...getAuthHeaders() },
            body: JSON.stringify({ handle: activeChannel.handle || activeChannel.title, forceRefresh }),
          })
          const json = await res.json().catch(() => ({}))
          if (res.ok && json.channel) {
            activeChannel = json.channel
            if (activeChannel) setConnectedYouTubeChannel(activeChannel, { silent: true })
            setChannel(activeChannel)
          }
        } catch {}
      }
    }

    let videoTitles: string[] = []
    if (activeChannel?.uploadsPlaylistId) {
      try {
        const vidUrl = `/api/youtube/videos?playlistId=${encodeURIComponent(activeChannel.uploadsPlaylistId)}&maxResults=10${forceRefresh ? "&refresh=1" : ""}`
        const vidRes = await fetch(vidUrl, { cache: "no-store" })
        const vidJson = await vidRes.json().catch(() => ({}))
        if (vidRes.ok && Array.isArray(vidJson.videos)) {
          setRecentChannelVideos(vidJson.videos.slice(0, 3))
          videoTitles = vidJson.videos
            .map((v: { title?: string }) => String(v?.title || ""))
            .filter(Boolean)
        }
      } catch {}
    } else {
      setRecentChannelVideos([])
    }
    if (activeChannel) {
      lastSyncRef.current = Date.now()
      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))
    }
    setSyncingChannel(false)

    const detected = detectChannelNiche(activeChannel, videoTitles, savedNiche)
    const topicQ = extractChannelTopicQuery(activeChannel, videoTitles)
    setSelectedNiche(detected)
    loadNicheIntelligence(detected, topicQ, activeChannel?.id || "", activeChannel?.country || "US")
  }

  useEffect(() => {
    const s = getStoredSession()
    if (s) setSession(s)
    const ch = getConnectedYouTubeChannel() || s?.user?.youtube_channel || null
    setChannel(ch)

    const doneLocal =
      localStorage.getItem("preyt_onboarding_done") === "1" ||
      document.cookie.includes("preyt_onboarding_done=1")
    setSetupDismissed(doneLocal)

    resolveChannelNicheAndLoad(ch, s)

    const userId = s?.user?.id
    try {
      const cached = getPersistedAudits(userId)
      setRecentAudits(cached.slice(0, 5))
      fetchServerAudits(userId).then((fresh) => {
        if (Array.isArray(fresh)) setRecentAudits(fresh.slice(0, 5))
      })
    } catch {
      setRecentAudits([])
    }

    const handleChannelChange = (e: Event) => {
      const detail = (e as CustomEvent).detail as YouTubeChannel | null
      setChannel(detail)
      try {
        localStorage.removeItem("preyt_user_niche")
      } catch {}
      resolveChannelNicheAndLoad(detail, s, true)
    }
    const handleFocusSync = () => {
      if (document.visibilityState === "hidden") return
      if (Date.now() - lastSyncRef.current < 90_000) return
      const latestSession = getStoredSession()
      const latestCh = getConnectedYouTubeChannel() || latestSession?.user?.youtube_channel || null
      if (latestCh) {
        resolveChannelNicheAndLoad(latestCh, latestSession, true)
      }
    }
    window.addEventListener("preyt_channel_changed", handleChannelChange)
    window.addEventListener("focus", handleFocusSync)
    document.addEventListener("visibilitychange", handleFocusSync)
    return () => {
      window.removeEventListener("preyt_channel_changed", handleChannelChange)
      window.removeEventListener("focus", handleFocusSync)
      document.removeEventListener("visibilitychange", handleFocusSync)
    }
  }, [])

  const handleNicheChange = (nextNiche: string) => {
    setSelectedNiche(nextNiche)
    try {
      localStorage.setItem("preyt_user_niche", nextNiche)
      if (channel) {
        localStorage.setItem("preyt_user_niche_channel", channel.id || channel.handle)
      }
    } catch {}
    loadNicheIntelligence(nextNiche, "", channel?.id || "", channel?.country || "US")
  }

  const dismissSetupStrip = () => {
    setSetupDismissed(true)
    try {
      localStorage.setItem("preyt_onboarding_done", "1")
      document.cookie = "preyt_onboarding_done=1; path=/; max-age=31536000; SameSite=Lax"
    } catch {}
    fetch("/api/onboarding/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "skip" }),
    }).catch(() => {})
  }

  const openChannelConnect = () => {
    window.dispatchEvent(new CustomEvent("preyt_open_connect_channel"))
  }

  const nicheName = selectedNiche || "Faceless Documentary"
  const nicheChoices = CREATOR_NICHE_OPTIONS.includes(nicheName as (typeof CREATOR_NICHE_OPTIONS)[number])
    ? [...CREATOR_NICHE_OPTIONS]
    : [nicheName, ...CREATOR_NICHE_OPTIONS]
  const rightInsights = competitorInsights.what_competitors_do_right
  const avoidInsights = competitorInsights.mistakes_to_avoid

  const avgViewsPerVideo =
    channel?.videoCount && channel?.totalViews && Number(channel.videoCount) > 0
      ? Math.round(Number(channel.totalViews) / Number(channel.videoCount))
      : 0

  const avgAuditScore =
    recentAudits.length > 0
      ? Math.round(recentAudits.reduce((sum, a) => sum + (a.score || 0), 0) / recentAudits.length)
      : null

  const kpiCards = [
    {
      label: "Avg Audit Score",
      value: avgAuditScore !== null ? `${avgAuditScore}/100` : "Ready",
      sub: avgAuditScore !== null ? `${recentAudits.length} audits scored` : "Run 1st audit",
      bg: "bg-[#EBF3FE] border-[#DCE8FC]",
      accent: "text-[#2563EB]",
    },
    {
      label: "Channel Subs",
      value: channel ? formatCompact(channel.subscriberCount) : "Sync",
      sub: channel ? channel.handle : "Connect channel",
      bg: "bg-[#EAFAF2] border-[#D3F3E2]",
      accent: "text-[#059669]",
      onClick: !channel ? openChannelConnect : undefined,
    },
    {
      label: "Avg Video Views",
      value: avgViewsPerVideo > 0 ? formatCompact(avgViewsPerVideo) : "Baseline",
      sub: channel ? `${formatCompact(channel.videoCount)} uploads` : "Calibrates CTR",
      bg: "bg-[#FEF5E7] border-[#FDE8C8]",
      accent: "text-[#D97706]",
    },
    {
      label: "Recent Audits",
      value: String(recentAudits.length),
      sub: recentAudits.length > 0 ? `Latest: ${recentAudits[0]?.score ?? 0}` : "No drafts yet",
      bg: "bg-[#FCEFF2] border-[#F8DCE3]",
      accent: "text-[#E11D48]",
    },
    {
      label: "Niche Outliers",
      value: String(outliers.length || 0),
      sub: `${nicheName} velocity`,
      bg: "bg-[#F1EEFF] border-[#E3DCFE]",
      accent: "text-[#6D28D9]",
    },
    {
      label: "Mobile Cutoff",
      value: "50ch",
      sub: "Safe-zone guard",
      bg: "bg-[#E7F8FA] border-[#CEF0F5]",
      accent: "text-[#0891B2]",
    },
  ]

  return (
    <div className="flex flex-col gap-6 pb-14">
      {/* ─── 1. STUDIO WELCOME BANNER (Exact Homepage #EBF3FE Cobalt Card) ─── */}
      <section className="rounded-2xl border border-[#DCE8FC] bg-linear-to-r from-[#EBF3FE] via-[#F2F7FF] to-[#EBF3FE] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <SafeAvatar
            src={channel?.avatarUrl || session?.user?.avatar_url}
            alt={channel?.title || session?.user?.full_name || "Creator"}
            width={48}
            height={48}
            className="w-12 h-12 rounded-2xl object-cover border border-white shadow-xs shrink-0"
            fallbackClassName="w-12 h-12 rounded-2xl bg-[#2563EB] text-white font-bold flex items-center justify-center text-base shadow-xs shrink-0"
            fallbackText={channel?.title || session?.user?.full_name || "YT"}
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center flex-wrap gap-2">
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 leading-snug">
                Welcome back, {channel?.title || session?.user?.full_name || "Creator"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-blue-200/80 text-[11px] font-semibold text-blue-700 shrink-0">
                {channel ? `${formatCompact(channel.subscriberCount)} subs` : `${nicheName} Workspace`}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {channel
                ? `Tracking packaging clicks, opening hooks, and ${nicheName.toLowerCase()} breakouts before you publish.`
                : "Test your next title and thumbnail for mobile cutoffs, safe zones, and contrast—or sync your channel in 2 seconds."}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full sm:w-auto">
          {!channel && (
            <button
              type="button"
              onClick={openChannelConnect}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Youtube className="w-3.5 h-3.5 text-red-600 fill-red-600" />
              <span>Connect Channel</span>
            </button>
          )}
          <Link
            href="/dashboard/analyze"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold shadow-xs transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Audit Next Video</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </div>
      </section>

      {/* ─── ONE-TIME NON-BLOCKING SETUP STRIP (Never traps user in repeating popup) ─── */}
      {!setupDismissed && !channel && (
        <section className="rounded-2xl border border-[#EAEFF4] bg-white px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="text-xs">
              <p className="font-bold text-slate-900">Quick 2-step calibration (optional)</p>
              <p className="text-slate-500">
                1. Sync your YouTube @handle for Channel DNA · 2. Run your first pre-upload thumbnail + title check.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={openChannelConnect}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              Sync @handle
            </button>
            <button
              type="button"
              onClick={dismissSetupStrip}
              aria-label="Dismiss setup checklist"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ─── 2. 6 SOFT-PASTEL QUICK-KPI CARDS ─── */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5" aria-label="Channel intelligence KPIs">
        {kpiCards.map((kpi) => {
          const inner = (
            <div
              className={`h-full rounded-2xl border p-4 flex flex-col justify-between gap-2 transition-transform ${
                kpi.onClick ? "hover:-translate-y-0.5 cursor-pointer" : ""
              } ${kpi.bg}`}
            >
              <span className="text-[11px] font-semibold text-slate-600">{kpi.label}</span>
              <div>
                <p className={`text-xl font-bold tracking-tight tabular-nums ${kpi.accent}`}>
                  {kpi.value}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{kpi.sub}</p>
              </div>
            </div>
          )
          return kpi.onClick ? (
            <button key={kpi.label} type="button" onClick={kpi.onClick} className="text-left">
              {inner}
            </button>
          ) : (
            <div key={kpi.label}>{inner}</div>
          )
        })}
      </section>

      {/* ─── 3. MIDDLE ROW: RECENT AUDITS ACTIVITY + CHANNEL CALIBRATION ─── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 Cols: Recent Packaging Audits */}
        <div className="lg:col-span-7 rounded-2xl border border-[#EAEFF4] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Recent Packaging Audits</span>
              </h2>
              <p className="text-xs text-slate-500">
                Pre-upload title, thumbnail safe-zone &amp; contrast scores from your studio.
              </p>
            </div>
            <Link
              href={recentAudits.length > 0 ? "/dashboard/history" : "/dashboard/analyze"}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>{recentAudits.length > 0 ? "All History" : "New Audit"}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>

          {recentAudits.length > 0 ? (
            <div className="divide-y divide-slate-100 rounded-xl border border-[#EAEFF4] overflow-hidden">
              {recentAudits.slice(0, 4).map((item, idx) => {
                const isPass = item.score >= 75
                return (
                  <div
                    key={item.id || idx}
                    className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-xs ${
                          isPass
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {item.score}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                          {item.title || `Packaging Audit #${item.id.slice(0, 8)}`}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>
                            {new Date(item.timestamp).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span>·</span>
                          <span className={isPass ? "text-emerald-600 font-semibold" : "text-amber-600 font-semibold"}>
                            {isPass ? "Ready to Publish" : "Needs Fix"}
                          </span>
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/dashboard/analysis/${item.id}`}
                      className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 shrink-0"
                    >
                      <span>Inspect</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                No pre-upload drafts tested yet
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Drop in your next thumbnail + draft title to inspect mobile cutoff boundaries, dark-mode contrast, and 14:20 timestamp overlap in seconds.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <Link
                  href="/dashboard/analyze"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Start Packaging Audit</span>
                </Link>
                <Link
                  href="/dashboard/analyze?tab=compare"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  <span>A/B Split Test</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Connected Channel Snapshot */}
        <div className="lg:col-span-5 rounded-2xl border border-[#EAEFF4] bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Tv className="w-4 h-4 text-blue-600" />
                <span>Channel Calibration</span>
              </h2>
              <p className="text-xs text-slate-500">
                {channel
                  ? lastSyncedAt
                    ? `Synced at ${lastSyncedAt}`
                    : "Synced channel telemetry"
                  : "Sync your channel for tailored baselines"}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {channel && (
                <button
                  type="button"
                  onClick={() => resolveChannelNicheAndLoad(channel, session, true)}
                  disabled={syncingChannel}
                  title="Refresh latest channel stats and newly uploaded videos"
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${syncingChannel ? "animate-spin" : ""}`} />
                  <span>{syncingChannel ? "Syncing" : "Refresh"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={openChannelConnect}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer"
              >
                {channel ? "Switch" : "Connect"}
              </button>
            </div>
          </div>

          {channel ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4]">
                <SafeAvatar
                  src={channel.avatarUrl}
                  alt={channel.title}
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-full object-cover border border-white shrink-0"
                  fallbackClassName="w-11 h-11 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0"
                  fallbackText={channel.title}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate">{channel.title}</p>
                  <p className="text-xs text-slate-500 font-mono truncate">{channel.handle}</p>
                </div>
                <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">Subs</p>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCompact(channel.subscriberCount)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">Videos</p>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCompact(channel.videoCount)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">Total Views</p>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCompact(channel.totalViews)}
                  </p>
                </div>
              </div>

              {recentChannelVideos.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Latest Uploads
                  </p>
                  <div className="space-y-1.5">
                    {recentChannelVideos.map((v) => (
                      <a
                        key={v.videoId}
                        href={v.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
                      >
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          referrerPolicy="no-referrer"
                          className="w-14 h-8 rounded-md object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-900 truncate">{v.title}</p>
                          <p className="text-[10px] text-slate-500">
                            {v.viewCountFormatted} views · {v.relativeTime}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <Link
                href="/dashboard/channel"
                className="w-full py-2 rounded-xl border border-slate-200 hover:border-blue-300 bg-white hover:bg-blue-50/50 text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Open Full Channel DNA &amp; Peers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4]">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-900">
                  Calibrate your channel in 2 seconds
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter any <code className="bg-white px-1 rounded border border-slate-200">@handle</code> or use official Read-Only Google access so PreYT adapts scores to your real baseline views.
                </p>
              </div>
              <button
                type="button"
                onClick={openChannelConnect}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Youtube className="w-4 h-4 fill-red-500 text-red-500" />
                <span>Connect YouTube Channel</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ─── 4. CHANNEL DNA DIAGNOSTIC + BREAKTHROUGH OUTLIERS (Exact Homepage Split) ─── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Real Competitor Citations: What Winning Competitors Do Right vs Mistakes */}
        <div className="lg:col-span-5 rounded-2xl border border-[#EAEFF4] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                What Competitors in {nicheName} Do Right
              </h2>
              <p className="text-xs text-slate-500">
                {isLiveOutliers ? "Live YouTube scan" : "Curated niche benchmark"} · citing real channels &amp; videos
              </p>
            </div>
            <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setDnaTab("working")}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                  dnaTab === "working"
                    ? "bg-white text-emerald-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                What Works ({rightInsights.length})
              </button>
              <button
                type="button"
                onClick={() => setDnaTab("leaks")}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                  dnaTab === "leaks"
                    ? "bg-white text-amber-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Mistakes to Avoid ({avoidInsights.length})
              </button>
            </div>
          </div>

          {loadingOutliers ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-xl bg-slate-100 animate-pulse border border-slate-200"
                />
              ))}
            </div>
          ) : dnaTab === "working" ? (
            <div className="space-y-2.5">
              {rightInsights.length > 0 ? (
                rightInsights.map((item, idx) => {
                  const watchUrl =
                    item.youtube_url ||
                    (item.video_id ? `https://www.youtube.com/watch?v=${item.video_id}` : undefined)
                  return (
                    <div
                      key={`${item.competitor_channel}-${idx}`}
                      className="p-3.5 rounded-xl border border-emerald-200/70 bg-emerald-50/40 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item.headline}</span>
                        </span>
                        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                          {Number(item.outlier_ratio).toFixed(1)}× · {item.views_formatted}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-200/50 text-[11px]">
                        <span className="font-semibold text-slate-800 truncate max-w-[230px]">
                          @{item.competitor_channel} — &ldquo;{item.competitor_video_title}&rdquo;
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {watchUrl && (
                            <a
                              href={watchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                            >
                              <span>Watch</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setActiveAngleTarget({
                                mode: "working",
                                headline: item.headline,
                                detail: item.detail,
                                competitor_channel: item.competitor_channel,
                                competitor_video_title: item.competitor_video_title,
                                video_id: item.video_id,
                                youtube_url: item.youtube_url,
                                outlier_ratio: item.outlier_ratio,
                                views_formatted: item.views_formatted,
                              })
                            }
                            className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline cursor-pointer"
                          >
                            <span>Test Angle</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
                  Select or refresh a niche to load competitor breakdowns.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {avoidInsights.length > 0 ? (
                avoidInsights.map((item, idx) => {
                  const watchUrl =
                    item.youtube_url ||
                    (item.video_id ? `https://www.youtube.com/watch?v=${item.video_id}` : undefined)
                  return (
                    <div
                      key={`${item.headline}-${idx}`}
                      className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/40 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{item.headline}</span>
                        </span>
                        {item.competitor_channel && (
                          <span className="text-[10px] font-semibold text-amber-900 bg-white px-2 py-0.5 rounded border border-amber-200 shrink-0">
                            vs {item.competitor_channel}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-200/60 text-[11px]">
                        {item.competitor_video_title ? (
                          <span className="text-slate-600 truncate max-w-[230px]">
                            Example: &ldquo;{item.competitor_video_title}&rdquo;
                          </span>
                        ) : (
                          <span />
                        )}
                        <div className="flex items-center gap-2 shrink-0">
                          {watchUrl && (
                            <a
                              href={watchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
                            >
                              <span>Compare</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setActiveAngleTarget({
                                mode: "avoid",
                                headline: item.headline,
                                detail: item.detail,
                                competitor_channel: item.competitor_channel || "competitor",
                                competitor_video_title: item.competitor_video_title || item.headline,
                                video_id: item.video_id,
                                youtube_url: item.youtube_url,
                              })
                            }
                            className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline cursor-pointer"
                          >
                            <span>See Fix</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
                  No outlier packaging gaps detected for this niche yet.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Breakthrough Outliers Grid (1of10 / Viewstats visual style) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#EAEFF4] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Breakthrough Outliers in {nicheName}</span>
              </h2>
              <p className="text-xs text-slate-500">
                {outliers.length > 0
                  ? `Showing ${outliers.length} distinct creators outperforming channel medians — 1 video per channel.`
                  : "Videos outperforming channel medians — inspect & test any angle directly."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter outliers by niche"
                value={nicheName}
                onChange={(e) => handleNicheChange(e.target.value)}
                className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
              >
                {nicheChoices.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <Link
                href={`/dashboard/discover?niche=${encodeURIComponent(nicheName)}`}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>All Outliers</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          {loadingOutliers ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-48 rounded-xl bg-slate-100 animate-pulse border border-[#EAEFF4]"
                />
              ))}
            </div>
          ) : outliers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {outliers.map((video, idx) => {
                const multiplier = video.outlier_ratio ?? video.multiplier ?? video.outlierScore ?? 0
                const thumb = video.thumbnail_url || video.thumbnail
                const chName = video.channel_name || video.channel || video.channel_title || "YouTube Creator"
                const vidViews = video.video_views ?? video.views
                const watchUrl =
                  video.youtube_url ||
                  (video.video_id ? `https://www.youtube.com/watch?v=${video.video_id}` : undefined)
                return (
                  <div
                    key={video.video_id || video.id || idx}
                    className="rounded-xl border border-[#EAEFF4] bg-white overflow-hidden hover:border-blue-200 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={video.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-linear-to-br from-slate-800 to-slate-950 flex items-center justify-center text-xs font-mono text-slate-400 px-3 text-center">
                            {video.title}
                          </div>
                        )}
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-xs text-white font-mono font-bold text-[10px]">
                          {multiplier > 0 ? `${Number(multiplier).toFixed(1)}× Channel Avg` : "Live Outlier"}
                        </span>
                      </div>
                      <div className="p-3 space-y-1">
                        <h3 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                          {video.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 truncate">
                          {chName}
                        </p>
                      </div>
                    </div>

                    <div className="px-3 pb-3 pt-1 flex items-center justify-between text-[11px] border-t border-slate-100 mt-1">
                      <span className="font-mono text-slate-500">
                        {vidViews ? `${formatCompact(vidViews)} views` : "Live traction"}
                      </span>
                      <div className="flex items-center gap-2.5">
                        {watchUrl && (
                          <a
                            href={watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-500 hover:text-slate-900 inline-flex items-center gap-0.5"
                            title="Watch on YouTube"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setActiveOutlierTarget({
                              ...video,
                              video_views: Number(vidViews || 0) || undefined,
                            })
                          }
                          className="text-blue-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>Test Angle</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Explore outlier breakdowns and niche topic velocity inside Discovery.
              </p>
              <Link
                href="/dashboard/discover"
                className="inline-flex text-xs font-bold text-blue-600 hover:underline"
              >
                Open Outliers &amp; Radar →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ─── 4a. BACK-CATALOG RESCUE QUEUE ─── */}
      <RescueQueueCard channel={channel} />

      {/* ─── 4b. SAVED ANGLES SWIPE FILE ─── */}
      {savedAngles.length > 0 && (
        <section className="rounded-2xl border border-[#EAEFF4] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-blue-600" />
                <span>Saved Angles Swipe File ({savedAngles.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Synced across sessions — track each angle from Idea to Published Winner.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedAngles.slice(0, 6).map((ang) => (
              <div
                key={ang.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <select
                      aria-label="Angle status"
                      value={ang.status || "idea"}
                      onChange={(e) =>
                        setSavedAngles(
                          updateSavedAngleStatus(
                            ang.id,
                            e.target.value as SavedAngleStatus,
                            angleScopeId
                          )
                        )
                      }
                      className="font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border border-slate-200 bg-white text-slate-700 cursor-pointer"
                    >
                      <option value="idea">Idea</option>
                      <option value="scripted">Scripted</option>
                      <option value="audited">Audited</option>
                      <option value="published">Published</option>
                      <option value="winner">Winner</option>
                    </select>
                    {ang.outlierRatio ? (
                      <span className="font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                        {ang.outlierRatio.toFixed(1)}× ref
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-snug">{ang.title}</p>
                  {ang.thumbText && (
                    <span className="inline-block px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono font-bold text-[9px]">
                      {ang.thumbText}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setSavedAngles(removeSavedAngle(ang.id, angleScopeId))}
                    className="text-slate-400 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                    title="Remove saved angle"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                  <Link
                    href={`/dashboard/analyze?title=${encodeURIComponent(ang.title)}`}
                    className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Audit Angle</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── 5. SUBTLE IN-WORKSPACE VIEWPOINT FEEDBACK ─── */}
      <CreatorFeedbackPrompt
        placement="overview_pulse"
        contextLabel={channel?.handle || `${nicheName} workspace`}
        compact
      />

      {/* Interactive Competitor Insight Drawer & Outlier Teardown Studio */}
      <AngleInsightDrawer
        target={activeAngleTarget}
        niche={nicheName}
        onClose={() => setActiveAngleTarget(null)}
      />
      <OutlierTeardownModal
        outlier={activeOutlierTarget}
        niche={nicheName}
        peerOutliers={outliers.map((o) => ({
          ...o,
          video_views: Number(o.video_views ?? o.views ?? 0) || undefined,
        }))}
        onClose={() => setActiveOutlierTarget(null)}
      />
    </div>
  )
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-400">Loading Studio...</div>}>
      <DashboardOverviewContent />
    </Suspense>
  )
}
