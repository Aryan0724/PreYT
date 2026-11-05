"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  Smartphone,
  Eye,
  TrendingUp,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Check,
  Copy
} from "lucide-react"

export function NotionSpotlights() {
  const [activeTab, setActiveTab] = useState<"mobile" | "desktop">("mobile")
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="bg-white text-[#191919]">
      
      {/* ==================================================================== */}
      {/* SPOTLIGHT 1: PRE-UPLOAD AUDIT (Text Left, Visual Right)              */}
      {/* ==================================================================== */}
      <section className="py-20 border-b border-[#E8E7E4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            {/* Copy (Left) */}
            <div className="md:col-span-5 space-y-4 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D]">
                <span>PRE-UPLOAD AUDIT</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
                Stop guessing if your packaging works.
              </h2>
              
              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                Paste your draft title and upload your thumbnail. In under two seconds, PreYT scores your packaging readiness against hundreds of thousands of high-CTR videos in your niche.
              </p>

              <div className="pt-2 space-y-2 text-xs text-[#37352F]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                  <span>Instant Title Length &amp; Mobile Cutoff Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                  <span>YouTube Dark Theme Edge Contrast Scorer</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                  <span>Timestamp Safe Margin Collision Protection</span>
                </div>
              </div>

              <div className="pt-3">
                <Link
                  href="/signup?intent=spotlight_audit"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191919] hover:underline"
                >
                  <span>Try a pre-upload audit free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Visual (Right) */}
            <div className="md:col-span-7">
              <div className="p-6 rounded-2xl border border-[#E5E5E0] bg-[#FAF9F6] shadow-[0_4px_20px_rgba(0,0,0,0.04)] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E7E4] text-xs text-[#787774]">
                  <span className="font-semibold text-[#191919]">Audit Diagnostic Results</span>
                  <span className="font-mono text-emerald-700 bg-[#DEF7EC] px-2 py-0.5 rounded font-bold">
                    89 / 100 · Tier A
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-white border border-[#E8E7E4]">
                    <span className="text-[11px] text-[#787774] block">Evaluated Title (51 characters)</span>
                    <p className="text-xs font-semibold text-[#191919] mt-0.5">
                      Why 90% of Local AI Deployments Fail in Production
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-white border border-[#E8E7E4]">
                      <span className="text-[11px] text-[#787774] block">Mobile Cutoff Limit</span>
                      <strong className="text-emerald-700 block mt-0.5">51 / 54 Chars (Safe)</strong>
                    </div>
                    <div className="p-3 rounded-lg bg-white border border-[#E8E7E4]">
                      <span className="text-[11px] text-[#787774] block">Dark Mode Contrast</span>
                      <strong className="text-emerald-700 block mt-0.5">88% Feed Separation</strong>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[#EBF5EE] border border-[#C3E6CB] text-xs text-[#1E7E34] flex items-start gap-2">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    <span><strong>High packaging confidence:</strong> Title fits completely without ellipsis cutoff on mobile apps. Thumbnail has strong rim lighting against dark backgrounds.</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SPOTLIGHT 2: MOBILE CUTOFF SIMULATOR (Visual Left, Text Right)       */}
      {/* ==================================================================== */}
      <section className="py-20 border-b border-[#E8E7E4] bg-[#FAF9F6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            {/* Visual (Left) */}
            <div className="md:col-span-7 order-2 md:order-1">
              <div className="max-w-md mx-auto rounded-2xl bg-[#0F0F0F] p-4 text-white shadow-xl border border-neutral-800">
                <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-3 pb-2 border-b border-neutral-800">
                  <span className="font-semibold text-white">YouTube Mobile Feed Simulation</span>
                  <span className="text-red-400 font-mono text-[10px]">iPhone 15 Scale</span>
                </div>

                <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800">
                  <img
                    src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80"
                    alt="Video thumbnail"
                    className="w-full h-full object-cover"
                  />
                  {/* YouTube timestamp badge */}
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/90 text-[10px] font-mono text-white font-semibold">
                    14:28
                  </div>
                  {/* Cutoff highlight */}
                  <div className="absolute bottom-2 right-2 w-14 h-6 border-2 border-dashed border-red-500 bg-red-500/20 rounded pointer-events-none flex items-center justify-center">
                    <span className="text-[7.5px] font-bold text-white uppercase">Safe Margin</span>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 shrink-0 flex items-center justify-center text-xs font-bold text-white">
                    YT
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold text-white leading-snug">
                      Why 90% of Local AI Deployments Fail in Production
                    </h4>
                    <p className="text-[10px] text-neutral-400">
                      Engineering Hub • 142K views • 2 days ago
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-neutral-800 flex items-center justify-between text-[11px]">
                  <span className="text-emerald-400 font-mono">✓ 51 characters (Zero Ellipses)</span>
                  <span className="text-neutral-400 text-[10px]">100% visible on mobile</span>
                </div>
              </div>
            </div>

            {/* Copy (Right) */}
            <div className="md:col-span-5 order-1 md:order-2 space-y-4 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D]">
                <span>MOBILE SAFE ZONE</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
                Never lose the click to mobile ellipses.
              </h2>
              
              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                Over 75% of YouTube impressions happen on mobile screens. If your title exceeds 54 characters, YouTube ruthlessly adds ellipses (...) and cuts off your hook.
              </p>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                PreYT shows you the exact pixel cutoff before you upload, ensuring your high-curiosity keywords are always front-loaded and visible.
              </p>

              <div className="pt-3">
                <Link
                  href="/tools/youtube-feed-preview"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191919] hover:underline"
                >
                  <span>Launch full feed previewer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SPOTLIGHT 3: DARK MODE CONTRAST (Text Left, Visual Right)            */}
      {/* ==================================================================== */}
      <section className="py-20 border-b border-[#E8E7E4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            {/* Copy (Left) */}
            <div className="md:col-span-5 space-y-4 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D]">
                <span>DARK THEME CONTRAST</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
                Make your thumbnail pop off dark feeds.
              </h2>
              
              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                85%+ of YouTube app sessions are viewed in Dark Mode. Muddy, low-contrast thumbnails that look fine on a white Photoshop canvas disappear into the pitch-black feed.
              </p>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                PreYT measures true luminance delta against #0F0F0F, checking edge rim lighting and subject contrast before you spend hours filming.
              </p>

              <div className="pt-3">
                <Link
                  href="/signup?intent=spotlight_contrast"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191919] hover:underline"
                >
                  <span>Test your thumbnail contrast</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Visual (Right) */}
            <div className="md:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Low Contrast Card */}
                <div className="p-4 rounded-xl bg-[#0F0F0F] border border-neutral-800 text-white space-y-2.5">
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 inline-block">
                    48% Contrast (Muddy)
                  </span>
                  <div className="aspect-video rounded-lg overflow-hidden bg-neutral-900 border border-neutral-800">
                    <img
                      src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=70"
                      alt="Muddy thumbnail"
                      className="w-full h-full object-cover filter contrast-75 brightness-75"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-snug">
                    Dark edges bleed into YouTube dark background. Subject lacks separation.
                  </p>
                </div>

                {/* High Contrast Card */}
                <div className="p-4 rounded-xl bg-[#0F0F0F] border border-neutral-800 text-white space-y-2.5">
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 inline-block">
                    88% Contrast (Optimal Pop)
                  </span>
                  <div className="aspect-video rounded-lg overflow-hidden bg-neutral-900 border border-neutral-800">
                    <img
                      src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=70"
                      alt="Optimal thumbnail"
                      className="w-full h-full object-cover filter contrast-125"
                    />
                  </div>
                  <p className="text-[11px] text-emerald-300 leading-snug">
                    Crisp rim lighting and distinct color temperature jump out on mobile.
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SPOTLIGHT 4: OUTLIER DATABASE (Visual Left, Text Right)              */}
      {/* ==================================================================== */}
      <section className="py-20 border-b border-[#E8E7E4] bg-[#FAF9F6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            
            {/* Visual (Left) - Notion Database View */}
            <div className="md:col-span-7 order-2 md:order-1">
              <div className="rounded-xl border border-[#E8E7E4] bg-white shadow-md overflow-hidden text-xs">
                <div className="px-4 py-2.5 bg-[#FAF9F6] border-b border-[#E8E7E4] flex items-center justify-between text-[#787774]">
                  <span className="font-semibold text-[#191919]">Viral Outliers · Tech &amp; AI</span>
                  <span className="font-mono text-[11px]">8,420 Scanned</span>
                </div>

                <div className="divide-y divide-[#EFEFEF]">
                  {[
                    {
                      id: "o1",
                      title: "I Replaced My Entire Team With 4 Local AI Models",
                      mult: "7.4x",
                      views: "642K",
                      hook: "Extreme Contrast + Number"
                    },
                    {
                      id: "o2",
                      title: "The Silent Death of Open Source Software",
                      mult: "5.2x",
                      views: "410K",
                      hook: "Contrarian Doom Angle"
                    },
                    {
                      id: "o3",
                      title: "Don't Buy A GPU In 2026 Until You Watch This",
                      mult: "4.8x",
                      views: "385K",
                      hook: "Urgency + Buyer Hesitation"
                    }
                  ].map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between gap-3 hover:bg-[#FAF9F6] transition-colors">
                      <div className="space-y-0.5">
                        <p className="font-medium text-[#191919] text-xs">{item.title}</p>
                        <div className="flex items-center gap-2 text-[11px] text-[#787774]">
                          <span className="px-1.5 py-0.2 rounded bg-[#DEF7EC] text-[#03543F] font-mono font-bold text-[10px]">
                            {item.mult} Outlier
                          </span>
                          <span>•</span>
                          <span className="font-mono">{item.views} views</span>
                          <span>•</span>
                          <span>{item.hook}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleCopy(item.title, item.id)}
                        className="px-2.5 py-1 rounded bg-[#F1F1EF] hover:bg-[#191919] hover:text-white text-[11px] font-medium transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                      >
                        {copiedId === item.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Copy (Right) */}
            <div className="md:col-span-5 order-1 md:order-2 space-y-4 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D]">
                <span>OUTLIER INTELLIGENCE</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
                Steal what’s working in your niche right now.
              </h2>
              
              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                Scan thousands of breakout videos performing 3x to 10x above channel baselines. Discover the exact curiosity gaps, title lengths, and visual formats winning right now.
              </p>

              <div className="pt-3">
                <Link
                  href="/signup?intent=spotlight_outliers"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191919] hover:underline"
                >
                  <span>Explore outlier database</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  )
}
