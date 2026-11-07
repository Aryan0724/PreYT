import React from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2 } from "lucide-react"

export function NotionBottomCta() {
  return (
    <section className="py-24 bg-white text-[#191919]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-4">
          <span>START PACKAGING SMARTER</span>
        </div>

        {/* Headline */}
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111] max-w-2xl leading-tight">
          Audit your next video packaging before you publish.
        </h2>

        {/* Subhead */}
        <p className="mt-4 text-base sm:text-lg text-[#5A5A5A] max-w-lg leading-relaxed">
          Zero login required to try. Test your title and thumbnail in under 30 seconds straight from the dashboard.
        </p>

        {/* Button */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/dashboard/analyze"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#050505] hover:bg-[#262626] active:scale-[0.98] text-white font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2 group"
          >
            <span>Start Free Audit</span>
            <span className="text-[11px] font-normal text-neutral-300 bg-neutral-800 px-2 py-0.5 rounded-md hidden sm:inline">
              Skip to Dashboard
            </span>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/tools/youtube-feed-preview"
            className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white hover:bg-[#F7F6F5] text-[#2F3437] font-medium text-sm border border-[#E8E7E4] transition-colors flex items-center justify-center gap-2"
          >
            <span>Try Feed Simulator</span>
          </Link>
        </div>

        {/* Checklist */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-[#787774] font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>No account required</span>
          </span>
          <span className="hidden sm:inline text-[#D0D0CD]">•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sub-second mobile cutoff checks</span>
          </span>
          <span className="hidden sm:inline text-[#D0D0CD]">•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Official YouTube Data API Compliant</span>
          </span>
        </div>

      </div>
    </section>
  )
}
