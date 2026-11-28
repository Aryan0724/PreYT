"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2 } from "lucide-react"

export function NotionCta() {
  return (
    <section className="py-20 bg-[#FAF9F6] border-t border-[#E8E7E4] text-[#191919]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] max-w-xl mx-auto">
          Audit your next video packaging before you press publish.
        </h2>

        <p className="mt-4 text-base text-[#5A5A5A] max-w-lg mx-auto leading-relaxed">
          Join thousands of creators testing their titles and thumbnails in real mobile feed conditions.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/signup?intent=final_cta"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#050505] hover:bg-[#262626] active:scale-[0.98] text-white font-medium text-sm transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <span>Get PreYT free</span>
            <ArrowRight className="w-4 h-4 text-neutral-400" />
          </Link>

          <Link
            href="/tools/youtube-feed-preview"
            className="w-full sm:w-auto px-5 py-3 rounded-lg bg-white hover:bg-[#F0EFEA] text-[#2F3437] font-medium text-sm border border-[#E8E7E4] transition-colors flex items-center justify-center gap-2"
          >
            <span>Test Feed Simulator</span>
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-[#787774]">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#107C41]" />
            <span>Instant setup</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#107C41]" />
            <span>No card required</span>
          </span>
        </div>

      </div>
    </section>
  )
}
