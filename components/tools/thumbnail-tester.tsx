"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Upload,
  ArrowRight,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  ShieldAlert,
  Image as ImageIcon,
  RotateCcw,
} from "lucide-react"
import { ToolSignInWall, ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { useToolUsageLimit } from "@/lib/tools/usage-limit"
import { SAMPLE_THUMBNAIL_DATA_URI } from "@/lib/tools/sample-thumb"
import { trackFunnelEvent } from "@/lib/analytics/events"

interface VariantState {
  id: "A" | "B"
  name: string
  url: string | null
  isSample?: boolean
  width?: number
  height?: number
}

const EMPTY_VARIANT_A: VariantState = {
  id: "A",
  name: "Option A",
  url: null,
}

const EMPTY_VARIANT_B: VariantState = {
  id: "B",
  name: "Option B",
  url: null,
}

const MOBILE_CUTOFF = 50

export function ThumbnailTester() {
  const router = useRouter()
  const { usedCount, maxUses, isLocked, isSignedIn, consumeUse } = useToolUsageLimit("thumbnail-tester", 3)
  const [variantA, setVariantA] = useState<VariantState>(EMPTY_VARIANT_A)
  const [variantB, setVariantB] = useState<VariantState>(EMPTY_VARIANT_B)
  const [titleA, setTitleA] = useState("")
  const [titleB, setTitleB] = useState("")
  const [syncTitles, setSyncTitles] = useState(false)
  const [deviceMode, setDeviceMode] = useState<"mobile" | "desktop">("mobile")
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark")
  const [showSafeZone, setShowSafeZone] = useState(true)

  const handleTitleAChange = (val: string) => {
    setTitleA(val)
    if (syncTitles) setTitleB(val)
  }

  const handleUploadA = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!consumeUse()) return
      setVariantA({
        id: "A",
        name: file.name.slice(0, 28) || "Uploaded Option A",
        url: URL.createObjectURL(file),
        isSample: false,
      })
      trackFunnelEvent("tool_result_view", { tool: "thumbnail_tester_upload" })
    }
  }

  const handleUploadB = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!consumeUse()) return
      setVariantB({
        id: "B",
        name: file.name.slice(0, 28) || "Uploaded Option B",
        url: URL.createObjectURL(file),
        isSample: false,
      })
      trackFunnelEvent("tool_result_view", { tool: "thumbnail_tester_upload" })
    }
  }

  const handleLoadSample = () => {
    setVariantA({
      id: "A",
      name: "Sample Thumbnail",
      url: SAMPLE_THUMBNAIL_DATA_URI,
      isSample: true,
    })
    setTitleA("Sample: Why Mobile Titles Cut Off Early")
    if (syncTitles) {
      setTitleB("Sample: Why Mobile Titles Cut Off Early")
    }
  }

  const handleClear = () => {
    setVariantA(EMPTY_VARIANT_A)
    setVariantB(EMPTY_VARIANT_B)
    setTitleA("")
    setTitleB("")
  }

  const handleAuditDraft = () => {
    if (!consumeUse()) return
    const params = new URLSearchParams()
    const chosenTitle = titleA.trim() || titleB.trim()
    if (chosenTitle) params.set("title", chosenTitle)
    router.push(`/tools/packaging-audit${params.toString() ? `?${params.toString()}` : ""}`)
  }

  const formatDimensions = (v: VariantState) => {
    if (!v.width || !v.height) return "Waiting for image upload"
    const ratio = v.width / v.height
    const is16x9 = Math.abs(ratio - 16 / 9) < 0.04
    const widthOk = v.width >= 1280
    return `${v.width}×${v.height}px · ${is16x9 ? "16:9 OK" : "Not 16:9"} · ${widthOk ? "HD OK" : v.width >= 640 ? "Below 1280px rec." : "Too small (<640px)"}`
  }

  const previewTitle = (raw: string) => {
    const t = raw.trim()
    if (!t) return "Your title appears here"
    if (deviceMode === "mobile" && t.length > MOBILE_CUTOFF) {
      return `${t.slice(0, MOBILE_CUTOFF).trimEnd()}...`
    }
    return t
  }

  return (
    <div className="space-y-8">
      {/* Tool Container */}
      <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <ToolTrialBanner
          toolName="A/B Thumbnail Tester"
          usedCount={usedCount}
          maxUses={maxUses}
          isSignedIn={isSignedIn}
          isLocked={isLocked}
        />

        {isLocked ? (
          <ToolSignInWall toolName="A/B Thumbnail Tester" maxUses={maxUses} />
        ) : (
        <div className="space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-mono">
              Simulator Theme:
            </span>
            <button
              type="button"
              onClick={() => setThemeMode("dark")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                themeMode === "dark"
                  ? "bg-neutral-900 text-white shadow-2xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-blue-400" />
              <span>YouTube Dark (#0F0F0F)</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeMode("light")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                themeMode === "light"
                  ? "bg-neutral-900 text-white shadow-2xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>Light Feed</span>
            </button>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setShowSafeZone(!showSafeZone)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                showSafeZone
                  ? "bg-red-50 text-red-700 border-red-200 font-bold"
                  : "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
              <span>Safe-Zone Overlay</span>
            </button>

            <button
              type="button"
              onClick={() => setDeviceMode("mobile")}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === "mobile"
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode("desktop")}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === "desktop"
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              Try with a sample
            </button>
            {(variantA.url || variantB.url || titleA || titleB) && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Reset previewer"
                className="p-2 rounded-xl text-xs font-semibold border border-neutral-200 text-neutral-600 hover:bg-neutral-50 transition-colors cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Dual Titles Input Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-neutral-100">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-600 text-white font-mono text-[10px] flex items-center justify-center">A</span>
                <span>Title A (optional):</span>
              </label>
              <span className={`text-[10px] font-mono ${titleA.length === 0 ? "text-neutral-400" : titleA.length <= MOBILE_CUTOFF ? "text-emerald-600 font-bold" : "text-amber-600"}`}>
                {titleA.length} chars {titleA.length === 0 ? "" : titleA.length <= MOBILE_CUTOFF ? "(Mobile Safe)" : "(Truncates >50)"}
              </span>
            </div>
            <input
              type="text"
              value={titleA}
              onChange={(e) => handleTitleAChange(e.target.value)}
              placeholder="Paste your video title (aim for 50 chars or fewer)..."
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-neutral-800 text-white font-mono text-[10px] flex items-center justify-center">B</span>
                <span>Title B (optional):</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !syncTitles
                    setSyncTitles(next)
                    if (next) setTitleB(titleA)
                  }}
                  className="ml-1 text-[10px] font-normal text-neutral-500 underline cursor-pointer"
                >
                  {syncTitles ? "Unsync" : "Same as A"}
                </button>
              </label>
              <span className={`text-[10px] font-mono ${titleB.length === 0 ? "text-neutral-400" : titleB.length <= MOBILE_CUTOFF ? "text-emerald-600 font-bold" : "text-amber-600"}`}>
                {titleB.length} chars {titleB.length === 0 ? "" : titleB.length <= MOBILE_CUTOFF ? "(Mobile Safe)" : "(Truncates >50)"}
              </span>
            </div>
            <input
              type="text"
              value={titleB}
              onChange={(e) => setTitleB(e.target.value)}
              disabled={syncTitles}
              placeholder="Paste second title option to compare..."
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white disabled:opacity-50"
            />
          </div>
        </div>

        {/* Side-by-Side Comparison Feed Simulation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Variant A */}
          <div className={`space-y-4 p-5 rounded-2xl border transition-colors ${
            themeMode === "dark" ? "bg-[#0F0F0F] border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-red-600 text-white font-mono font-bold text-xs flex items-center justify-center">
                  A
                </span>
                <span className="font-bold text-sm truncate max-w-[180px]">{variantA.name}</span>
                {variantA.isSample && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Sample
                  </span>
                )}
              </div>
              <label className="cursor-pointer text-[11px] font-bold text-red-500 hover:text-red-400 transition-colors flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>{variantA.url ? "Replace" : "Upload PNG/JPG"}</span>
                <input type="file" accept="image/*" onChange={handleUploadA} className="hidden" />
              </label>
            </div>

            {/* Thumbnail Canvas with Safe Zone */}
            <div className="relative rounded-xl overflow-hidden aspect-video border border-neutral-700 bg-neutral-900/90 shadow-md">
              {variantA.url ? (
                <img
                  src={variantA.url}
                  alt="Thumbnail A preview"
                  className="w-full h-full object-cover"
                  onLoad={(e) => {
                    const img = e.currentTarget
                    if (img.naturalWidth && (variantA.width !== img.naturalWidth || variantA.height !== img.naturalHeight)) {
                      setVariantA((prev) => ({ ...prev, width: img.naturalWidth, height: img.naturalHeight }))
                    }
                  }}
                />
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer p-4 text-center hover:bg-white/5 transition-colors">
                  <ImageIcon className="w-8 h-8 text-neutral-500" />
                  <span className="text-xs font-semibold text-neutral-300">
                    Upload Thumbnail A (1280×720)
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    No thumbnail preloaded — add your own image
                  </span>
                  <input type="file" accept="image/*" onChange={handleUploadA} className="hidden" />
                </label>
              )}

              {/* Duration Badge */}
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold shadow-xs">
                12:45
              </div>

              {/* Safe Zone Red Hazard Zone (~24% x 26%) */}
              {showSafeZone && (
                <div
                  className="absolute bottom-0 right-0 w-[24%] h-[26%] border-2 border-dashed border-red-500 bg-red-500/25 flex items-center justify-center pointer-events-none"
                  title="Duration Timestamp Safe Zone (24% × 26% — keep text and faces out)"
                >
                  <span className="text-[9px] font-mono font-bold text-white uppercase tracking-wider bg-red-700/90 px-1 rounded">
                    Safe Zone (24%×26%)
                  </span>
                </div>
              )}
            </div>

            {/* Simulated Feed Meta */}
            <div className="space-y-1">
              <h4 className={`text-xs font-bold line-clamp-2 leading-snug ${titleA.trim() ? "" : "opacity-50 italic"}`}>
                {previewTitle(titleA)}
              </h4>
              <p className="text-[11px] font-mono text-neutral-400">
                Your channel · {deviceMode === "mobile" ? "Mobile preview (≤50 chars)" : "Desktop feed preview"}
              </p>
            </div>

            {/* Real File Diagnostics */}
            <div className={`pt-3 border-t space-y-1.5 text-xs ${
              themeMode === "dark" ? "border-neutral-800 text-neutral-300" : "border-neutral-200 text-neutral-700"
            }`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-400">Size &amp; Aspect Ratio:</span>
                <span className="font-mono text-[11px] font-semibold text-right">{formatDimensions(variantA)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-400">Duration Badge Check:</span>
                <span className="font-mono text-[11px]">
                  {showSafeZone ? "Overlay visible (check bottom-right)" : "Overlay hidden"}
                </span>
              </div>
            </div>
          </div>

          {/* Variant B */}
          <div className={`space-y-4 p-5 rounded-2xl border transition-colors ${
            themeMode === "dark" ? "bg-[#0F0F0F] border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-neutral-700 text-white font-mono font-bold text-xs flex items-center justify-center">
                  B
                </span>
                <span className="font-bold text-sm truncate max-w-[180px]">{variantB.name}</span>
                {variantB.isSample && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Sample
                  </span>
                )}
              </div>
              <label className="cursor-pointer text-[11px] font-bold text-red-500 hover:text-red-400 transition-colors flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>{variantB.url ? "Replace" : "Upload PNG/JPG"}</span>
                <input type="file" accept="image/*" onChange={handleUploadB} className="hidden" />
              </label>
            </div>

            {/* Thumbnail Canvas with Safe Zone */}
            <div className="relative rounded-xl overflow-hidden aspect-video border border-neutral-700 bg-neutral-900/90 shadow-md">
              {variantB.url ? (
                <img
                  src={variantB.url}
                  alt="Thumbnail B preview"
                  className="w-full h-full object-cover"
                  onLoad={(e) => {
                    const img = e.currentTarget
                    if (img.naturalWidth && (variantB.width !== img.naturalWidth || variantB.height !== img.naturalHeight)) {
                      setVariantB((prev) => ({ ...prev, width: img.naturalWidth, height: img.naturalHeight }))
                    }
                  }}
                />
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer p-4 text-center hover:bg-white/5 transition-colors">
                  <ImageIcon className="w-8 h-8 text-neutral-500" />
                  <span className="text-xs font-semibold text-neutral-300">
                    Upload Thumbnail B (optional compare)
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Compare a second design side by side
                  </span>
                  <input type="file" accept="image/*" onChange={handleUploadB} className="hidden" />
                </label>
              )}

              {/* Duration Badge */}
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold shadow-xs">
                12:45
              </div>

              {/* Safe Zone Red Hazard Zone (~24% x 26%) */}
              {showSafeZone && (
                <div
                  className="absolute bottom-0 right-0 w-[24%] h-[26%] border-2 border-dashed border-red-500 bg-red-500/25 flex items-center justify-center pointer-events-none"
                  title="Duration Timestamp Safe Zone (24% × 26% — keep text and faces out)"
                >
                  <span className="text-[9px] font-mono font-bold text-white uppercase tracking-wider bg-red-700/90 px-1 rounded">
                    Safe Zone (24%×26%)
                  </span>
                </div>
              )}
            </div>

            {/* Simulated Feed Meta */}
            <div className="space-y-1">
              <h4 className={`text-xs font-bold line-clamp-2 leading-snug ${titleB.trim() ? "" : "opacity-50 italic"}`}>
                {previewTitle(titleB)}
              </h4>
              <p className="text-[11px] font-mono text-neutral-400">
                Your channel · {deviceMode === "mobile" ? "Mobile preview (≤50 chars)" : "Desktop feed preview"}
              </p>
            </div>

            {/* Real File Diagnostics */}
            <div className={`pt-3 border-t space-y-1.5 text-xs ${
              themeMode === "dark" ? "border-neutral-800 text-neutral-300" : "border-neutral-200 text-neutral-700"
            }`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-400">Size &amp; Aspect Ratio:</span>
                <span className="font-mono text-[11px] font-semibold text-right">{formatDimensions(variantB)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-400">Duration Badge Check:</span>
                <span className="font-mono text-[11px]">
                  {showSafeZone ? "Overlay visible (check bottom-right)" : "Overlay hidden"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Next Step Card */}
        <div className="p-6 rounded-2xl bg-neutral-950 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="text-xs font-bold font-mono text-red-400 uppercase tracking-wider">
              Pre-Upload Checklist
            </div>
            <p className="text-xs text-neutral-300 max-w-xl">
              Check that faces and 2–4 overlay words sit outside the bottom-right 24%×26% corner, test both Dark and Light feeds, and run a full packaging check before publishing.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAuditDraft}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer shadow-xs"
          >
            <span>Open Packaging Audit</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        </div>
        )}
      </div>
    </div>
  )
}
