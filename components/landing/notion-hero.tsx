"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Play,
  CheckCircle2,
  AlertTriangle,
  Check,
  Eye,
  Sliders,
  Sparkles
} from "lucide-react"

export function NotionHero() {
  const [title, setTitle] = useState("Why 90% of Local AI Deployments Fail in Production")
  const [thumbnailUrl] = useState("https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80")
  const charLimit = 54
  const isTruncated = title.length > charLimit

  const scrollToVideo = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const el = document.getElementById("video-walkthrough")
    if (el) el.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section className="pt-16 pb-16 md:pt-24 md:pb-20 bg-white text-[#191919] overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Notion Eyebrow Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F6F5] border border-[#E8E7E4] text-xs font-medium text-[#4D4D4D] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#EE1122]" />
          <span>The Pre-Upload Packaging Workspace</span>
        </div>

        {/* Clean, Punchy Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-[#111111] leading-[1.08] max-w-4xl">
          Write better titles. <br className="hidden sm:inline" />
          Design thumbnails that convert.
        </h1>

        {/* Clear, Focused Subhead */}
        <p className="mt-6 text-lg sm:text-xl text-[#5A5A5A] max-w-2xl font-normal leading-relaxed">
          PreYT brings title character diagnostics, dark-mode thumbnail contrast checks, and mobile feed cutoffs into one clean workspace.
        </p>

        {/* High-Converting Action Row */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/signup?intent=hero_primary"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#050505] hover:bg-[#262626] active:scale-[0.98] text-white font-medium text-sm transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <span>Get PreYT free</span>
            <ArrowRight className="w-4 h-4 text-neutral-400" />
          </Link>

          <a
            href="#video-walkthrough"
            onClick={scrollToVideo}
            className="w-full sm:w-auto px-5 py-3 rounded-lg bg-white hover:bg-[#F7F6F5] text-[#2F3437] font-medium text-sm border border-[#E8E7E4] transition-colors flex items-center justify-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#191919]" />
            <span>Watch 1-min demo</span>
          </a>
        </div>

        {/* Trust Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-[#787774] font-medium">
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
            <span>Results in &lt; 2 seconds</span>
          </span>
        </div>

        {/* Interactive Hero Product Preview (Notion App Window) */}
        <div className="mt-12 w-full max-w-4xl text-left rounded-2xl border border-[#E5E5E0] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden">
          
          {/* Header Bar */}
          <div className="px-5 py-3 bg-[#FAF9F6] border-b border-[#EFEFEF] flex items-center justify-between text-xs text-[#787774]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold text-[#191919] bg-[#EFEFEF] px-2 py-0.5 rounded">
                preyt.workspace
              </span>
              <span className="text-[#D0D0CD]">/</span>
              <span className="font-medium text-[#191919]">pre-upload-audit.doc</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#107C41]" />
              <span className="text-[11px] text-[#787774] hidden sm:inline">Diagnostic Engine Ready</span>
            </div>
          </div>

          {/* Interactive Workspace Body */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Live Title Field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#787774]">
                  Draft Video Title
                </label>
                <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded ${
                  isTruncated ? "bg-[#FDE8E8] text-[#9B1C1C]" : "bg-[#DEF7EC] text-[#03543F]"
                }`}>
                  {title.length} / 54 chars {isTruncated ? "(Truncated on Mobile)" : "(Mobile Safe)"}
                </span>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E7E4] text-sm text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#191919]/10 focus:border-[#191919] font-medium bg-[#FAF9F6]"
                placeholder="Type or paste your video title..."
              />
              {isTruncated && (
                <p className="mt-1.5 text-xs text-[#9B1C1C] flex items-center gap-1 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>YouTube mobile feeds will cut off after char 54: "{title.slice(54)}"</span>
                </p>
              )}
            </div>

            {/* Split Preview Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
              
              {/* Thumbnail Container */}
              <div className="md:col-span-7">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0F0F0F] border border-[#E8E7E4]">
                  <img
                    src={thumbnailUrl}
                    alt="Packaging preview"
                    className="w-full h-full object-cover"
                  />
                  {/* YouTube Timestamp Badge */}
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-[11px] font-mono text-white font-semibold">
                    14:28
                  </div>
                  {/* Safe zone label */}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-white/90 backdrop-blur-sm text-[10px] font-semibold text-[#191919] border border-[#E8E7E4]">
                    Dark Mode Contrast: 88%
                  </div>
                </div>
              </div>

              {/* Diagnostic Scorecard */}
              <div className="md:col-span-5 space-y-3">
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4]">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#787774] block">
                    Packaging Readiness Score
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#111111] font-mono">89</span>
                    <span className="text-xs text-[#787774]">/ 100</span>
                    <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded bg-[#DEF7EC] text-[#03543F]">
                      Tier A+ (Ready)
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-[#37352F]">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#FAF9F6] border border-[#E8E7E4]">
                    <span>Mobile 54-Char Safe Zone:</span>
                    <strong className={isTruncated ? "text-[#9B1C1C]" : "text-[#107C41]"}>
                      {isTruncated ? "Truncated ⚠️" : "Passed ✓"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#FAF9F6] border border-[#E8E7E4]">
                    <span>Dark Feed Contrast:</span>
                    <strong className="text-[#107C41]">High (88%) ✓</strong>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#FAF9F6] border border-[#E8E7E4]">
                    <span>Timestamp Collision:</span>
                    <strong className="text-[#107C41]">Safe Zone Clear ✓</strong>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Footer Bar */}
          <div className="px-5 py-3 bg-[#FAF9F6] border-t border-[#EFEFEF] flex items-center justify-between text-xs text-[#787774]">
            <span>Type any title above to test character limits live.</span>
            <Link
              href="/signup?intent=hero_audit"
              className="font-medium text-[#191919] hover:underline flex items-center gap-1"
            >
              <span>Audit your full channel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </div>
    </section>
  )
}
