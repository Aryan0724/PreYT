"use client"

import React, { useState } from "react"
import { Loader2, Search, TrendingUp } from "lucide-react"
import { ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { openToolAuthModal, useToolUsageLimit } from "@/lib/tools/usage-limit"
import { trackFunnelEvent } from "@/lib/analytics/events"

interface RelatedQueryItem {
  query: string
  estimated_monthly_searches?: number
}

interface TopicVolumeData {
  keyword: string
  estimated_monthly_searches: number
  demand_label: string
  competition_label: string
  related_queries: RelatedQueryItem[]
  isSample?: boolean
}

const SAMPLE_TOPIC_DATA: TopicVolumeData = {
  keyword: "youtube title tips",
  estimated_monthly_searches: 14800,
  demand_label: "Sample Demand",
  competition_label: "Moderate",
  related_queries: [
    { query: "youtube title length limit", estimated_monthly_searches: 4200 },
    { query: "how to write youtube titles", estimated_monthly_searches: 3100 },
  ],
  isSample: true,
}

export function TopicVolumeTool() {
  const { usedCount, maxUses, isSignedIn, canRunCheck, recordCompletedRun } = useToolUsageLimit("topic-volume")
  const [keyword, setKeyword] = useState("")
  const [region, setRegion] = useState("US")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<TopicVolumeData | null>(null)

  const runSearch = async (override?: string) => {
    const q = (override ?? keyword).trim()
    if (!q) return
    if (!canRunCheck("topic_volume")) return
    if (override !== undefined) setKeyword(override)

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/creator/topic?q=${encodeURIComponent(q)}&region=${encodeURIComponent(region)}`
      )
      const json = await res.json()
      if (!res.ok || !json?.data) {
        throw new Error(json?.error || "Could not look up searches for that keyword.")
      }
      recordCompletedRun()
      setData({ ...json.data, isSample: false })
      trackFunnelEvent("tool_use", { tool: "topic_volume" })
      trackFunnelEvent("tool_result_view", { tool: "topic_volume" })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Search failed")
    } finally {
      setLoading(false)
    }
  }

  const runSample = () => {
    setKeyword(SAMPLE_TOPIC_DATA.keyword)
    setError(null)
    setData(SAMPLE_TOPIC_DATA)
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Topic Search Volume Explorer"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void runSearch()}
            placeholder="Enter a YouTube keyword or topic..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500"
          />
        </div>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="px-3.5 py-3 rounded-xl border border-neutral-300 bg-white text-sm"
        >
          <option value="US">US</option>
          <option value="IN">IN</option>
          <option value="GB">UK</option>
          <option value="CA">CA</option>
        </select>
        <button
          type="button"
          disabled={loading || !keyword.trim()}
          onClick={() => void runSearch()}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
          <span>Check Search Volume</span>
        </button>
        <button
          type="button"
          onClick={runSample}
          className="px-4 py-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold shrink-0 cursor-pointer"
        >
          Try with a sample
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      {data ? (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-5">
          {data.isSample && (
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
              Sample result
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-neutral-200">
              <div className="text-[11px] font-mono text-neutral-500 uppercase">Est. Monthly Searches</div>
              <div className="text-2xl font-black text-neutral-950 mt-1">
                {Number(data.estimated_monthly_searches || 0).toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-neutral-200">
              <div className="text-[11px] font-mono text-neutral-500 uppercase">Viewer Demand</div>
              <div className="text-lg font-bold text-emerald-700 mt-1">{data.demand_label || "Active"}</div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-neutral-200">
              <div className="text-[11px] font-mono text-neutral-500 uppercase">Competition Level</div>
              <div className="text-lg font-bold text-neutral-900 mt-1">{data.competition_label || "Moderate"}</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-neutral-900">Related Search Queries</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(data.related_queries || []).slice(0, 6).map((item, idx) => (
                <div
                  key={idx}
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-neutral-200 flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-neutral-800">{item.query}</span>
                  {item.estimated_monthly_searches && (
                    <span className="font-mono text-neutral-500">
                      {item.estimated_monthly_searches.toLocaleString()}/mo
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!data.isSample && (
            <div className="pt-2 border-t border-neutral-200">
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
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 text-center text-xs text-neutral-500 space-y-1">
          <p className="text-sm font-semibold text-neutral-700">Your result appears here</p>
          <p>Enter a keyword above and click &ldquo;Check Search Volume&rdquo; — or click &ldquo;Try with a sample&rdquo;.</p>
        </div>
      )}
    </div>
  )
}
