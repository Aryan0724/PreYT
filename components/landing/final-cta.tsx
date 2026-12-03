"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, ShieldCheck, Smartphone } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { FREE } from "@/lib/plans"

export function FinalCta() {
  return (
    <section className="py-24 md:py-32 bg-neutral-950 text-white relative overflow-hidden" id="get-started">
      {/* Background Accent Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-red-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-red-400 border border-white/15 text-xs font-mono font-bold tracking-wider uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ZERO FRICTION PRE-UPLOAD WORKFLOW</span>
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight max-w-3xl mx-auto">
          Know whether your next video is{" "}
          <span className="text-[#EE1122]">ready before you publish.</span>
        </h2>

        <p className="text-base sm:text-lg text-neutral-300 max-w-xl mx-auto font-normal leading-relaxed">
          Catch mobile 50-character cutoffs, thumbnail safe-zone conflicts, and dark-theme contrast issues in 60 seconds. {FREE.noLoginChecks} free checks without an account.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/signup?intent=final_cta"
            onClick={() => trackFunnelEvent("signup_started", { source: "final_cta_primary" })}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-98 text-white text-base font-bold shadow-xl shadow-red-600/30 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Run Free Video Audit</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/tools/youtube-feed-preview"
            className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold border border-white/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-neutral-400" />
            <span>Try Mobile Feed Previewer</span>
          </Link>
        </div>

        {/* Support & Privacy Strip */}
        <div className="pt-8 border-t border-neutral-900 flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-400 font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Official YouTube Data API Integration · Privacy First</span>
          </div>
          <span className="text-neutral-700 hidden sm:inline">•</span>
          <span>Zero YouTube login credentials required</span>
          <span className="text-neutral-700 hidden sm:inline">•</span>
          <span>Cancel or delete data anytime</span>
        </div>
      </div>
    </section>
  )
}
