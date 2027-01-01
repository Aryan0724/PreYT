"use client"

import React, { useState } from "react"
import { Flame, Loader2, Search } from "lucide-react"
import { ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { openToolAuthModal, useToolUsageLimit } from "@/lib/tools/usage-limit"
import { SAMPLE_THUMBNAIL_DATA_URI } from "@/lib/tools/sample-thumb"
import { trackFunnelEvent } from "@/lib/analytics/events"

interface OutlierCardItem {
  video_id: string
  title: string
  channel_name: string
  video_views: number
  outlier_ratio: number
  thumbnail_url: string
}

const SAMPLE_OUTLIERS: OutlierCardItem[] = [
  {
    video_id: "sample-1",
    title: "I Tested 5 Budget Microphones Blind (Surprise Winner)",
    channel_name: "Sample Tech Channel",
    video_views: 184000,
    outlier_ratio: 6.4,
    thumbnail_url: SAMPLE_THUMBNAIL_DATA_URI,
  },
  {
    video_id: "sample-2",
    title: "Stop Exporting Thumbnails Before Checking This",
    channel_name: "Sample Design Lab",
    video_views: 92000,
    outlier_ratio: 4.8,
    thumbnail_url: SAMPLE_THUMBNAIL_DATA_URI,
  },
]

export function OutlierFinderTool() {
  const { usedCount, maxUses, isSignedIn, canRunCheck, recordCompletedRun } = useToolUsageLimit("outlier-finder")
  const [niche, setNiche] = useState("")
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<OutlierCardItem[]>([])
  const [isSample, setIsSample] = useState(false)

  const loadOutliers = async (targetNiche: string) => {
    const q = targetNiche.trim()
    if (!q) return
    if (!canRunCheck("outlier_finder")) return

    setLoading(true)
    try {
      const res = await fetch(`/api/creator/outlier?niche=${encodeURIComponent(q)}&limit=6`)
      const json = await res.json()
      const rows = json?.data?.outliers || json?.outliers || []
      if (Array.isArray(rows)) {
        recordCompletedRun()
        setIsSample(false)
        setItems(rows)
        trackFunnelEvent("tool_use", { tool: "outlier_finder" })
        trackFunnelEvent("tool_result_view", { tool: "outlier_finder" })
      }
    } catch {}
    finally {
      setLoading(false)
    }
  }

  const runSample = () => {
    setNiche("tech")
    setIsSample(true)
    setItems(SAMPLE_OUTLIERS)
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Outlier Video Finder"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void loadOutliers(niche)}
            placeholder="Enter niche or keyword (e.g. productivity, finance, camera gear)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500"
          />
        </div>
        <button
          type="button"
          disabled={loading || !niche.trim()}
          onClick={() => void loadOutliers(niche)}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
          <span>Find Breakout Videos</span>
        </button>
        <button
          type="button"
          onClick={runSample}
          className="px-4 py-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold shrink-0 cursor-pointer"
        >
          Try with a sample
        </button>
      </div>

      {items.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 text-center text-xs text-neutral-500 space-y-1">
          <p className="text-sm font-semibold text-neutral-700">Your result appears here</p>
          <p>Enter a niche above and click &ldquo;Find Breakout Videos&rdquo; — or click &ldquo;Try with a sample&rdquo;.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {isSample && (
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
              Sample result
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <div key={item.video_id || item.title} className="rounded-2xl border border-neutral-200 bg-neutral-50 overflow-hidden flex flex-col">
                <div className="relative aspect-video bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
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
          {!isSample && (
            <div>
              <button
                type="button"
                onClick={() => openToolAuthModal("save_report")}
                className="text-xs font-semibold text-neutral-900 underline underline-offset-2 hover:text-red-600 cursor-pointer"
              >
                Save this report (free account)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
