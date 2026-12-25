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
  Shuffle,
  Home,
  Flame,
  PlaySquare,
  User,
  PlusCircle,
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
  region?: string
}

interface CompetitorVideo {
  id: string
  title: string
  channel: string
  channelInitial: string
  channelColor?: string
  views: string
  timeAgo: string
  duration: string
  thumbnail: string
  verified?: boolean
  isShort?: boolean
  isSkeleton?: boolean
}

const DEFAULT_PILLS = [
  "All",
  "Recently uploaded",
  "Watched",
  "New to you",
]

export function FeedSimulator({
  thumbnailUrl,
  title,
  channelName = "Your Channel",
  clashRisk = false,
  initialViewMode = "desktop",
  niche = "General",
  region = "US",
}: FeedSimulatorProps) {
  const [viewMode, setViewMode] = useState<"desktop" | "mobile" | "sidebar">(initialViewMode)
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark")
  const [showDangerZone, setShowDangerZone] = useState<boolean>(true)
  const [highlightMyVideo, setHighlightMyVideo] = useState<boolean>(true)
  const [userPositionIdx, setUserPositionIdx] = useState<number>(1)
  const [competitorVideos, setCompetitorVideos] = useState<CompetitorVideo[]>([])
  const [shortsShelf, setShortsShelf] = useState<CompetitorVideo[]>([])
  const [feedPills, setFeedPills] = useState<string[]>(DEFAULT_PILLS)
  const [queryUsed, setQueryUsed] = useState<string>("")
  const [loadingFeed, setLoadingFeed] = useState<boolean>(true)

  React.useEffect(() => {
    setViewMode(initialViewMode)
  }, [initialViewMode])

  React.useEffect(() => {
    let active = true
    setLoadingFeed(true)

    const timer = setTimeout(() => {
      const params = new URLSearchParams({
        title: title || "",
        niche: niche || "General",
        region: region || "US",
        limit: "14",
      })

      fetch(`/api/creator/feed-sim?${params.toString()}`, {
        cache: "no-store",
        credentials: "include",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: any) => {
          if (!active) return
          if (json?._credits) {
            import("@/lib/api/credits-client").then(({ notifyCreditsUpdated }) => {
              notifyCreditsUpdated(json._credits)
            }).catch(() => {})
          }
          const list = Array.isArray(json?.data?.videos) ? json.data.videos : []
          const shorts = Array.isArray(json?.data?.shorts) ? json.data.shorts : []
          const pills = Array.isArray(json?.data?.pills) ? json.data.pills : DEFAULT_PILLS
          const q = String(json?.data?.query_used || "")

          setCompetitorVideos(list)
          setShortsShelf(shorts)
          if (pills.length > 0) setFeedPills(pills)
          setQueryUsed(q)
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingFeed(false)
        })
    }, 350)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [title, niche, region])

  const isDark = themeMode === "dark"
  const mobileCutoff = 52
  const isTitleTruncated = title.length > mobileCutoff

  const userVideo: CompetitorVideo = {
    id: "user_video",
    title: title || "Your Candidate Video Title",
    channel: channelName || "Your Channel",
    channelInitial: (channelName || "Y").slice(0, 2).toUpperCase(),
    channelColor: "#DC2626",
    views: "Draft Preview",
    timeAgo: "Just now",
    duration: "12:30",
    thumbnail: thumbnailUrl,
    verified: false,
  }

  const slot = (idx: number): CompetitorVideo =>
    competitorVideos[idx] || {
      id: `skeleton_comp_${idx}`,
      title: "Loading diverse YouTube feed video...",
      channel: "YouTube Creator",
      channelInitial: "YT",
      channelColor: "#334155",
      views: "—",
      timeAgo: "Recent",
      duration: "12:00",
      thumbnail: "",
      verified: false,
      isSkeleton: true,
    }

  const insertUserAt = (items: CompetitorVideo[], pos: number): CompetitorVideo[] => {
    const safePos = Math.max(0, Math.min(items.length, pos))
    const copy = [...items]
    copy.splice(safePos, 0, userVideo)
    return copy
  }

  // Show loading skeletons only while loading; once live feed loads, render real YouTube videos cleanly
  const desktopCompetitors = loadingFeed
    ? Array.from({ length: 8 }, (_, i) => slot(i))
    : competitorVideos.slice(0, 14)
  const desktopAll = insertUserAt(desktopCompetitors, userPositionIdx)
  const desktopTopRows = desktopAll.slice(0, 6)
  const desktopBottomRows = desktopAll.slice(6, 15)

  const mobileCompetitors = loadingFeed
    ? Array.from({ length: 5 }, (_, i) => slot(i))
    : competitorVideos.slice(0, 8)
  const mobileAll = insertUserAt(mobileCompetitors, Math.min(userPositionIdx, 3))
  const mobileTop = mobileAll.slice(0, 3)
  const mobileRest = mobileAll.slice(3, 9)

  const sidebarCompetitors = loadingFeed
    ? Array.from({ length: 6 }, (_, i) => slot(i))
    : competitorVideos.slice(0, 9)
  const sidebarFeed = insertUserAt(sidebarCompetitors, Math.min(userPositionIdx, 2))

  const cyclePosition = () => {
    setUserPositionIdx((prev) => (prev === 1 ? 4 : prev === 4 ? 7 : prev === 7 ? 0 : 1))
  }

  const uniqueCreatorsCount = new Set([
    ...competitorVideos.map((v) => v.channel),
    ...shortsShelf.map((s) => s.channel),
  ]).size

  const renderDesktopCard = (v: CompetitorVideo, i: number) => {
    const isUser = v.id === "user_video"
    return (
      <div
        key={`${v.id}-${i}`}
        className={`group flex flex-col space-y-2.5 relative rounded-2xl p-2 transition-all ${
          isUser && highlightMyVideo
            ? "ring-2 ring-red-600 bg-red-600/5 shadow-lg"
            : "hover:bg-neutral-800/10"
        }`}
      >
        {isUser && (
          <div className="absolute -top-2.5 left-4 z-30">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-xs">
              Your Video (Slot #{userPositionIdx + 1})
            </span>
          </div>
        )}

        <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900 border border-white/10 shadow-sm">
          {v.isSkeleton ? (
            <div className="w-full h-full animate-pulse bg-neutral-800/70" />
          ) : (
            <img
              src={v.thumbnail}
              alt={v.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
            />
          )}

          <div className="absolute bottom-1.5 right-1.5 bg-black/85 backdrop-blur-xs text-white text-[11px] font-bold px-1.5 py-0.5 rounded pointer-events-none">
            {v.duration}
          </div>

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

        <div className="flex items-start gap-2.5">
          <div
            className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ backgroundColor: v.channelColor || "#334155" }}
          >
            {v.channelInitial}
          </div>
          <div className="flex-1 min-w-0">
            <h4
              className={`text-sm font-bold leading-snug line-clamp-2 ${
                isUser
                  ? isDark
                    ? "text-red-400 font-extrabold"
                    : "text-red-600 font-extrabold"
                  : isDark
                  ? "text-white"
                  : "text-neutral-900"
              }`}
            >
              {v.title}
            </h4>
            <div className={`text-xs mt-1 truncate flex items-center gap-1 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
              <span className="truncate">{v.channel}</span>
              {v.verified && <CheckCircle2 className="w-3 h-3 text-slate-400 shrink-0" />}
            </div>
            <div className="text-[11px] text-neutral-500">
              <span>{v.views}</span> • <span>{v.timeAgo}</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Card className="p-4 sm:p-6 md:p-8 border bg-card text-card-foreground space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-foreground">
              Live YouTube Feed Simulator
            </h3>
            <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-red-600 text-white">
              Real Feed Scale
            </span>
            {!loadingFeed && uniqueCreatorsCount > 0 && (
              <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-muted text-muted-foreground border">
                {uniqueCreatorsCount} distinct creators{queryUsed ? ` · "${queryUsed}"` : ""}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Scroll through a full multi-row YouTube Home &amp; Shorts feed across different creators to test whether your thumbnail and title actually earn the click.
          </p>
        </div>

        {/* Viewport, Theme & Overlay Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border bg-muted/40 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("desktop")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "desktop" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop Feed</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("mobile")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "mobile" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile App</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("sidebar")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "sidebar" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Up Next Sidebar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={cyclePosition}
            className="px-3 py-1.5 rounded-xl border bg-muted/40 text-muted-foreground hover:text-foreground text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Move your video to a different spot in the feed"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Slot #{userPositionIdx + 1}</span>
          </button>

          <button
            type="button"
            onClick={() => setThemeMode(isDark ? "light" : "dark")}
            className="p-2 rounded-xl border bg-muted/40 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-800" />}
          </button>

          <button
            type="button"
            onClick={() => setShowDangerZone(!showDangerZone)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showDangerZone
                ? "bg-red-500/15 border-red-500/40 text-red-600"
                : "bg-muted/40 text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>UI Danger Zones</span>
          </button>

          <button
            type="button"
            onClick={() => setHighlightMyVideo(!highlightMyVideo)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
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
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-5 rounded-md bg-red-600 flex items-center justify-center text-white">
              <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-white ml-0.5" />
            </div>
            <span className="font-bold tracking-tight text-sm font-sans">YouTube</span>
          </div>

          <div className="hidden sm:flex items-center flex-1 max-w-md mx-auto">
            <div className={`flex items-center w-full px-3 py-1.5 rounded-full border text-xs ${
              isDark ? "bg-[#121212] border-neutral-700 text-neutral-300" : "bg-neutral-50 border-neutral-300 text-neutral-600"
            }`}>
              <span className="truncate flex-1">{queryUsed || "Search YouTube"}</span>
              <Search className="w-3.5 h-3.5 text-neutral-400 ml-2" />
            </div>
            <div className={`ml-2 p-1.5 rounded-full border ${isDark ? "border-neutral-700 bg-neutral-800" : "border-neutral-200 bg-neutral-100"}`}>
              <Mic className="w-3.5 h-3.5 text-neutral-400" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-neutral-400" />
            <div className="w-7 h-7 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center">
              {userVideo.channelInitial}
            </div>
          </div>
        </div>

        {/* Dynamic Topic Category Pills Header */}
        {viewMode === "desktop" && (
          <div className={`px-6 py-2.5 border-b flex items-center gap-2 overflow-x-auto text-xs font-semibold no-scrollbar ${
            isDark ? "border-white/5 bg-[#0F0F0F]" : "border-neutral-200 bg-white"
          }`}>
            {feedPills.map((pill, i) => (
              <span
                key={i}
                className={`px-3 py-1 rounded-lg shrink-0 transition-colors ${
                  i === 0
                    ? isDark ? "bg-white text-black" : "bg-black text-white"
                    : isDark ? "bg-neutral-800 text-neutral-300" : "bg-neutral-100 text-neutral-800"
                }`}
              >
                {pill}
              </span>
            ))}
          </div>
        )}

        {/* FEED ARENA CONTAINER */}
        <div className="flex">
          {/* Desktop Left Mini Sidebar */}
          {viewMode === "desktop" && (
            <div
              className={`hidden md:flex flex-col items-center gap-5 py-4 px-2.5 border-r shrink-0 w-16 text-[10px] font-medium ${
                isDark ? "border-white/5 bg-[#0F0F0F] text-neutral-300" : "border-neutral-200 bg-white text-neutral-700"
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <Home className="w-4 h-4" />
                <span>Home</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Flame className="w-4 h-4 text-red-500" />
                <span>Shorts</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <PlaySquare className="w-4 h-4" />
                <span>Subs</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <User className="w-4 h-4" />
                <span>You</span>
              </div>
            </div>
          )}

          <div className="flex-1 p-4 sm:p-6">
            {/* MODE 1: LARGE DESKTOP FEED (15 Videos + 6-Card Shorts Shelf) */}
            {viewMode === "desktop" && (
              <div className="max-h-[820px] overflow-y-auto pr-1 space-y-8">
                {/* Top 2 Rows (6 Videos) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {desktopTopRows.map((v, i) => renderDesktopCard(v, i))}
                </div>

                {/* Shorts / Reels Shelf */}
                {shortsShelf.length > 0 && (
                  <div className={`py-4 border-y ${isDark ? "border-white/10" : "border-neutral-200"}`}>
                    <div className="flex items-center gap-2 mb-3">
                      <Flame className="w-4 h-4 text-red-600" />
                      <span className="text-sm font-bold">Shorts &amp; Reels in This Feed</span>
                      <span className="text-[11px] text-neutral-500">({shortsShelf.length} different creators)</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {shortsShelf.map((s, idx) => (
                        <div key={`${s.id}-${idx}`} className="space-y-1.5">
                          <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-neutral-900 border border-white/10">
                            <img src={s.thumbnail} alt={s.title} className="w-full h-full object-cover" />
                            <div className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                              {s.duration}
                            </div>
                          </div>
                          <div className="text-xs font-bold leading-snug line-clamp-2">{s.title}</div>
                          <div className="text-[10px] text-neutral-500 truncate">{s.channel} · {s.views}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom 3 Rows (9 More Diverse Videos) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {desktopBottomRows.map((v, i) => renderDesktopCard(v, i + 6))}
                </div>
              </div>
            )}

            {/* MODE 2: MOBILE APP FEED (9 Videos + Horizontal Shorts Strip + Mobile Bottom Bar) */}
            {viewMode === "mobile" && (
              <div className="flex justify-center">
                <div className={`w-full max-w-[390px] rounded-3xl border-4 shadow-2xl overflow-hidden flex flex-col ${
                  isDark ? "border-neutral-800 bg-[#0F0F0F]" : "border-neutral-300 bg-white"
                }`}>
                  <div className="px-6 py-2 flex items-center justify-between text-[11px] font-bold opacity-75 shrink-0">
                    <span>9:41</span>
                    <div className="flex items-center gap-1.5">
                      <span>5G</span>
                      <div className="w-5 h-2.5 border border-current rounded-xs p-0.5">
                        <div className="h-full bg-current rounded-xs" style={{ width: "80%" }} />
                      </div>
                    </div>
                  </div>

                  <div className="max-h-[680px] overflow-y-auto space-y-6 pb-6">
                    {mobileTop.map((v, i) => {
                      const isUser = v.id === "user_video"
                      return (
                        <div
                          key={`${v.id}-${i}`}
                          className={`space-y-2.5 transition-all ${
                            isUser && highlightMyVideo ? "bg-red-600/5 ring-1 ring-red-600/30 p-2 rounded-2xl" : ""
                          }`}
                        >
                          <div className="relative aspect-video overflow-hidden bg-neutral-900">
                            {v.isSkeleton ? (
                              <div className="w-full h-full animate-pulse bg-neutral-800/70" />
                            ) : (
                              <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                            )}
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

                          <div className="flex items-start gap-3 px-3">
                            <div
                              className="w-9 h-9 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                              style={{ backgroundColor: v.channelColor || "#334155" }}
                            >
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

                    {/* Mobile Horizontal Shorts Strip */}
                    {shortsShelf.length > 0 && (
                      <div className={`px-3 py-3 border-y ${isDark ? "border-white/10" : "border-neutral-200"}`}>
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <Flame className="w-4 h-4 text-red-600" />
                          <span className="text-xs font-bold">Shorts</span>
                        </div>
                        <div className="flex gap-2.5 overflow-x-auto pb-1">
                          {shortsShelf.map((s, idx) => (
                            <div key={`${s.id}-${idx}`} className="w-28 shrink-0 space-y-1">
                              <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-neutral-900">
                                <img src={s.thumbnail} alt={s.title} className="w-full h-full object-cover" />
                              </div>
                              <div className="text-[11px] font-bold leading-tight line-clamp-2">{s.title}</div>
                              <div className="text-[10px] text-neutral-500 truncate">{s.channel}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Remaining 6 Mobile Videos */}
                    {mobileRest.map((v, i) => (
                      <div key={`${v.id}-rest-${i}`} className="space-y-2.5">
                        <div className="relative aspect-video overflow-hidden bg-neutral-900">
                          {v.isSkeleton ? (
                            <div className="w-full h-full animate-pulse bg-neutral-800/70" />
                          ) : (
                            <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                          )}
                          <div className="absolute bottom-2 right-2 bg-black/85 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
                            {v.duration}
                          </div>
                        </div>
                        <div className="flex items-start gap-3 px-3">
                          <div
                            className="w-9 h-9 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                            style={{ backgroundColor: v.channelColor || "#334155" }}
                          >
                            {v.channelInitial}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`text-sm font-bold leading-snug line-clamp-2 ${isDark ? "text-white" : "text-neutral-900"}`}>
                              {v.title}
                            </h4>
                            <div className={`text-[11px] mt-0.5 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
                              <span>{v.channel}</span> • <span>{v.views}</span> • <span>{v.timeAgo}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Mobile Bottom Navigation Bar */}
                  <div className={`px-4 py-2 border-t flex items-center justify-between text-[10px] shrink-0 ${
                    isDark ? "border-white/10 bg-[#0F0F0F] text-neutral-300" : "border-neutral-200 bg-white text-neutral-700"
                  }`}>
                    <div className="flex flex-col items-center gap-0.5 font-bold">
                      <Home className="w-4 h-4" />
                      <span>Home</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <Flame className="w-4 h-4" />
                      <span>Shorts</span>
                    </div>
                    <PlusCircle className="w-6 h-6 opacity-80" />
                    <div className="flex flex-col items-center gap-0.5">
                      <PlaySquare className="w-4 h-4" />
                      <span>Subs</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <User className="w-4 h-4" />
                      <span>You</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODE 3: UP NEXT SIDEBAR FEED (10 Videos) */}
            {viewMode === "sidebar" && (
              <div className="max-w-xl mx-auto max-h-[720px] overflow-y-auto space-y-3 pr-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                  Desktop Recommended Up Next Feed (10 Videos · 168px Thumbnails)
                </span>
                {sidebarFeed.map((v, i) => {
                  const isUser = v.id === "user_video"
                  return (
                    <div
                      key={`${v.id}-${i}`}
                      className={`flex items-start gap-3 p-2 rounded-xl transition-all ${
                        isUser && highlightMyVideo ? "ring-2 ring-red-600 bg-red-600/5 shadow-xs" : "hover:bg-neutral-800/10"
                      }`}
                    >
                      <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0 bg-neutral-900">
                        {v.isSkeleton ? (
                          <div className="w-full h-full animate-pulse bg-neutral-800/70" />
                        ) : (
                          <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                        )}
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
