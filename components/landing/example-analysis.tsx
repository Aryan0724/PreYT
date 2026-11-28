"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, AlertTriangle, Sparkles, Smartphone, Eye, ShieldCheck, Zap } from "lucide-react"

export function ExampleAnalysis() {
  const [activeTab, setActiveTab] = useState<"before" | "after">("after")

  return (
    <section className="py-20 md:py-28 bg-white border-b border-neutral-200" id="case-study">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ILLUSTRATIVE PACKAGING AUDIT</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-neutral-950 leading-[1.12]">
            See the exact difference <br />
            <span className="text-[#EE1122]">a PreYT audit makes.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 font-normal leading-relaxed">
            Here is a side-by-side breakdown of an actual packaging audit, showing what PreYT flags and the specific improvements recommended before filming:
          </p>

          {/* Toggle Button */}
          <div className="inline-flex p-1.5 rounded-2xl bg-neutral-100 border border-neutral-200">
            <button
              type="button"
              onClick={() => setActiveTab("before")}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "before"
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Draft Packaging (Before)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("after")}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "after"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              PreYT Optimized (After)
            </button>
          </div>
        </div>

        {/* Side-by-Side Comparison Container */}
        <div className="p-8 sm:p-12 rounded-3xl bg-neutral-50 border border-neutral-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Visual Mockup (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative rounded-2xl overflow-hidden aspect-video border border-neutral-300 bg-neutral-950 shadow-md">
              <img
                src={
                  activeTab === "before"
                    ? "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1280&q=80"
                    : "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80"
                }
                alt="Audit Comparison Thumbnail"
                className="w-full h-full object-cover"
              />

              {/* YouTube Duration Clock Badge Simulation */}
              <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/85 text-white font-mono text-xs font-bold tracking-tight border border-white/20 shadow-md flex items-center gap-1.5">
                <span>16:42</span>
                {activeTab === "before" && (
                  <span className="text-[9px] bg-red-600 text-white px-1 py-0.2 rounded font-sans uppercase">
                    Overlap
                  </span>
                )}
              </div>

              {/* Status Ribbon */}
              <div
                className={`absolute top-3 left-3 px-3 py-1 rounded-md text-xs font-mono font-bold uppercase tracking-wider ${
                  activeTab === "before"
                    ? "bg-red-600 text-white shadow-md"
                    : "bg-emerald-600 text-white shadow-md"
                }`}
              >
                {activeTab === "before" ? "Score: 58 / 100 (Needs Work)" : "Score: 88 / 100 (Passes Audit)"}
              </div>
            </div>

            {/* Simulated Title Viewport */}
            <div className="p-4 rounded-xl bg-white border border-neutral-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
                <span>MOBILE FEED PREVIEW</span>
                <span className={activeTab === "before" ? "text-amber-600 font-bold" : "text-emerald-600 font-bold"}>
                  {activeTab === "before" ? "63 Characters (Truncated)" : "51 Characters (Mobile Safe)"}
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-neutral-950">
                {activeTab === "before" ? (
                  <span>
                    How I Built a Profitable Micro SaaS in 7 Days and Here&apos;s...{" "}
                    <span className="text-red-500 font-normal">[CUT OFF]</span>
                  </span>
                ) : (
                  <span>How I Built a Profitable SaaS in 7 Days (Zero Code)</span>
                )}
              </p>
            </div>
          </div>

          {/* Right Column: Diagnostic Breakdown (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            
            {activeTab === "before" ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider block">
                    DIAGNOSTIC REPORT · 3 BOTTLENECKS FOUND
                  </span>
                  <h3 className="text-xl font-bold text-neutral-950">
                    Draft Packaging Bottlenecks
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-red-600">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>1. Mobile Title Ellipsis Cutoff (63 Chars)</span>
                    </div>
                    <p className="text-neutral-600 pl-5">
                      The core outcome (&apos;Here&apos;s What Happened&apos;) is pushed past character 54, cutting off the climax on mobile browsing feeds.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-red-600">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>2. Visual Redundancy (Zero Tension)</span>
                    </div>
                    <p className="text-neutral-600 pl-5">
                      Thumbnail text says &apos;MICRO SAAS IN 7 DAYS&apos;, repeating the title verbatim instead of creating an unresolved question.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-red-600">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>3. Duration Badge Collision</span>
                    </div>
                    <p className="text-neutral-600 pl-5">
                      The primary revenue graph in the bottom right corner is covered by YouTube&apos;s &apos;16:42&apos; timestamp badge.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("after")}
                  className="px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-2"
                >
                  <span>See PreYT Recommended Fix</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-emerald-600 uppercase tracking-wider block">
                    OPTIMIZED PACKAGING · READY TO PUBLISH
                  </span>
                  <h3 className="text-xl font-bold text-neutral-950">
                    PreYT Applied Adjustments
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>1. Front-Loaded Hook (51 Chars Safe)</span>
                    </div>
                    <p className="text-neutral-600 pl-5">
                      Title shortened to 51 characters with &apos;(Zero Code)&apos; added as the curiosity multiplier. 100% visible on iPhone feeds.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>2. Semantic Synergy Created</span>
                    </div>
                    <p className="text-neutral-600 pl-5">
                      Thumbnail now displays the revenue proof visual, while the title delivers the &apos;How I Built&apos; story angle.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-neutral-200 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>3. Safe Zone 100% Clear</span>
                    </div>
                    <p className="text-neutral-600 pl-5">
                      Critical graphics moved to upper-left third. Timestamp safe-zone obstruction completely resolved.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/signup?intent=case_study"
                    className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors shadow-sm"
                  >
                    <span>Run Your Video Through This Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </section>
  )
}
