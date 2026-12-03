"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import {
  Sparkles,
  Upload,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Smartphone,
  RefreshCw,
  Eye,
  Sliders,
  ShieldCheck,
  Zap,
  Info
} from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { FREE } from "@/lib/plans"

interface PresetDemo {
  id: string
  niche: string
  title: string
  thumbnailUrl: string
  contrastScore: number
  safeZoneOk: boolean
  semanticFit: string
  actionableFix: string
  score: number
  tier: string
}

const PRESETS: PresetDemo[] = [
  {
    id: "tech_ai",
    niche: "Software & AI",
    title: "Why 90% of Local AI Deployments Fail in Production",
    thumbnailUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80",
    contrastScore: 84,
    safeZoneOk: true,
    semanticFit: "Strong Tension (Technical Warning)",
    actionableFix: "Title length is 51 characters (fits cleanly on iPhone feeds). Subject has strong rim lighting against dark feeds. Maintain high contrast on server diagrams.",
    score: 87,
    tier: "TIER A+"
  },
  {
    id: "personal_finance",
    niche: "Finance & Startup",
    title: "I Analyzed 100 Index Funds to Find The Best One For 2026 Beginners",
    thumbnailUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1280&q=80",
    contrastScore: 64,
    safeZoneOk: false,
    semanticFit: "Moderate (Visual text duplicates title)",
    actionableFix: "YouTube timestamp badge (bottom right) covers financial graph data. Shorten title from 68 to 44 characters to eliminate phone ellipsis truncation.",
    score: 68,
    tier: "NEEDS WORK"
  },
  {
    id: "deep_dive",
    niche: "Documentary",
    title: "The Architecture of Modern Loneliness in Crowded Mega-Cities",
    thumbnailUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1280&q=80",
    contrastScore: 91,
    safeZoneOk: true,
    semanticFit: "High Emotional Resonance",
    actionableFix: "Front-load the human emotional core. Move 'Loneliness' into the first 3 words to capture casual mobile scrollers before they swipe past.",
    score: 89,
    tier: "TIER A"
  }
]

