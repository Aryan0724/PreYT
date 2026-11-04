"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, Check, X, TrendingUp } from "lucide-react"

export function NotionCaseStudy() {
  return (
    <section className="py-20 bg-white text-[#191919]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-2xl text-left mb-12">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-3">
            <span>Real Teardown</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            Small packaging tweaks. Exponential difference.
          </h2>
          <p className="mt-3 text-base text-[#5A5A5A] leading-relaxed">
            See how fixing the mobile cutoff and improving thumbnail contrast turned a stagnant video into a niche breakout.
          </p>
        </div>

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          
          {/* Card A: BEFORE PREYT (The Common Traps) */}
          <div className="p-6 rounded-2xl border border-[#FDE8E8] bg-[#FDF8F8] flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[#FDE8E8] text-[#9B1C1C]">
                  BEFORE PREYT
                </span>
                <span className="text-xs font-mono font-bold text-[#9B1C1C]">Readiness: 56 / 100</span>
              </div>

              {/* Bad Video Mockup */}
              <div className="rounded-xl overflow-hidden border border-[#FDE8E8] bg-[#0F0F0F] p-3 text-white">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-neutral-800">
                  <img
                    src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=70"
                    alt="Before thumbnail"
                    className="w-full h-full object-cover filter contrast-75 brightness-75"
                  />
                  {/* Obscured text */}
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/90 text-[10px] font-mono text-white">
                    18:42
                  </div>
                  <div className="absolute bottom-2 right-12 px-1 text-[10px] bg-red-600/80 text-white font-bold">
                    [Key Diagram Blocked]
                  </div>
                </div>

                <div className="mt-2.5">
                  <p className="text-xs font-medium text-neutral-300">
                    A Comprehensive Guide to Self Hosting Everything on Your Own Local...
                  </p>
                  <p className="text-[10px] text-neutral-500 mt-1">
                    73 characters · Hook truncated on mobile feed
                  </p>
                </div>
              </div>

              {/* What went wrong checklist */}
              <div className="space-y-2 text-xs text-[#787774] pt-2">
                <div className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#9B1C1C] shrink-0 mt-0.5" />
                  <span><strong>73 Characters:</strong> Core benefit cut off after "Local..." on iPhone feeds.</span>
                </div>
                <div className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#9B1C1C] shrink-0 mt-0.5" />
                  <span><strong>Low Feed Contrast:</strong> Gray background blends into YouTube dark mode.</span>
                </div>
                <div className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#9B1C1C] shrink-0 mt-0.5" />
                  <span><strong>Timestamp Collision:</strong> Duration badge covers crucial server diagram.</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#FDE8E8] text-xs text-[#9B1C1C] font-medium">
              Result: 1.8% CTR (Died in Browse Features)
            </div>
          </div>

          {/* Card B: AFTER PREYT (Optimized & Ready) */}
          <div className="p-6 rounded-2xl border border-[#DEF7EC] bg-[#F7FDF9] flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[#DEF7EC] text-[#03543F]">
                  AFTER PREYT AUDIT
                </span>
                <span className="text-xs font-mono font-bold text-[#03543F]">Readiness: 94 / 100</span>
              </div>

              {/* Good Video Mockup */}
              <div className="rounded-xl overflow-hidden border border-[#DEF7EC] bg-[#0F0F0F] p-3 text-white">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-neutral-800">
                  <img
                    src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=70"
                    alt="After thumbnail"
                    className="w-full h-full object-cover filter contrast-125"
                  />
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/90 text-[10px] font-mono text-white">
                    18:42
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-400 text-black text-[10px] font-bold">
                    Safe Margin Clear
                  </div>
                </div>

                <div className="mt-2.5">
                  <p className="text-xs font-semibold text-white">
                    Why 90% of Local AI Setups Fail in Production
                  </p>
                  <p className="text-[10px] text-emerald-400 mt-1">
                    48 characters · 100% visible on all mobile screens
                  </p>
                </div>
              </div>

              {/* What was fixed */}
              <div className="space-y-2 text-xs text-[#37352F] pt-2">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                  <span><strong>48 Characters:</strong> Front-loaded tension with zero ellipsis cutoff.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                  <span><strong>High Rim Contrast:</strong> Crisp edge highlights pop against YouTube dark mode.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                  <span><strong>Safe Zone Respected:</strong> Critical subject centered with zero badge overlap.</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#DEF7EC] text-xs text-[#03543F] font-semibold flex items-center justify-between">
              <span>Result: 8.4% CTR (4.6x browse view surge)</span>
              <TrendingUp className="w-4 h-4 text-[#107C41]" />
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
