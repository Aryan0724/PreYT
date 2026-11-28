"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, CheckCircle2, ShieldCheck, Play, ArrowDown, ChevronRight, Layers } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"

export function Hero() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    trackFunnelEvent("landing_page_view", { source: "hero" })
  }, [])

  const handleHeroCta = () => {
    trackFunnelEvent("hero_cta_clicked", {
      cta: "Try Your First Audit",
      source: "hero_primary"
    })
  }

  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const target = document.getElementById("demo") || document.getElementById("how-it-works")
    if (target) {
      target.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 z-10 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Value Proposition Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/10 text-red-500 text-xs font-semibold uppercase tracking-wider border border-red-500/30 backdrop-blur-md mb-6 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-red-500" />
          <span>Pre-Upload YouTube Packaging Assistant</span>
        </div>

        {/* Primary Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.12] max-w-4xl">
          Know whether your YouTube packaging is{" "}
          <span className="text-[#EE1122]">ready before you publish.</span>
        </h1>

        {/* Supporting Text */}
        <p className="mt-6 text-base sm:text-lg md:text-xl text-neutral-300 max-w-2xl font-normal leading-relaxed">
          Analyze your video titles and thumbnails, discover content opportunities, and make smarter publishing decisions with AI-powered YouTube intelligence.
        </p>

        {/* Primary & Secondary Dual CTAs */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <Link
            href="/signup?intent=first_audit"
            onClick={handleHeroCta}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-98 text-white font-bold text-base shadow-xl shadow-red-600/25 transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer group"
          >
            <span>Try Your First Audit</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <a
            href="#demo"
            onClick={handleExploreClick}
            className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/20 backdrop-blur-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Explore How It Works</span>
            <ArrowDown className="w-4 h-4 text-neutral-400" />
          </a>
        </div>

        {/* Credibility & Guarantee Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-y-2 gap-x-5 text-xs text-neutral-400 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Instant access · No card required</span>
          </span>
          <span className="hidden sm:inline text-neutral-600">•</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Zero channel permissions required</span>
          </span>
          <span className="hidden sm:inline text-neutral-600">•</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Official YouTube Data API Compliant</span>
          </span>
        </div>

        {/* Hero Visual Anchor: Actual PreYT Packaging Verdict Preview */}
        <div className="mt-12 w-full max-w-4xl relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-red-600/30 via-red-500/10 to-amber-500/20 rounded-2xl blur-xl opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
          
          <div className="relative rounded-2xl bg-neutral-900/90 border border-neutral-800 backdrop-blur-xl p-4 sm:p-6 text-left shadow-2xl">
            {/* Window bar */}
            <div className="flex items-center justify-between pb-4 border-b border-neutral-800 text-xs text-neutral-400 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-neutral-500 hidden sm:inline">PreYT Intelligence Engine · Diagnostic Preview</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 text-[11px] font-bold">
                Live Analysis Studio
              </span>
            </div>

            {/* Verdict Snapshot */}
            <div className="pt-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-8 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider">
                    EVALUATED PACKAGING
                  </span>
                  <span className="text-neutral-500 text-xs">•</span>
                  <span className="text-xs text-neutral-400 font-mono">Niche: Software &amp; Tech</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  Why 90% of Local AI Deployments Fail in Production
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded">
                    ✓ 51 Chars (Mobile Safe)
                  </span>
                  <span className="text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded">
                    ✓ 84% Dark Feed Contrast
                  </span>
                  <span className="text-amber-400 bg-amber-950/60 border border-amber-800/80 px-2 py-0.5 rounded">
                    ⚡ Front-loaded Tension
                  </span>
                </div>
              </div>

              <div className="md:col-span-4 flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-neutral-800 pt-3 md:pt-0 md:pl-5">
                <div className="text-left md:text-right">
                  <span className="text-[10px] font-mono font-bold text-neutral-400 block uppercase">
                    Readiness Score
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-3xl sm:text-4xl font-black text-white font-mono">87</span>
                    <span className="text-xs text-neutral-500 font-mono">/ 100</span>
                    <span className="ml-1 text-[11px] font-bold font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                      TIER A+
                    </span>
                  </div>
                </div>

                <a
                  href="#demo"
                  onClick={handleExploreClick}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <span>Test Your Own Title</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