export function ProductDemonstration() {
  const [selectedPreset, setSelectedPreset] = useState<PresetDemo>(PRESETS[0])
  const [title, setTitle] = useState<string>(PRESETS[0].title)
  const [thumbnailUrl, setThumbnailUrl] = useState<string>(PRESETS[0].thumbnailUrl)
  const [isAuditing, setIsAuditing] = useState<boolean>(false)
  const [hasInteracted, setHasInteracted] = useState<boolean>(false)

  const charLimit = 54
  const length = title.length
  const isTruncated = length > charLimit

  const handleSelectPreset = (preset: PresetDemo) => {
    setSelectedPreset(preset)
    setTitle(preset.title)
    setThumbnailUrl(preset.thumbnailUrl)
    if (!hasInteracted) {
      setHasInteracted(true)
      trackFunnelEvent("demo_started", { preset: preset.id })
    }
  }

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setThumbnailUrl(URL.createObjectURL(file))
      if (!hasInteracted) {
        setHasInteracted(true)
        trackFunnelEvent("demo_started", { source: "custom_thumbnail_upload" })
      }
    }
  }

  const handleRunAudit = () => {
    setIsAuditing(true)
    trackFunnelEvent("demo_started", { title_length: length, preset: selectedPreset.id })
    setTimeout(() => {
      setIsAuditing(false)
      trackFunnelEvent("demo_completed", { score: computedAudit.score, title_length: length })
    }, 400)
  }

  // Dynamic calculated score
  const computedAudit = useMemo(() => {
    let score = selectedPreset.score
    if (length > charLimit) score -= 12
    if (length > 70) score -= 8
    if (!selectedPreset.safeZoneOk) score -= 8
    score = Math.max(45, Math.min(95, score))

    const tier = score >= 85 ? "TIER A+" : score >= 75 ? "TIER A" : score >= 65 ? "TIER B" : "TIER C"

    return {
      score,
      tier,
      isMobileSafe: length <= charLimit,
      contrastLabel: selectedPreset.contrastScore >= 80 ? "Passes Dark Mode Contrast (#0F0F0F)" : "Moderate Edge Bleed Risk",
      safeZoneLabel: selectedPreset.safeZoneOk ? "Safe (Clear of Duration Badge)" : "Warning (Duration Badge Collision)",
      recommendation: length > charLimit
        ? `Title is ${length} characters. Mobile YouTube cuts titles after ~54 characters. Move your primary outcome to the first 4 words.`
        : selectedPreset.actionableFix
    }
  }, [length, selectedPreset])

  return (
    <section id="demo" className="py-20 md:py-28 bg-neutral-950 text-white relative border-y border-neutral-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-red-400 text-xs font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>INTERACTIVE PRODUCT DEMONSTRATION</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            See what PreYT checks <br />
            <span className="text-[#EE1122]">before you hit publish.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-400 leading-relaxed font-normal">
            Experience our pre-upload packaging diagnostics live. Switch between sample creator drafts or paste your own working title below. Zero signup required.
          </p>
        </div>

        {/* The Live Interactive Sandbox Card */}
        <div className="rounded-3xl bg-neutral-900 border border-neutral-800 shadow-2xl p-6 sm:p-8 md:p-10 relative overflow-hidden">
          
          {/* Top Control Bar: Presets & Disclaimers */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono font-bold text-neutral-300 uppercase tracking-wider">
                Live Simulator Studio
              </span>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-neutral-400 font-mono hidden sm:inline">Try Preset:</span>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedPreset.id === p.id
                      ? "bg-red-600 text-white font-bold shadow-md shadow-red-600/20"
                      : "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                  }`}
                >
                  {p.niche}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            
            {/* Left Column: Input Form (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Title Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
                  <label htmlFor="landing-demo-title">Draft Video Title</label>
                  <span className={`font-mono text-[11px] ${isTruncated ? "text-amber-400 font-bold" : "text-neutral-400"}`}>
                    {length} / 54 chars {isTruncated && "(Cuts off on phones)"}
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="landing-demo-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value)
                      if (!hasInteracted) {
                        setHasInteracted(true)
                        trackFunnelEvent("demo_started", { source: "title_typing" })
                      }
                    }}
                    placeholder="Enter a video title to analyze..."
                    className="w-full px-4 py-3.5 rounded-xl border border-neutral-700 bg-neutral-950 text-white text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-red-500/30 focus:border-red-500 transition-all"
                  />
                </div>
              </div>

              {/* Thumbnail Stage Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
                  <span>Thumbnail Canvas &amp; YouTube Duration Safe Zone</span>
                  <label className="cursor-pointer text-red-400 hover:text-red-300 font-bold flex items-center gap-1.5 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Your Thumbnail</span>
                    <input type="file" accept="image/*" onChange={handleCustomUpload} className="hidden" />
                  </label>
                </div>

                <div className="relative rounded-2xl overflow-hidden aspect-video border border-neutral-700 bg-neutral-950 shadow-inner group">
                  <img
                    src={thumbnailUrl}
                    alt="Draft Thumbnail Preview"
                    className="w-full h-full object-cover"
                  />

                  {/* YouTube Mobile Timestamp Overlay Simulation */}
                  <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/85 text-white font-mono text-xs font-bold tracking-tight border border-white/20 shadow-lg flex items-center gap-1.5">
                    <span>14:28</span>
                    <span className="text-[9px] bg-red-600 text-white px-1 py-0.2 rounded font-sans uppercase">
                      Clock Zone
                    </span>
                  </div>

                  {/* Feed Safe-zone Watermark */}
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-neutral-950/70 backdrop-blur-sm text-[10px] font-mono text-neutral-400 border border-white/10">
                    Feed Safe-Zone Check
                  </div>
                </div>
              </div>

              {/* Run Diagnostics Action */}
              <button
                type="button"
                onClick={handleRunAudit}
                disabled={isAuditing}
                className="w-full py-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-98 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-600/20 cursor-pointer"
              >
                {isAuditing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Analyzing Packaging Heuristics...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>Run Packaging Diagnostic Check</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
                <Info className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                <span>Sample demonstration models empirical heuristics. Registered accounts run full computer-vision &amp; ML pipeline.</span>
              </div>
            </div>

            {/* Right Column: Diagnostic Results (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-6">
                
                {/* Readiness Score Header */}
                <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest block">
                      PACKAGING READINESS
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-black text-white font-mono">{computedAudit.score}</span>
                      <span className="text-sm font-bold text-neutral-500 font-mono">/ 100</span>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-md text-xs font-mono font-bold uppercase tracking-wider border ${
                    computedAudit.score >= 80
                      ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                      : "bg-amber-950 text-amber-400 border-amber-800"
                  }`}>
                    {computedAudit.tier}
                  </div>
                </div>

                {/* Heuristic Checks */}
                <div className="space-y-3.5 text-xs">
                  {/* 1. Mobile Truncation */}
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-neutral-900">
                    <div className="flex items-center gap-2">
                      {computedAudit.isMobileSafe ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <span className="font-semibold text-neutral-200">Mobile Feed Limit:</span>
                    </div>
                    <span className={`font-mono text-[11px] font-bold ${computedAudit.isMobileSafe ? "text-emerald-400" : "text-amber-400"}`}>
                      {computedAudit.isMobileSafe ? "Safe (≤54 Chars)" : "Cuts Off on Phones"}
                    </span>
                  </div>

                  {/* 2. Dark Mode Contrast */}
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-neutral-900">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="font-semibold text-neutral-200">Dark Feed Contrast:</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-neutral-300">
                      {selectedPreset.contrastScore}% Luminance Pop
                    </span>
                  </div>

                  {/* 3. Duration Safe Zone */}
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-neutral-900">
                    <div className="flex items-center gap-2">
                      {selectedPreset.safeZoneOk ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <span className="font-semibold text-neutral-200">Clock Safe-Zone:</span>
                    </div>
                    <span className={`font-mono text-[11px] font-bold ${selectedPreset.safeZoneOk ? "text-emerald-400" : "text-red-400"}`}>
                      {selectedPreset.safeZoneOk ? "Clear & Safe" : "Obstructed Corner"}
                    </span>
                  </div>

                  {/* 4. Semantic Fit */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="font-semibold text-neutral-200">Packaging Synergy:</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-neutral-300">
                      {selectedPreset.semanticFit}
                    </span>
                  </div>
                </div>

                {/* Primary Actionable Fix Box */}
                <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    <span>RECOMMENDED PACKAGING ACTION</span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed font-normal">
                    {computedAudit.recommendation}
                  </p>
                </div>

                {/* Phone Feed Viewport Preview */}
                <div className="p-3.5 rounded-xl bg-black border border-neutral-800 space-y-1.5">
                  <div className="text-[10px] font-mono text-neutral-500 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3 h-3" />
                      <span>PHONE FEED SIMULATOR</span>
                    </span>
                    <span className="text-red-400 font-bold">iOS / Android</span>
                  </div>
                  <div className="text-xs font-medium text-neutral-200">
                    {isTruncated ? (
                      <span>
                        <span>{title.slice(0, charLimit)}</span>
                        <span className="text-red-400 font-bold">... [TRUNCATED]</span>
                      </span>
                    ) : (
                      <span>{title}</span>
                    )}
                  </div>
                </div>

              </div>

              {/* Seamless Conversion CTA Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/60 to-neutral-900 border border-red-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-white">Save this audit &amp; run full diagnostics</h4>
                  <p className="text-xs text-neutral-400">{FREE.noLoginChecks} free checks · {FREE.accountCreditsPerMonth} credits/month with a free account</p>
                </div>
                <Link
                  href="/signup?intent=demo_convert"
                  onClick={() => trackFunnelEvent("signup_started", { source: "interactive_demo_banner" })}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 shadow-md text-center transition-colors cursor-pointer"
                >
                  Start Free
                </Link>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  )
}
