"use client"

import React, { useState } from "react"
import { Loader2, Search, TrendingUp } from "lucide-react"
import { ToolSignInWall, ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { useToolUsageLimit } from "@/lib/tools/usage-limit"

interface RelatedQueryItem {
  query: string
  estimated_monthly_searches?: number
}

export function TopicVolumeTool() {
  const { usedCount, maxUses, isLocked, isSignedIn, consumeUse } = useToolUsageLimit("topic-volume", 3)
  const [keyword, setKeyword] = useState("AI agents")
  const [region, setRegion] = useState("US")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<{
    keyword: string
    estimated_monthly_searches: number
    demand_label: string
    competition_label: string
    related_queries: RelatedQueryItem[]
  } | null>({
    keyword: "AI agents",
    estimated_monthly_searches: 148000,
    demand_label: "High Demand",
    competition_label: "Medium Competition",
    related_queries: [
      { query: "how to build ai agents from scratch", estimated_monthly_searches: 42000 },
      { query: "best ai agent frameworks 2026", estimated_monthly_searches: 29500 },
      { query: "local ai agents tutorial", estimated_monthly_searches: 24100 },
      { query: "ai agents vs automations", estimated_monthly_searches: 18400 },
    ],
  })

  const runSearch = async (override?: string) => {
    const q = (override ?? keyword).trim()
    if (!q) return
    if (!consumeUse()) return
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
      setData(json.data)
    } catch (err: any) {
      setError(err?.message || "Search failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Topic Search Volume Explorer"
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
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
            placeholder="Enter a YouTube keyword or topic..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500 disabled:opacity-50"
          />
        </div>
        <select
          disabled={isLocked}
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="px-3.5 py-3 rounded-xl border border-neutral-300 bg-white text-sm disabled:opacity-50"
        >
          <option value="US">US</option>
          <option value="IN">IN</option>
          <option value="GB">UK</option>
          <option value="CA">CA</option>
        </select>
        <button
          type="button"
          disabled={isLocked || loading || !keyword.trim()}
          onClick={() => runSearch()}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
          <span>Check Search Volume</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      {isLocked ? (
        <ToolSignInWall toolName="Topic Search Volume Explorer" maxUses={maxUses} />
      ) : (
        data && (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-5">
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
              <div className="text-xs font-bold text-neutral-900">Exact Phrases Viewers Are Searching</div>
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
          </div>
        )
      )}
    </div>
  )
}
