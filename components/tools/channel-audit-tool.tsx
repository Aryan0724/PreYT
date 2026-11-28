"use client"

import React, { useState } from "react"
import { CheckCircle2, Loader2, Tv, Youtube } from "lucide-react"
import { ToolSignInWall, ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { useToolUsageLimit } from "@/lib/tools/usage-limit"

interface ChannelSummary {
  title?: string
  name?: string
  handle?: string
  avatarUrl?: string
  subscriberCount?: number
  totalViews?: number
  videoCount?: number
  recentVideos?: Array<{
    id: string
    title: string
    viewCount?: number
    views?: number
    thumbnail?: string
  }>
}

export function ChannelAuditTool() {
  const { usedCount, maxUses, isLocked, isSignedIn, consumeUse } = useToolUsageLimit("channel-audit", 3)
  const [handle, setHandle] = useState("@MKBHD")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [channel, setChannel] = useState<ChannelSummary | null>(null)

  const inspectChannel = async () => {
    const clean = handle.trim()
    if (!clean) return
    if (!consumeUse()) return

    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: clean }),
      })
      const json = await res.json()
      if (!res.ok || !json?.success || !json?.channel) {
        throw new Error(json?.error || "Channel not found. Enter a valid @handle or YouTube URL.")
      }
      setChannel({
        ...json.channel,
        recentVideos: json.recentVideos || json.videos || [],
      })
    } catch (err: any) {
      setError(err?.message || "Lookup failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Channel Packaging Audit"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
        isLocked={isLocked}
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Youtube className="w-4 h-4 text-red-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            disabled={isLocked}
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && inspectChannel()}
            placeholder="Enter any YouTube @handle (e.g. @AliAbdaal, @MKBHD)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500 disabled:opacity-50"
          />
        </div>
        <button
          type="button"
          disabled={isLocked || loading || !handle.trim()}
          onClick={inspectChannel}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Tv className="w-4 h-4" />}
          <span>Audit Channel Packaging</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      {isLocked ? (
        <ToolSignInWall toolName="Channel Packaging Audit" maxUses={maxUses} />
      ) : channel ? (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <div className="flex items-center gap-3">
              {channel.avatarUrl && (
                <img src={channel.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover border" />
              )}
              <div>
                <h3 className="text-base font-bold text-neutral-950">{channel.title || channel.name}</h3>
                <p className="text-xs font-mono text-neutral-500">{channel.handle}</p>
              </div>
            </div>
            <div className="flex gap-4 text-xs font-mono">
              <div>
                <span className="text-neutral-400 block">SUBSCRIBERS</span>
                <strong className="text-neutral-950 text-sm">
                  {Number(channel.subscriberCount || 0).toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="text-neutral-400 block">VIDEOS</span>
                <strong className="text-neutral-950 text-sm">
                  {Number(channel.videoCount || 0).toLocaleString()}
                </strong>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-neutral-700">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Average views per upload:{" "}
                <strong>
                  {Math.round(
                    Number(channel.totalViews || 0) / Math.max(1, Number(channel.videoCount || 1))
                  ).toLocaleString()}
                </strong>
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl border border-dashed border-neutral-300 text-center text-xs text-neutral-500">
          Enter any YouTube @handle above and click &ldquo;Audit Channel Packaging&rdquo; to inspect its live performance.
        </div>
      )}
    </div>
  )
}
