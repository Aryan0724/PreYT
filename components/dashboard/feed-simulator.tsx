"use client"

import React, { useState } from "react"
import {
  Smartphone,
  Monitor,
  LayoutList,
  Moon,
  Sun,
  AlertTriangle,
  CheckCircle2,
  Search,
  Mic,
  Bell,
  Sparkles,
  Eye,
  Check
} from "lucide-react"
import { Card } from "@/components/ui/card"

export interface FeedSimulatorProps {
  thumbnailUrl: string
  title: string
  channelName?: string
  clashRisk?: boolean
  warnings?: string[]
  initialViewMode?: "desktop" | "mobile" | "sidebar"
  niche?: string
}

interface CompetitorVideo {
  id: string
  title: string
  channel: string
  channelInitial: string
  views: string
  timeAgo: string
  duration: string
  thumbnail: string
  verified?: boolean
}

function formatCompactCount(num: number): string {
  if (!num || num <= 0) return "Trending"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M views`
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K views`
  return `${num.toLocaleString()} views`
}

function formatRelativePublished(iso: string): string {
  if (!iso) return "Recent"
  const diffDays = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86400000))
  if (diffDays <= 0) return "Today"
  if (diffDays === 1) return "1 day ago"
  if (diffDays < 30) return `${diffDays} days ago`
  const months = Math.max(1, Math.round(diffDays / 30))
  return months === 1 ? "1 month ago" : `${months} months ago`
}

const FEED_PILLS = ["All", "Podcasts", "Artificial Intelligence", "Gaming", "Computers", "Recently Uploaded", "Watched"]

