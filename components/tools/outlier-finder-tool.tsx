"use client"

import React, { useEffect, useState } from "react"
import { Flame, Loader2, Search } from "lucide-react"
import { ToolSignInWall, ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { useToolUsageLimit } from "@/lib/tools/usage-limit"

interface OutlierCardItem {
  video_id: string
  title: string
  channel_name: string
  video_views: number
  outlier_ratio: number
  thumbnail_url: string
}

export function OutlierFinderTool() {
  const { usedCount, maxUses, isLocked, isSignedIn, consumeUse } = useToolUsageLimit("outlier-finder", 3)
  const [niche, setNiche] = useState("tech")
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<OutlierCardItem[]>([])

  const loadOutliers = async (targetNiche: string, countUsage: boolean) => {
    const q = targetNiche.trim()
    if (!q) return
    if (countUsage && !consumeUse()) return

    setLoading(true)
    try {
      const res = await fetch(`/api/creator/outlier?niche=${encodeURIComponent(q)}&limit=6`)
      const json = await res.json()
      const rows = json?.data?.outliers || json?.outliers || []
      if (Array.isArray(rows)) setItems(rows)
    } catch {}
    finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOutliers("tech", false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Outlier Video Finder"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
        isLocked={isLocked}
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            disabled={isLocked}
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadOutliers(niche, true)}
            placeholder="Enter niche or keyword (e.g. productivity, finance, camera gear)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500 disabled:opacity-50"
          />
        </div>
        <button
          type="button"
          disabled={isLocked || loading || !niche.trim()}
          onClick={() => loadOutliers(niche, true)}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
          <span>Find Breakout Videos</span>
        </button>
      </div>

      {isLocked ? (
        <ToolSignInWall toolName="Outlier Video Finder" maxUses={maxUses} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.video_id || item.title} className="rounded-2xl border border-neutral-200 bg-neutral-50 overflow-hidden flex flex-col">
              <div className="relative aspect-video bg-black">
                <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-mono font-bold shadow">
                  {Number(item.outlier_ratio || 1).toFixed(1)}× avg
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <div className="text-xs font-bold text-neutral-950 line-clamp-2">{item.title}</div>
                <div className="text-[11px] font-mono text-neutral-500">
                  {item.channel_name} · {Number(item.video_views || 0).toLocaleString()} views
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
