"use client"

import React, { useState } from "react"
import {
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Eye,
} from "lucide-react"
import { ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { openToolAuthModal, useToolUsageLimit } from "@/lib/tools/usage-limit"
import { SAMPLE_THUMBNAIL_DATA_URI } from "@/lib/tools/sample-thumb"
import { trackFunnelEvent } from "@/lib/analytics/events"

const SAMPLE_TITLE = "How to Fix Your YouTube Title Before Hitting Upload"
const SAMPLE_CHANNEL = "Sample Channel"

export function PublicFeedPreviewer() {
  const { usedCount, maxUses, isSignedIn, canRunCheck, recordCompletedRun } =
    useToolUsageLimit("feed-previewer")
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("")
  const [draftTitle, setDraftTitle] = useState<string>("")
  const [title, setTitle] = useState<string>("")
  const [channelName, setChannelName] = useState<string>("Your Channel")
  const [deviceMode, setDeviceMode] = useState<"mobile" | "desktop">("mobile")
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark")
  const [showDangerZone, setShowDangerZone] = useState<boolean>(true)
  const [hasResult, setHasResult] = useState<boolean>(false)
  const [isSample, setIsSample] = useState<boolean>(false)

  const isDark = themeMode === "dark"
  const charLimit = 50
  const isTruncated = title.length > charLimit
  const visibleTitle = isTruncated ? title.slice(0, charLimit) + "…" : title

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!canRunCheck("feed_preview")) return
    const url = URL.createObjectURL(file)
    setThumbnailUrl(url)
    setTitle(draftTitle.trim() || "Untitled video")
    setIsSample(false)
    setHasResult(true)
    recordCompletedRun()
    trackFunnelEvent("tool_use", { tool: "feed_preview" })
    trackFunnelEvent("tool_result_view", { tool: "feed_preview" })
  }

  const handleRunFeedCheck = () => {
    const clean = draftTitle.trim()
    if (!clean && !thumbnailUrl) return
    if (!canRunCheck("feed_preview")) return
    setTitle(clean || "Untitled video")
    setIsSample(false)
    setHasResult(true)
    recordCompletedRun()
    trackFunnelEvent("tool_use", { tool: "feed_preview" })
    trackFunnelEvent("tool_result_view", { tool: "feed_preview" })
  }

  const runSample = () => {
    setDraftTitle(SAMPLE_TITLE)
    setTitle(SAMPLE_TITLE)
    setChannelName(SAMPLE_CHANNEL)
    setThumbnailUrl(SAMPLE_THUMBNAIL_DATA_URI)
    setIsSample(true)
    setHasResult(true)
  }

  return (
    <div className="space-y-8">
      <ToolTrialBanner
        toolName="Mobile Feed Simulator"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
      />

      <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-700">
              <label htmlFor="feed-title-input">Draft Video Title</label>
              <span
                className={`font-mono text-[11px] ${
                  draftTitle.length > charLimit ? "text-amber-600 font-bold" : "text-neutral-500"
                }`}
              >
                {draftTitle.length}/{charLimit} characters{" "}
                {draftTitle.length > charLimit && "(Cut off in this mobile preview)"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                id="feed-title-input"
                type="text"
                maxLength={120}
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRunFeedCheck()}
                placeholder="Paste your YouTube title here..."
                className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
              />
              <button
                type="button"
                disabled={!draftTitle.trim() && !thumbnailUrl}
                onClick={handleRunFeedCheck}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
              >
                Preview in Feed
              </button>
              <button
                type="button"
                onClick={runSample}
                className="px-4 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-700 text-xs font-semibold shrink-0 cursor-pointer"
              >
                Try with a sample
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="channel-input" className="text-xs font-semibold text-neutral-700 block">
              Channel Name
            </label>
            <input
              id="channel-input"
              type="text"
              maxLength={40}
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="Your Channel Name"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-neutral-200">
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold shadow-xs transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Thumbnail</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              type="button"
              onClick={() => setShowDangerZone(!showDangerZone)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showDangerZone
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Timestamp Safe Zone</span>
            </button>
          </div>

          <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-neutral-200">
            <button
              type="button"
              onClick={() => setDeviceMode("mobile")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                deviceMode === "mobile"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("desktop")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                deviceMode === "desktop"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <div className="w-px h-4 bg-neutral-200 mx-1" />
            <button
              type="button"
              onClick={() => setThemeMode(isDark ? "light" : "dark")}
              className="p-1.5 rounded-lg text-neutral-700 hover:bg-neutral-100 cursor-pointer"
              aria-label="Toggle dark or light feed"
            >
              {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {!hasResult ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-neutral-700">Your result appears here</p>
          <p className="text-xs text-neutral-500">
            Enter a title or upload a thumbnail above — or click &ldquo;Try with a sample&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {isSample && (
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
              Sample result
            </div>
          )}

          <div
            className={`rounded-3xl border p-6 sm:p-10 transition-colors ${
              isDark ? "bg-[#0F0F0F] border-neutral-800 text-white" : "bg-white border-neutral-200 text-neutral-900"
            }`}
          >
            <div className={deviceMode === "mobile" ? "max-w-[360px] mx-auto space-y-3" : "max-w-[460px] mx-auto space-y-3"}>
              <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900">
                {thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbnailUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                    No thumbnail uploaded
                  </div>
                )}
                {showDangerZone && (
                  <div className="absolute bottom-1 right-1 w-[24%] h-[26%] border-2 border-dashed border-red-400 bg-red-500/20 rounded-md pointer-events-none" />
                )}
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[11px] font-bold">
                  14:20
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-red-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {channelName.slice(0, 2).toUpperCase() || "YC"}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-semibold leading-snug">
                    {deviceMode === "mobile" ? visibleTitle : title}
                  </div>
                  <div className={`text-xs ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
                    {channelName}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-700/30 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                {isTruncated ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>This mobile preview truncates the title at {charLimit} characters.</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Title fits within this preview&apos;s {charLimit}-character mobile cutoff.</span>
                  </>
                )}
              </div>

              {!isSample && (
                <button
                  type="button"
                  onClick={() => openToolAuthModal("save_report")}
                  className="underline underline-offset-2 font-semibold cursor-pointer"
                >
                  Save this report (free account)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