export function FeedSimulator({
  thumbnailUrl,
  title,
  channelName = "Your Channel",
  clashRisk = false,
  warnings = [],
  initialViewMode = "desktop",
  niche = "tech"
}: FeedSimulatorProps) {
  const [viewMode, setViewMode] = useState<"desktop" | "mobile" | "sidebar">(initialViewMode)
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark")
  const [showDangerZone, setShowDangerZone] = useState<boolean>(true)
  const [highlightMyVideo, setHighlightMyVideo] = useState<boolean>(true)
  const [competitorVideos, setCompetitorVideos] = useState<CompetitorVideo[]>([])

  React.useEffect(() => {
    setViewMode(initialViewMode)
  }, [initialViewMode])

  React.useEffect(() => {
    let active = true
    fetch(`/api/creator/outlier?niche=${encodeURIComponent(niche || "tech")}&limit=5`, {
      cache: "no-store"
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: { outliers?: Array<Record<string, any>> }; outliers?: Array<Record<string, any>> } | null) => {
        const list = Array.isArray(json?.data?.outliers)
          ? json.data.outliers
          : Array.isArray(json?.outliers)
            ? json.outliers
            : []
        if (!active || list.length === 0) return
        const mapped: CompetitorVideo[] = list.slice(0, 5).map((item, idx) => {
          const ch = String(item.channel_name || item.channel || "YouTube Creator")
          const initials = ch
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "YT"
          const videoId = String(item.video_id || item.id || `comp_${idx}`)
          return {
            id: videoId,
            title: String(item.title || "Competing Niche Video"),
            channel: ch,
            channelInitial: initials,
            views: formatCompactCount(Number(item.video_views ?? item.views ?? 0)),
            timeAgo: formatRelativePublished(String(item.published_at || "")),
            duration: idx % 2 === 0 ? "14:20" : "11:08",
            thumbnail:
              String(item.thumbnail_url || item.thumbnail || "") ||
              `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            verified: true,
          }
        })
        setCompetitorVideos(mapped)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [niche])

  const isDark = themeMode === "dark"
  const mobileCutoff = 52
  const isTitleTruncated = title.length > mobileCutoff

  const userVideo: CompetitorVideo = {
    id: "user_video",
    title: title || "Your Candidate Video Title",
    channel: channelName || "Your Channel",
    channelInitial: (channelName || "Y").slice(0, 2).toUpperCase(),
    views: "Testing",
    timeAgo: "Pre-Publish",
    duration: "12:30",
    thumbnail: thumbnailUrl,
    verified: false
  }

  const slot = (idx: number): CompetitorVideo =>
    competitorVideos[idx] || {
      id: `loading_comp_${idx}`,
      title: "Loading live competing YouTube video...",
      channel: "YouTube Feed",
      channelInitial: "YT",
      views: "Live feed",
      timeAgo: "Recent",
      duration: "12:00",
      thumbnail: thumbnailUrl,
      verified: false,
    }

  // Inject user video at position 2 (center spot in 3-column feed)
  const desktopFeed = [
    slot(0),
    userVideo,
    slot(1),
    slot(2),
    slot(3),
    slot(4)
  ]

  const mobileFeed = [
    slot(0),
    userVideo,
    slot(1)
  ]

  const sidebarFeed = [
    userVideo,
    slot(0),
    slot(1),
    slot(2)
  ]

  return (
    <Card className="p-4 sm:p-6 md:p-8 border bg-card text-card-foreground space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-foreground">
              Live YouTube Feed Simulator
            </h3>
            <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-red-600 text-white">
              Thumb-Stop Test
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Evaluate peripheral vision glanceability, safe zones, and mobile truncation against real competing videos in your niche.
          </p>
        </div>

        {/* Viewport, Theme & Overlay Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Viewport Modes */}
          <div className="flex items-center rounded-xl border bg-muted/40 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("desktop")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === "desktop" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("mobile")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === "mobile" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile App</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("sidebar")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === "sidebar" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Up Next Sidebar</span>
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setThemeMode(isDark ? "light" : "dark")}
            className="p-2 rounded-xl border bg-muted/40 text-muted-foreground hover:text-foreground transition-colors"
            title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-800" />}
          </button>

          {/* Danger Zone Overlay Toggle */}
          <button
            type="button"
            onClick={() => setShowDangerZone(!showDangerZone)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
              showDangerZone
                ? "bg-red-500/15 border-red-500/40 text-red-600"
                : "bg-muted/40 text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>UI Danger Zones</span>
          </button>

          {/* Highlight Toggle */}
          <button
            type="button"
            onClick={() => setHighlightMyVideo(!highlightMyVideo)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
              highlightMyVideo
                ? "bg-primary/15 border-primary/40 text-primary"
                : "bg-muted/40 text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Highlight Mine</span>
          </button>
        </div>
      </div>

      {/* Simulator Frame (Authentic YouTube Interface) */}
      <div
        className={`rounded-2xl border transition-colors overflow-hidden ${
          isDark ? "bg-[#0F0F0F] border-neutral-800 text-white" : "bg-[#F9F9F9] border-neutral-200 text-neutral-900"
        }`}
      >
        {/* Mock YouTube Top Header Bar */}
        <div className={`px-4 sm:px-6 py-3 border-b flex items-center justify-between gap-4 ${
          isDark ? "border-white/10 bg-[#0F0F0F]" : "border-neutral-200 bg-white"
        }`}>
          {/* YouTube Logo Brand */}
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-5 rounded-md bg-red-600 flex items-center justify-center text-white">
              <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-white ml-0.5" />
            </div>
            <span className="font-bold tracking-tight text-sm font-sans">YouTube</span>
          </div>

          {/* Search bar (desktop only) */}
          <div className="hidden sm:flex items-center flex-1 max-w-md mx-auto">
            <div className={`flex items-center w-full px-3 py-1.5 rounded-full border text-xs ${
              isDark ? "bg-[#121212] border-neutral-700 text-neutral-300" : "bg-neutral-50 border-neutral-300 text-neutral-600"
            }`}>
              <span className="truncate flex-1">Search YouTube</span>
              <Search className="w-3.5 h-3.5 text-neutral-400 ml-2" />
            </div>
            <div className={`ml-2 p-1.5 rounded-full border ${isDark ? "border-neutral-700 bg-neutral-800" : "border-neutral-200 bg-neutral-100"}`}>
              <Mic className="w-3.5 h-3.5 text-neutral-400" />
            </div>
          </div>

          {/* Right profile / notification icons */}
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-neutral-400" />
            <div className="w-7 h-7 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center">
              {userVideo.channelInitial}
            </div>
          </div>
        </div>

        {/* Category Pills Header (Desktop only) */}
        {viewMode === "desktop" && (
          <div className={`px-6 py-2.5 border-b flex items-center gap-2 overflow-x-auto text-xs font-semibold no-scrollbar ${
            isDark ? "border-white/5 bg-[#0F0F0F]" : "border-neutral-200 bg-white"
          }`}>
            {FEED_PILLS.map((pill, i) => (
              <span
                key={i}
                className={`px-3 py-1 rounded-lg shrink-0 cursor-pointer transition-colors ${
                  i === 0
                    ? isDark ? "bg-white text-black" : "bg-black text-white"
                    : isDark ? "bg-neutral-800 text-neutral-300 hover:bg-neutral-700" : "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                }`}
              >
                {pill}
              </span>
            ))}
          </div>
        )}

        {/* FEED ARENA CONTAINER */}
        <div className="p-4 sm:p-6 md:p-8">
          {/* MODE 1: DESKTOP 3-COLUMN GRID */}
          {viewMode === "desktop" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {desktopFeed.map((v, i) => {
                const isUser = v.id === "user_video"
                return (
                  <div
                    key={i}
                    className={`group flex flex-col space-y-3 relative rounded-2xl p-2 transition-all ${
                      isUser && highlightMyVideo
                        ? "ring-2 ring-red-600 bg-red-600/5 shadow-lg"
                        : "hover:bg-neutral-800/20"
                    }`}
                  >
                    {isUser && (
                      <div className="absolute -top-3 left-4 z-30">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-xs">
                          ⭐ Your Video (Center Feed)
                        </span>
                      </div>
                    )}

                    {/* Thumbnail Frame */}
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-sm">
                      <img
                        src={v.thumbnail}
                        alt={v.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />

                      {/* YouTube Duration badge */}
                      <div className="absolute bottom-1.5 right-1.5 bg-black/85 backdrop-blur-xs text-white text-[11px] font-bold px-1.5 py-0.5 rounded pointer-events-none">
                        {v.duration}
                      </div>

                      {/* Danger Zones Overlay on user video */}
                      {isUser && showDangerZone && (
                        <>
                          <div className="absolute bottom-0 right-0 w-[24%] h-[26%] bg-red-500/35 border-2 border-dashed border-red-500 rounded-tl-lg flex items-center justify-center z-10 pointer-events-none">
                            <span className="text-[9px] font-black text-white bg-red-600 px-1 py-0.2 rounded uppercase">
                              Duration
                            </span>
                          </div>
                          <div className="absolute top-0 right-0 w-[18%] h-[22%] bg-amber-500/30 border border-dashed border-amber-500 rounded-bl-lg flex items-center justify-center z-10 pointer-events-none">
                            <span className="text-[8px] font-black text-white bg-amber-600 px-1 py-0.2 rounded uppercase">
                              Save
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-neutral-700 to-neutral-900 border border-white/20 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {v.channelInitial}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          className={`text-sm font-bold leading-snug line-clamp-2 ${
                            isUser ? "text-red-500 font-extrabold" : isDark ? "text-white" : "text-neutral-900"
                          }`}
                        >
                          {v.title}
                        </h4>
                        <div className={`text-xs mt-1 truncate flex items-center gap-1 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
                          <span>{v.channel}</span>
                          {v.verified && <CheckCircle2 className="w-3 h-3 text-slate-400 shrink-0" />}
                        </div>
                        <div className={`text-[11px] ${isDark ? "text-neutral-500" : "text-neutral-500"}`}>
                          <span>{v.views}</span> • <span>{v.timeAgo}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* MODE 2: MOBILE APP FEED (Smartphone Simulator) */}
          {viewMode === "mobile" && (
            <div className="flex justify-center">
              <div className={`w-full max-w-[390px] rounded-3xl border-4 shadow-2xl overflow-hidden ${
                isDark ? "border-neutral-800 bg-[#0F0F0F]" : "border-neutral-300 bg-white"
              }`}>
                {/* Mobile Status Bar */}
                <div className="px-6 py-2 flex items-center justify-between text-[11px] font-bold opacity-75">
                  <span>9:41</span>
                  <div className="flex items-center gap-1.5">
                    <span>5G</span>
                    <div className="w-5 h-2.5 border border-current rounded-xs p-0.5">
                      <div className="h-full bg-current rounded-xs" style={{ width: "80%" }} />
                    </div>
                  </div>
                </div>

                {/* Mobile Feed Scroll Stream */}
                <div className="space-y-6 pb-6">
                  {mobileFeed.map((v, i) => {
                    const isUser = v.id === "user_video"
                    return (
                      <div
                        key={i}
                        className={`space-y-2.5 transition-all ${
                          isUser && highlightMyVideo ? "bg-red-600/5 ring-1 ring-red-600/30 p-2 rounded-2xl" : ""
                        }`}
                      >
                        {/* 16:9 Thumbnail Full Bleed */}
                        <div className="relative aspect-video overflow-hidden bg-black">
                          <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                          <div className="absolute bottom-2 right-2 bg-black/85 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
                            {v.duration}
                          </div>

                          {isUser && showDangerZone && (
                            <div className="absolute bottom-0 right-0 w-[26%] h-[28%] bg-red-500/40 border-2 border-dashed border-red-500 flex items-center justify-center z-10">
                              <span className="text-[9px] font-black text-white bg-red-600 px-1 py-0.5 rounded uppercase">
                                Overlay
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Title & Metadata Strip */}
                        <div className="flex items-start gap-3 px-3">
                          <div className="w-9 h-9 rounded-full bg-neutral-800 text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {v.channelInitial}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4
                              className={`text-sm font-bold leading-snug line-clamp-2 ${
                                isUser
                                  ? isDark
                                    ? "text-white font-extrabold"
                                    : "text-red-600 font-extrabold"
                                  : isDark
                                  ? "text-white"
                                  : "text-neutral-900"
                              }`}
                            >
                              {isUser && isTitleTruncated ? (
                                <>
                                  <span>{v.title.slice(0, mobileCutoff)}</span>
                                  <span className="text-red-400 font-black">... [CUTOFF]</span>
                                </>
                              ) : (
                                v.title
                              )}
                            </h4>
                            <div className={`text-[11px] mt-0.5 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
                              <span>{v.channel}</span> • <span>{v.views}</span> • <span>{v.timeAgo}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: UP NEXT SIDEBAR FEED */}
          {viewMode === "sidebar" && (
            <div className="max-w-xl mx-auto space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                Desktop Recommended Up Next Feed (168px Thumbnails)
              </span>
              {sidebarFeed.map((v, i) => {
                const isUser = v.id === "user_video"
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-3 p-2 rounded-xl transition-all ${
                      isUser && highlightMyVideo ? "ring-2 ring-red-600 bg-red-600/5 shadow-xs" : "hover:bg-neutral-800/10"
                    }`}
                  >
                    <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0 bg-black">
                      <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                      <div className="absolute bottom-1 right-1 bg-black/85 text-white text-[10px] font-bold px-1 py-0.2 rounded">
                        {v.duration}
                      </div>
                      {isUser && showDangerZone && (
                        <div className="absolute bottom-0 right-0 w-[30%] h-[32%] bg-red-500/40 border border-dashed border-red-500 rounded-tl flex items-center justify-center">
                          <span className="text-[7px] font-bold text-white bg-red-600 px-0.5 rounded">0:00</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4
                        className={`text-xs font-bold leading-snug line-clamp-2 ${
                          isUser
                            ? isDark
                              ? "text-white font-extrabold"
                              : "text-red-600 font-extrabold"
                            : isDark
                            ? "text-white"
                            : "text-neutral-900"
                        }`}
                      >
                        {v.title}
                      </h4>
                      <p className={`text-[11px] mt-1 truncate ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>{v.channel}</p>
                      <p className="text-[10px] text-neutral-500">{v.views} • {v.timeAgo}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Diagnostics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
          clashRisk ? "bg-red-500/10 border-red-500/20 text-red-600" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
        }`}>
          {clashRisk ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div className="text-xs">
            <span className="font-bold">
              {clashRisk ? "Bottom-Right Timestamp Collision" : "UI Safe Zone 100% Clear"}
            </span>
            <p className="mt-0.5 text-foreground/80">
              {clashRisk
                ? "Focal text or graphics in the bottom-right corner will be obscured by YouTube's duration badge."
                : "No critical faces or headline typography intersect with native YouTube overlays."}
            </p>
          </div>
        </div>

        <div className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
          isTitleTruncated ? "bg-amber-500/10 border-amber-500/20 text-amber-600" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
        }`}>
          {isTitleTruncated ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div className="text-xs">
            <span className="font-bold">
              {isTitleTruncated ? `Mobile Title Truncation (${title.length} characters)` : "Title Fits Mobile Viewport"}
            </span>
            <p className="mt-0.5 text-foreground/80">
              {isTitleTruncated
                ? `Characters after index ${mobileCutoff} truncate into '...' on phone feeds. Front-load the curiosity hook.`
                : "Full title hook remains completely visible before truncation on mobile home feeds."}
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}
