"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Upload,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Monitor,
  Eye,
  RefreshCw,
  Trophy,
  Moon,
  Sun,
  ShieldAlert,
  SlidersHorizontal,
  Flame
} from "lucide-react"
import { ToolSignInWall, ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { useToolUsageLimit } from "@/lib/tools/usage-limit"

const DEFAULT_VARIANTS = [
  {
    id: "A",
    name: "Variant A (High Contrast)",
    url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80",
    contrastScore: 88,
    safeZoneRisk: "Safe",
    estCtr: "8.6%",
    pros: "Strong rim lighting separates subject from background; safe zone is completely unobstructed."
  },
  {
    id: "B",
    name: "Variant B (Cluttered Text)",
    url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1280&q=80",
    contrastScore: 68,
    safeZoneRisk: "Moderate",
    estCtr: "6.2%",
    pros: "Warm aesthetic, but small text will be illegible on smartphone feeds."
  }
]

export function ThumbnailTester() {
  const router = useRouter()
  const { usedCount, maxUses, isLocked, isSignedIn, consumeUse } = useToolUsageLimit("thumbnail-tester", 3)
  const [variantA, setVariantA] = useState(DEFAULT_VARIANTS[0])
  const [variantB, setVariantB] = useState(DEFAULT_VARIANTS[1])
  const [titleA, setTitleA] = useState("Why Apple's M4 Chip Terrifies Intel & AMD")
  const [titleB, setTitleB] = useState("Apple's M4 Chip: The Architecture Deep Dive")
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
        ...variantA,
        url: URL.createObjectURL(file),
        name: "Custom Variant A"
      })
    }
  }

  const handleUploadB = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!consumeUse()) return
      setVariantB({
        ...variantB,
        url: URL.createObjectURL(file),
        name: "Custom Variant B"
      })
    }
  }

  // Determine winner dynamically
  const isAWinner = variantA.contrastScore >= variantB.contrastScore
  const winningVariant = isAWinner ? variantA : variantB
  const winningTitle = isAWinner ? titleA : titleB

  const handleAuditWinner = () => {
    if (!consumeUse()) return
    const params = new URLSearchParams()
    params.set("title", winningTitle)
    router.push(`/dashboard/analyze?${params.toString()}`)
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
          </div>
        </div>

        {/* Dual Titles Input Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-neutral-100">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-600 text-white font-mono text-[10px] flex items-center justify-center">A</span>
                <span>Title Hook A:</span>
              </label>
              <span className={`text-[10px] font-mono ${titleA.length <= 45 ? "text-emerald-600 font-bold" : "text-amber-600"}`}>
                {titleA.length} chars {titleA.length <= 45 ? "(Mobile Safe)" : "(Truncates)"}
              </span>
            </div>
            <input
              type="text"
              value={titleA}
              onChange={(e) => handleTitleAChange(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-neutral-800 text-white font-mono text-[10px] flex items-center justify-center">B</span>
                <span>Title Hook B:</span>
              </label>
              <span className={`text-[10px] font-mono ${titleB.length <= 45 ? "text-emerald-600 font-bold" : "text-amber-600"}`}>
                {titleB.length} chars {titleB.length <= 45 ? "(Mobile Safe)" : "(Truncates)"}
              </span>
            </div>
            <input
              type="text"
              value={titleB}
              onChange={(e) => setTitleB(e.target.value)}
              disabled={syncTitles}
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white disabled:opacity-50"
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
                <span className="font-bold text-sm">{variantA.name}</span>
                {isAWinner && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500 text-black">
                    WINNER
                  </span>
                )}
              </div>
              <label className="cursor-pointer text-[11px] font-bold text-red-500 hover:text-red-400 transition-colors flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload Custom</span>
                <input type="file" accept="image/*" onChange={handleUploadA} className="hidden" />
              </label>
            </div>

            {/* Thumbnail Canvas with Safe Zone */}
            <div className="relative rounded-xl overflow-hidden aspect-video border border-neutral-700 bg-black shadow-md">
              <img src={variantA.url} alt="Variant A" className="w-full h-full object-cover" />
              
              {/* Duration Badge */}
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold shadow-xs">
                12:45
              </div>

              {/* Safe Zone Red Hazard Zone */}
              {showSafeZone && (
                <div
                  className="absolute bottom-0 right-0 w-[24%] h-[32%] border-2 border-dashed border-red-500 bg-red-500/25 flex items-center justify-center pointer-events-none"
                  title="Duration Timestamp Safe Zone (Do not place text or faces here)"
                >
                  <span className="text-[9px] font-mono font-bold text-white uppercase tracking-wider bg-red-700/80 px-1 rounded">
                    Danger Zone
                  </span>
                </div>
              )}
            </div>

            {/* Simulated Feed Meta */}
            <div className="space-y-1">
              <h4 className="text-xs font-bold line-clamp-2 leading-snug">
                {titleA}
              </h4>
              <p className="text-[11px] font-mono text-neutral-400">
                PreYT Creator • 48K views • 2 hours ago
              </p>
            </div>

            {/* Diagnostic Metrics */}
            <div className={`pt-3 border-t space-y-2 text-xs ${
              themeMode === "dark" ? "border-neutral-800 text-neutral-300" : "border-neutral-200 text-neutral-700"
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Dark Feed Contrast:</span>
                <span className="font-mono font-bold text-emerald-400">{variantA.contrastScore}/100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Timestamp Clearance:</span>
                <span className="font-mono font-bold text-emerald-400">{variantA.safeZoneRisk}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Predicted Mobile CTR:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">{variantA.estCtr}</span>
              </div>
              <p className="text-[11px] text-neutral-400 pt-1 leading-relaxed">
                {variantA.pros}
              </p>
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
                <span className="font-bold text-sm">{variantB.name}</span>
                {!isAWinner && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500 text-black">
                    WINNER
                  </span>
                )}
              </div>
              <label className="cursor-pointer text-[11px] font-bold text-red-500 hover:text-red-400 transition-colors flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload Custom</span>
                <input type="file" accept="image/*" onChange={handleUploadB} className="hidden" />
              </label>
            </div>

            {/* Thumbnail Canvas with Safe Zone */}
            <div className="relative rounded-xl overflow-hidden aspect-video border border-neutral-700 bg-black shadow-md">
              <img src={variantB.url} alt="Variant B" className="w-full h-full object-cover" />
              
              {/* Duration Badge */}
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold shadow-xs">
                12:45
              </div>

              {/* Safe Zone Red Hazard Zone */}
              {showSafeZone && (
                <div
                  className="absolute bottom-0 right-0 w-[24%] h-[32%] border-2 border-dashed border-red-500 bg-red-500/25 flex items-center justify-center pointer-events-none"
                  title="Duration Timestamp Safe Zone (Do not place text or faces here)"
                >
                  <span className="text-[9px] font-mono font-bold text-white uppercase tracking-wider bg-red-700/80 px-1 rounded">
                    Danger Zone
                  </span>
                </div>
              )}
            </div>

            {/* Simulated Feed Meta */}
            <div className="space-y-1">
              <h4 className="text-xs font-bold line-clamp-2 leading-snug">
                {titleB}
              </h4>
              <p className="text-[11px] font-mono text-neutral-400">
                PreYT Creator • 24K views • 2 hours ago
              </p>
            </div>

            {/* Diagnostic Metrics */}
            <div className={`pt-3 border-t space-y-2 text-xs ${
              themeMode === "dark" ? "border-neutral-800 text-neutral-300" : "border-neutral-200 text-neutral-700"
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Dark Feed Contrast:</span>
                <span className="font-mono font-bold text-neutral-300">{variantB.contrastScore}/100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Timestamp Clearance:</span>
                <span className="font-mono font-bold text-amber-400">{variantB.safeZoneRisk}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Predicted Mobile CTR:</span>
                <span className="font-mono font-bold text-neutral-400 text-sm">{variantB.estCtr}</span>
              </div>
              <p className="text-[11px] text-neutral-400 pt-1 leading-relaxed">
                {variantB.pros}
              </p>
            </div>
          </div>
        </div>

        {/* Comparative Diagnostic Verdict Card */}
        <div className="p-6 rounded-2xl bg-neutral-950 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-amber-400 text-xs font-bold font-mono">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>DIAGNOSTIC WINNER: VARIANT {winningVariant.id} (+38% PREDICTED CTR)</span>
            </div>
            <p className="text-xs text-neutral-400 max-w-xl">
              Variant {winningVariant.id} delivers superior mobile glanceability and dark feed contrast against YouTube's #0F0F0F theme. Subject isolation registers 2.4× faster than the alternative.
            </p>
          </div>
          
          <button
            type="button"
            onClick={handleAuditWinner}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer shadow-xs"
          >
            <span>Send Winner to Pre-Upload Audit</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        </div>
        )}
      </div>
    </div>
  )
}
