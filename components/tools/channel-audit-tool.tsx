"use client"

import React, { useState } from "react"
import { CheckCircle2, Loader2, Tv, Youtube } from "lucide-react"
import { ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { openToolAuthModal, useToolUsageLimit } from "@/lib/tools/usage-limit"
import { trackFunnelEvent } from "@/lib/analytics/events"

interface ChannelSummary {
  title?: string
  name?: string
  handle?: string
  avatarUrl?: string
  subscriberCount?: number
  totalViews?: number
  videoCount?: number
  isSample?: boolean
}

const SAMPLE_CHANNEL: ChannelSummary = {
  title: "Sample Creator Channel",
  handle: "@samplecreator",
  subscriberCount: 48200,
  totalViews: 3240000,
  videoCount: 94,
  isSample: true,
}

export function ChannelAuditTool() {
  const { usedCount, maxUses, isSignedIn, canRunCheck, recordCompletedRun } = useToolUsageLimit("channel-audit")
  const [handle, setHandle] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [channel, setChannel] = useState<ChannelSummary | null>(null)

  const inspectChannel = async () => {
    const clean = handle.trim()
    if (!clean) return
    if (!canRunCheck("channel_audit")) return

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/youtube/channel?handle=${encodeURIComponent(clean)}&includeVideos=1`
      )
      const json = await res.json()
      if (!res.ok || !json?.success || !json?.channel) {
        throw new Error(json?.error || "Channel not found. Enter a valid @handle or YouTube URL.")
      }
      recordCompletedRun()
      setChannel({ ...json.channel, isSample: false })
      trackFunnelEvent("tool_use", { tool: "channel_audit" })
      trackFunnelEvent("tool_result_view", { tool: "channel_audit" })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lookup failed")
    } finally {
      setLoading(false)
    }
  }

  const runSample = () => {
    setHandle(SAMPLE_CHANNEL.handle || "@samplecreator")
    setError(null)
    setChannel(SAMPLE_CHANNEL)
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Channel Packaging Audit"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
      />

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Youtube className="w-4 h-4 text-red-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void inspectChannel()}
            placeholder="Enter any YouTube @handle..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500"
          />
        </div>
        <button
          type="button"
          disabled={loading || !handle.trim()}
          onClick={() => void inspectChannel()}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Tv className="w-4 h-4" />}
          <span>Audit Channel Packaging</span>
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

      {channel ? (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-4">
          {channel.isSample && (
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
              Sample result
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <div className="flex items-center gap-3">
              {channel.avatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={channel.avatarUrl} alt={`${channel.title} channel avatar`} className="w-12 h-12 rounded-full object-cover border" />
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

          {!channel.isSample && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50/70 border border-red-200 px-4 py-3">
              <div className="text-xs text-neutral-800">
                <strong>Want full video-by-video packaging fixes?</strong>{" "}
                <span className="text-neutral-600">Create a free account (150 credits/month).</span>
              </div>
              <button
                type="button"
                onClick={() => openToolAuthModal("save_report")}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Sign up free →
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 text-center text-xs text-neutral-500 space-y-1">
          <p className="text-sm font-semibold text-neutral-700">Your result appears here</p>
          <p>Enter any YouTube @handle above and click &ldquo;Audit Channel Packaging&rdquo; — or click &ldquo;Try with a sample&rdquo;.</p>
        </div>
      )}
    </div>
  )
}
