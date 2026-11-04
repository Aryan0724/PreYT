"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  FileText,
  Smartphone,
  Zap,
  TrendingUp,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Sliders,
  Copy,
  Check,
  Search,
  Filter,
  Maximize2,
  ChevronRight,
  Play
} from "lucide-react"

type TabType = "audit" | "simulator" | "synergy" | "outliers" | "ai"

interface PresetData {
  id: string
  title: string
  thumbnailUrl: string
  niche: string
  charCount: number
  contrastScore: number
  safeZoneOk: boolean
  readinessScore: number
  tier: string
  verdict: string
}

const PRESETS: PresetData[] = [
  {
    id: "tech",
    title: "Why 90% of Local AI Deployments Fail in Production",
    thumbnailUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80",
    niche: "Tech & Software",
    charCount: 51,
    contrastScore: 88,
    safeZoneOk: true,
    readinessScore: 89,
    tier: "Tier A+",
    verdict: "Strong hook. Fits within 54-character mobile limit without truncation. Subject contrast against dark YouTube feed is optimal."
  },
  {
    id: "finance",
    title: "I Analyzed 100 Index Funds to Find The Absolute Best One For 2026",
    thumbnailUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1280&q=80",
    niche: "Finance & Investing",
    charCount: 65,
    contrastScore: 62,
    safeZoneOk: false,
    readinessScore: 64,
    tier: "Needs Work",
    verdict: "Title exceeds 54-char mobile threshold ('...One For 2026' gets cut off). Bottom-right graph text collides with YouTube duration badge."
  },
  {
    id: "doc",
    title: "The Architecture of Modern Loneliness in Crowded Cities",
    thumbnailUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1280&q=80",
    niche: "Documentary",
    charCount: 55,
    contrastScore: 92,
    safeZoneOk: true,
    readinessScore: 91,
    tier: "Tier A+",
    verdict: "High emotional resonance. Deep silhouette with rim lighting gives exceptional dark-mode pop. Front-loaded topic keyword."
  }
]

export function NotionHeroShowcase() {
  const [activeTab, setActiveTab] = useState<TabType>("audit")
  const [selectedPreset, setSelectedPreset] = useState<PresetData>(PRESETS[0])
  const [currentTitle, setCurrentTitle] = useState(PRESETS[0].title)
  const [feedMode, setFeedMode] = useState<"mobile" | "desktop">("mobile")
  const [showCutoffOverlay, setShowCutoffOverlay] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const charLimit = 54
  const isTruncated = currentTitle.length > charLimit

  const handleSelectPreset = (p: PresetData) => {
    setSelectedPreset(p)
    setCurrentTitle(p.title)
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 bg-[#FFFFFF] overflow-hidden text-[#191919]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Notion Style Pill Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F6F5] border border-[#E8E7E4] text-xs font-medium text-[#4D4D4D] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#EE1122]" />
          <span>The Pre-Upload Packaging Studio</span>
          <span className="text-[#999999]">·</span>
          <span className="text-[#191919] font-semibold">PreYT 2.0</span>
        </div>

        {/* Primary Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#111111] leading-[1.12] max-w-3xl">
          Your YouTube packaging,{" "}
          <span className="text-[#111111] underline decoration-[#EE1122]/30 decoration-wavy decoration-2">
            perfected before you publish.
          </span>
        </h1>

        {/* Supporting Copy */}
        <p className="mt-5 text-lg sm:text-xl text-[#5A5A5A] max-w-2xl font-normal leading-relaxed">
          PreYT brings title character diagnostics, dark-mode thumbnail contrast checks, and mobile feed cutoffs into one clean workspace.
        </p>

        {/* Action Buttons (Notion Style) */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/signup?intent=hero_primary"
            className="w-full sm:w-auto px-5 py-3 rounded-lg bg-[#050505] hover:bg-[#262626] active:scale-[0.98] text-white font-medium text-sm transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <span>Get PreYT free</span>
            <ArrowRight className="w-4 h-4 text-neutral-400" />
          </Link>

          <a
            href="#interactive-demo"
            className="w-full sm:w-auto px-5 py-3 rounded-lg bg-white hover:bg-[#F7F6F5] text-[#2F3437] font-medium text-sm border border-[#E8E7E4] transition-colors flex items-center justify-center gap-2"
          >
            <span>Explore live tabs</span>
            <ChevronRight className="w-4 h-4 text-[#787774]" />
          </a>
        </div>

        {/* Value Proposition Highlights */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-[#787774] font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#107C41]" />
            <span>Free forever for creators</span>
          </span>
          <span className="hidden sm:inline text-[#D0D0CD]">•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#107C41]" />
            <span>No channel permissions required</span>
          </span>
          <span className="hidden sm:inline text-[#D0D0CD]">•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#107C41]" />
            <span>Instant results in &lt; 2 seconds</span>
          </span>
        </div>

        {/* ==================================================================== */}
        {/* NOTION INTERACTIVE TABS ROW (The signature Notion product showcase) */}
        {/* ==================================================================== */}
        <div id="interactive-demo" className="mt-14 w-full max-w-4xl scroll-mt-24 text-left">
          
          {/* Tab Selector Buttons */}
          <div className="flex items-center justify-start sm:justify-center gap-1.5 p-1.5 bg-[#F1F1EF] rounded-xl border border-[#E8E7E4] overflow-x-auto no-scrollbar mb-4">
            <button
              onClick={() => setActiveTab("audit")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                activeTab === "audit"
                  ? "bg-white text-[#191919] shadow-[0_1px_3px_rgba(0,0,0,0.06)] font-semibold"
                  : "text-[#6B6B6B] hover:text-[#191919] hover:bg-white/50"
              }`}
            >
              <FileText className={`w-4 h-4 ${activeTab === "audit" ? "text-[#EE1122]" : "text-[#787774]"}`} />
              <span>Packaging Audit</span>
            </button>

            <button
              onClick={() => setActiveTab("simulator")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                activeTab === "simulator"
                  ? "bg-white text-[#191919] shadow-[0_1px_3px_rgba(0,0,0,0.06)] font-semibold"
                  : "text-[#6B6B6B] hover:text-[#191919] hover:bg-white/50"
              }`}
            >
              <Smartphone className={`w-4 h-4 ${activeTab === "simulator" ? "text-[#0070F3]" : "text-[#787774]"}`} />
              <span>Feed Simulator</span>
            </button>

            <button
              onClick={() => setActiveTab("synergy")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                activeTab === "synergy"
                  ? "bg-white text-[#191919] shadow-[0_1px_3px_rgba(0,0,0,0.06)] font-semibold"
                  : "text-[#6B6B6B] hover:text-[#191919] hover:bg-white/50"
              }`}
            >
              <Zap className={`w-4 h-4 ${activeTab === "synergy" ? "text-[#FF8800]" : "text-[#787774]"}`} />
              <span>Synergy Radar</span>
            </button>

            <button
              onClick={() => setActiveTab("outliers")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                activeTab === "outliers"
                  ? "bg-white text-[#191919] shadow-[0_1px_3px_rgba(0,0,0,0.06)] font-semibold"
                  : "text-[#6B6B6B] hover:text-[#191919] hover:bg-white/50"
              }`}
            >
              <TrendingUp className={`w-4 h-4 ${activeTab === "outliers" ? "text-[#107C41]" : "text-[#787774]"}`} />
              <span>Outlier Database</span>
            </button>

            <button
              onClick={() => setActiveTab("ai")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                activeTab === "ai"
                  ? "bg-white text-[#191919] shadow-[0_1px_3px_rgba(0,0,0,0.06)] font-semibold"
                  : "text-[#6B6B6B] hover:text-[#191919] hover:bg-white/50"
              }`}
            >
              <Sparkles className={`w-4 h-4 ${activeTab === "ai" ? "text-[#8A2BE2]" : "text-[#787774]"}`} />
              <span>PreYT AI</span>
            </button>
          </div>

          {/* Interactive Showcase Box (Notion Document Card) */}
          <div className="rounded-2xl border border-[#E5E5E0] bg-white shadow-[0_6px_24px_rgba(0,0,0,0.05)] overflow-hidden">
            
            {/* Window Top Bar */}
            <div className="px-5 py-3 border-b border-[#EFEFEF] bg-[#FAF9F6] flex items-center justify-between text-xs text-[#787774]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#191919] bg-[#EFEFEF] px-2 py-0.5 rounded">
                  preyt.workspace
                </span>
                <span className="text-[#D0D0CD]">/</span>
                <span className="font-medium">
                  {activeTab === "audit" && "packaging-diagnostic.doc"}
                  {activeTab === "simulator" && "feed-preview-iphone15.view"}
                  {activeTab === "synergy" && "title-thumbnail-synergy.spec"}
                  {activeTab === "outliers" && "niche-outliers.database"}
                  {activeTab === "ai" && "smart-hook-generator.ai"}
                </span>
              </div>

              {/* Sample Preset Selector */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="hidden sm:inline text-[#999999]">Sample:</span>
                <div className="flex gap-1">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPreset(p)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                        selectedPreset.id === p.id
                          ? "bg-[#191919] text-white"
                          : "bg-white border border-[#E8E7E4] text-[#4D4D4D] hover:bg-[#F0EFEA]"
                      }`}
                    >
                      {p.niche.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* TAB CONTENT 1: PACKAGING AUDIT */}
            {activeTab === "audit" && (
              <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-150">
                
                {/* Title Input Area */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[#787774]">
                      Video Title (Live Character Counter)
                    </label>
                    <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded ${
                      isTruncated ? "bg-[#FDE8E8] text-[#9B1C1C]" : "bg-[#DEF7EC] text-[#03543F]"
                    }`}>
                      {currentTitle.length} / 54 chars {isTruncated ? "(Truncated on Mobile)" : "(Mobile Safe)"}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={currentTitle}
                    onChange={(e) => setCurrentTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E7E4] text-sm text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#191919]/10 focus:border-[#191919] font-medium bg-[#FAF9F6]"
                    placeholder="Type or paste your video title..."
                  />
                  {isTruncated && (
                    <p className="mt-1.5 text-xs text-[#9B1C1C] flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>YouTube mobile feeds add '...' after char 54, cutting off: <strong className="font-mono">"{currentTitle.slice(54)}"</strong></span>
                    </p>
                  )}
                </div>

                {/* Packaging Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  
                  {/* Readiness Score Card */}
                  <div className="p-4 rounded-xl border border-[#E8E7E4] bg-[#FAF9F6] flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#787774] block">Packaging Readiness</span>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-[#191919] font-mono">{selectedPreset.readinessScore}</span>
                        <span className="text-xs text-[#787774]">/ 100</span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold font-mono ${
                        selectedPreset.readinessScore >= 80 ? "bg-[#DEF7EC] text-[#03543F]" : "bg-[#FEF08A] text-[#854D0E]"
                      }`}>
                        {selectedPreset.tier}
                      </span>
                    </div>
                  </div>

                  {/* Contrast Metric Card */}
                  <div className="p-4 rounded-xl border border-[#E8E7E4] bg-[#FAF9F6] flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#787774] block">Dark Mode Feed Contrast</span>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-[#191919] font-mono">{selectedPreset.contrastScore}%</span>
                        <span className="text-xs text-[#787774]">feed pop</span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold text-[#03543F] bg-[#DEF7EC]">
                        ✓ High Foreground Separation
                      </span>
                    </div>
                  </div>

                  {/* Safe Zone Badge Card */}
                  <div className="p-4 rounded-xl border border-[#E8E7E4] bg-[#FAF9F6] flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#787774] block">Timestamp Margin Collision</span>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-[#191919]">
                          {selectedPreset.safeZoneOk ? "Safe Zone Passed" : "Collision Detected"}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                        selectedPreset.safeZoneOk ? "bg-[#DEF7EC] text-[#03543F]" : "bg-[#FDE8E8] text-[#9B1C1C]"
                      }`}>
                        {selectedPreset.safeZoneOk ? "✓ Bottom-Right Clear" : "⚠️ Badge Covers Visual"}
                      </span>
                    </div>
                  </div>

                </div>

                {/* Diagnostic Feedback Box */}
                <div className="p-4 rounded-xl bg-[#F7F6F5] border border-[#E8E7E4] text-xs text-[#37352F] leading-relaxed flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#191919] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <div>
                    <strong className="font-semibold block text-[#191919] mb-0.5">Audit Diagnostic:</strong>
                    <span>{selectedPreset.verdict}</span>
                  </div>
                </div>

              </div>
            )}

            {/* TAB CONTENT 2: FEED SIMULATOR */}
            {activeTab === "simulator" && (
              <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-150">
                
                {/* Simulator Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFEFEF]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#787774]">Device:</span>
                    <div className="flex gap-1 bg-[#F1F1EF] p-1 rounded-lg border border-[#E8E7E4]">
                      <button
                        onClick={() => setFeedMode("mobile")}
                        className={`px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                          feedMode === "mobile" ? "bg-white text-[#191919] shadow-xs" : "text-[#787774]"
                        }`}
                      >
                        iPhone Home Feed
                      </button>
                      <button
                        onClick={() => setFeedMode("desktop")}
                        className={`px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                          feedMode === "desktop" ? "bg-white text-[#191919] shadow-xs" : "text-[#787774]"
                        }`}
                      >
                        Desktop Browse
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#4D4D4D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showCutoffOverlay}
                      onChange={(e) => setShowCutoffOverlay(e.target.checked)}
                      className="rounded border-[#E8E7E4] text-[#EE1122] focus:ring-0"
                    />
                    <span>Show 54-Char Cutoff Marker</span>
                  </label>
                </div>

                {/* Simulated Feed View (YouTube Dark UI simulation) */}
                <div className="max-w-md mx-auto rounded-2xl bg-[#0F0F0F] p-4 text-white shadow-lg">
                  <div className="text-[10px] font-mono text-neutral-400 mb-2 flex items-center justify-between">
                    <span>YouTube Mobile Feed Preview</span>
                    <span className="text-emerald-400">● 100% Native Scale</span>
                  </div>

                  {/* Thumbnail Container */}
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800">
                    <img
                      src={selectedPreset.thumbnailUrl}
                      alt="Thumbnail Preview"
                      className="w-full h-full object-cover"
                    />

                    {/* YouTube Timestamp Badge (Bottom Right) */}
                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-[11px] font-semibold font-mono text-white tracking-wide">
                      14:28
                    </div>

                    {/* Safe zone overlay if enabled */}
                    {showCutoffOverlay && (
                      <div className="absolute bottom-2 right-2 w-14 h-6 border-2 border-dashed border-red-500 bg-red-500/20 rounded pointer-events-none flex items-center justify-center">
                        <span className="text-[8px] font-bold text-white uppercase tracking-tighter">Danger</span>
                      </div>
                    )}
                  </div>

                  {/* Video Meta info */}
                  <div className="mt-3 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-neutral-800 shrink-0 overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-xs font-bold text-white">
                        YT
                      </div>
                    </div>
                    <div className="space-y-1 flex-1">
                      <h4 className="text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2">
                        {currentTitle}
                      </h4>
                      <p className="text-[11px] text-neutral-400 flex items-center gap-1">
                        <span>Creator Channel</span>
                        <span>•</span>
                        <span>128K views</span>
                        <span>•</span>
                        <span>2 days ago</span>
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* TAB CONTENT 3: SYNERGY RADAR */}
            {activeTab === "synergy" && (
              <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left Column: Title Hook */}
                  <div className="p-5 rounded-xl border border-[#E8E7E4] bg-[#FAF9F6] space-y-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#787774] block">
                      Element 1: Semantic Title Hook
                    </span>
                    <p className="text-sm font-bold text-[#191919]">
                      "{currentTitle}"
                    </p>
                    <div className="pt-2 border-t border-[#E8E7E4] text-xs text-[#5A5A5A] space-y-1.5">
                      <div className="flex justify-between">
                        <span>Curiosity Gap:</span>
                        <strong className="text-[#107C41]">High (9.2 / 10)</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Emotional Driver:</span>
                        <strong className="text-[#191919]">Fear of Failure / Caution</strong>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Visual Thumbnail Hook */}
                  <div className="p-5 rounded-xl border border-[#E8E7E4] bg-[#FAF9F6] space-y-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#787774] block">
                      Element 2: Visual Curiosity Anchor
                    </span>
                    <div className="h-18 rounded-lg overflow-hidden relative">
                      <img
                        src={selectedPreset.thumbnailUrl}
                        alt="Thumbnail sample"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="pt-2 border-t border-[#E8E7E4] text-xs text-[#5A5A5A] space-y-1.5">
                      <div className="flex justify-between">
                        <span>Visual Clutter:</span>
                        <strong className="text-[#107C41]">Minimal (Clean subject)</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Title-Text Redundancy:</span>
                        <strong className="text-[#107C41]">0% (Zero duplicate text)</strong>
                      </div>
                    </div>
                  </div>

                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-[#191919] block">Title + Thumbnail Synergy Score</span>
                    <span className="text-xs text-[#787774]">Measures whether visual elements complement the title rather than repeating it.</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold font-mono text-[#107C41]">94%</span>
                    <span className="text-[10px] block text-[#787774]">Optimal Packaging</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT 4: OUTLIER DATABASE (NOTION TABLE VIEW) */}
            {activeTab === "outliers" && (
              <div className="p-6 sm:p-8 space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between text-xs text-[#787774]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#191919]">Recent Viral Outliers in {selectedPreset.niche}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F1F1EF] text-[#4D4D4D] text-[11px] font-mono">
                      8,420 videos scanned
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5" />
                    <span>Filtered by &gt; 3x channel baseline</span>
                  </div>
                </div>

                {/* Notion Table UI */}
                <div className="overflow-x-auto border border-[#E8E7E4] rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF9F6] border-b border-[#E8E7E4] text-[#787774] font-medium">
                      <tr>
                        <th className="py-2.5 px-3">Video Title</th>
                        <th className="py-2.5 px-3">Outlier Multiplier</th>
                        <th className="py-2.5 px-3">Views</th>
                        <th className="py-2.5 px-3">Packaging Pattern</th>
                        <th className="py-2.5 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEFEF] bg-white">
                      <tr>
                        <td className="py-3 px-3 font-medium text-[#191919]">
                          I Replaced My Entire Team With 4 Local AI Models
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#DEF7EC] text-[#03543F] font-mono font-semibold">
                            7.4x Outlier
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-[#5A5A5A]">642,000</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#F1F1EF] text-[#4D4D4D]">
                            Extreme Contrast + Specific Number
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleCopy("I Replaced My Entire Team With 4 Local AI Models", "r1")}
                            className="text-[#0070F3] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === "r1" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === "r1" ? "Copied" : "Inspect"}</span>
                          </button>
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-3 font-medium text-[#191919]">
                          The Silent Death of Open Source Software
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#DEF7EC] text-[#03543F] font-mono font-semibold">
                            5.2x Outlier
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-[#5A5A5A]">410,000</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#F1F1EF] text-[#4D4D4D]">
                            Contrarian Doom Framing
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleCopy("The Silent Death of Open Source Software", "r2")}
                            className="text-[#0070F3] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === "r2" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === "r2" ? "Copied" : "Inspect"}</span>
                          </button>
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-3 font-medium text-[#191919]">
                          Don't Buy A GPU In 2026 Until You Watch This
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#DEF7EC] text-[#03543F] font-mono font-semibold">
                            4.8x Outlier
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-[#5A5A5A]">385,000</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[#F1F1EF] text-[#4D4D4D]">
                            Urgency + Buyer Hesitation
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleCopy("Don't Buy A GPU In 2026 Until You Watch This", "r3")}
                            className="text-[#0070F3] hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === "r3" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === "r3" ? "Copied" : "Inspect"}</span>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB CONTENT 5: PREYT AI */}
            {activeTab === "ai" && (
              <div className="p-6 sm:p-8 space-y-5 animate-in fade-in duration-150">
                <div className="p-4 rounded-xl bg-[#F7F6F5] border border-[#E8E7E4]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8A2BE2] mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>PreYT AI · Inline Title Optimizer</span>
                  </div>
                  <p className="text-xs text-[#5A5A5A]">
                    Trained on 500,000+ top-performing YouTube packaging variations. Generates mobile-optimized variations under 54 characters.
                  </p>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#787774] block">
                    Recommended High-CTR Variations for Current Topic:
                  </span>

                  {[
                    {
                      title: "The Quiet Reason Most Local AI Apps Die in Production",
                      chars: 52,
                      score: 93,
                      tag: "High Curiosity Angle"
                    },
                    {
                      title: "Stop Running Local LLMs Like This (Production Mistake)",
                      chars: 53,
                      score: 89,
                      tag: "Urgency / Warning"
                    },
                    {
                      title: "Why Cloud AI is Winning Over Local Deployments",
                      chars: 48,
                      score: 86,
                      tag: "Contrarian Debate"
                    }
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-[#E8E7E4] hover:border-[#191919] transition-all bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#191919]">{item.title}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#DEF7EC] text-[#03543F]">
                            {item.chars} chars
                          </span>
                        </div>
                        <span className="text-[11px] text-[#787774]">{item.tag}</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-bold text-[#107C41]">{item.score} Score</span>
                        <button
                          onClick={() => setCurrentTitle(item.title)}
                          className="px-2.5 py-1 rounded bg-[#F1F1EF] hover:bg-[#191919] hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                          Use Title
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Showcase Footer Bar */}
            <div className="px-5 py-3.5 border-t border-[#EFEFEF] bg-[#FAF9F6] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#787774]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#107C41]" />
                <span>Diagnostics run locally in your browser. Zero channel credentials stored.</span>
              </div>
              <Link
                href="/signup?intent=showcase_deep"
                className="font-medium text-[#191919] hover:underline flex items-center gap-1"
              >
                <span>Audit your own channel packaging</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>

        </div>

      </div>
    </section>
  )
}
