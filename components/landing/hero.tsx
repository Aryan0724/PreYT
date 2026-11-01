"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, Smartphone, CheckCircle2, Play, Flame, Zap } from "lucide-react"

const LINES = [
  "Get more clicks on every video",
  "you publish."
]

const SAMPLE_DEMOS = [
  {
    id: "tech_docker",
    label: "Tech & Coding",
    title: "Why 90% of Local AI Deployments Fail in Production",
    score: 84,
    tier: "Tier A",
    ctr: "8.4% – 11.2%",
    risk: "Low Risk",
    thumbnailText: "LOCAL AI IN PROD"
  },
  {
    id: "finance_cloud",
    label: "SaaS & Finance",
    title: "The $0 Cloud Architecture Powering My Startup in 2026",
    score: 89,
    tier: "Tier S",
    ctr: "9.6% – 12.8%",
    risk: "High Velocity",
    thumbnailText: "$0 CLOUD STACK"
  },
  {
    id: "doc_media",
    label: "Documentary",
    title: "How Netflix Accidentally Destroyed Traditional Cable TV",
    score: 91,
    tier: "Tier S",
    ctr: "10.2% – 13.5%",
    risk: "Viral Hook",
    thumbnailText: "THE END OF CABLE"
  }
]

export function Hero() {
  const [displayedChars, setDisplayedChars] = useState<number[]>([
    LINES[0].length,
    LINES[1].length
  ])
  const [showChips, setShowChips] = useState(true)
  const [selectedDemo, setSelectedDemo] = useState(0)

  // Smooth typewriter reveal on load
  useEffect(() => {
    setDisplayedChars([0, 0])
    setShowChips(false)

    let lineIdx = 0
    let charIdx = 0

    const interval = setInterval(() => {
      if (lineIdx < LINES.length) {
        if (charIdx <= LINES[lineIdx].length) {
          setDisplayedChars((prev) => {
            const next = [...prev]
            next[lineIdx] = charIdx
            return next
          })
          charIdx++
        } else {
          lineIdx++
          charIdx = 0
        }
      } else {
        setShowChips(true)
        clearInterval(interval)
      }
    }, 24)

    return () => clearInterval(interval)
  }, [])

  const currentDemo = SAMPLE_DEMOS[selectedDemo]

  return (
    <section className="landing-col pt-12 pb-16 md:pt-18 md:pb-24 relative z-10">
      {/* Product-Led Announcement Badge */}
      <div
        className={`mb-6 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/10 text-white text-xs font-semibold uppercase tracking-wider border border-red-500/30 backdrop-blur-md transition-all duration-700 ${
          showChips ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <Sparkles className="w-3.5 h-3.5 text-red-500" />
        <span>Try 1-Click Interactive Demo · Zero Signup Required</span>
      </div>

      {/* Terms.so Stacked Typewriter Headline */}
      <h1
        className="landing-headline min-h-[120px] sm:min-h-[160px] md:min-h-[190px] max-w-4xl"
        aria-label="Get more clicks on every video you publish."
      >
        <span className="landing-headline-line landing-headline-dark">
          <span>{LINES[0].slice(0, displayedChars[0])}</span>
          {displayedChars[0] < LINES[0].length && (
            <span className="inline-block w-0.5 h-8 sm:h-11 md:h-14 bg-white ml-1 animate-pulse align-middle" />
          )}
        </span>
        <span className="landing-headline-line text-[#EE1122]">
          <span>{LINES[1].slice(0, displayedChars[1])}</span>
          {displayedChars[0] >= LINES[0].length && (
            <span
              className={`inline-block w-0.5 h-8 sm:h-11 md:h-14 bg-[#EE1122] ml-1 animate-pulse align-middle transition-opacity duration-500 ${
                showChips ? "opacity-0" : "opacity-100"
              }`}
            />
          )}
        </span>
      </h1>

      {/* Benefit-driven Subhead */}
      <p
        className={`mt-6 text-base sm:text-lg md:text-xl text-white/95 max-w-2xl font-normal leading-relaxed drop-shadow-xs transition-all duration-700 ${
          showChips ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        Test your title cutoffs, thumbnail dark-mode contrast, and 30-second transcript hook on real mobile feeds before you film. Eliminate scroll drop-off in seconds.
      </p>

      {/* Dual High-Converting CTAs (Value-First PLG Model) */}
      <div
        className={`mt-8 md:mt-10 flex flex-wrap items-center gap-3.5 transition-all duration-700 ${
          showChips ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        {/* Primary Action */}
        <Link
          href="/dashboard/analyze"
          className="action-button action-button--hero-solid px-8 py-4 text-base font-bold shadow-lg hover:scale-102 active:scale-98 transition-transform inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Audit Your Video Package Free</span>
          <ArrowRight className="w-4 h-4 ml-0.5" />
        </Link>

        {/* 1-Click Sample Demo (Zero Signup Friction) */}
        <Link
          href={`/dashboard/analyze?sample=${currentDemo.id}`}
          className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm border border-white/20 backdrop-blur-md transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span>Try Live Sample Demo</span>
        </Link>

        {/* Simulator Shortcut */}
        <Link
          href="/tools/youtube-feed-preview"
          className="px-4 py-4 rounded-xl text-white/80 hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
        >
          <Smartphone className="w-3.5 h-3.5 text-neutral-400" />
          <span>Mobile Simulator</span>
        </Link>
      </div>

      {/* Trust & Guarantee Line */}
      <div
        className={`mt-6 flex flex-wrap items-center gap-3 text-xs text-white/90 font-medium drop-shadow-xs transition-all duration-700 ${
          showChips ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Instant access · No credit card</span>
        </span>
        <span className="text-white/40">•</span>
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>No channel connection needed for audits</span>
        </span>
        <span className="text-white/40">•</span>
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Official YouTube API Compliant</span>
        </span>
      </div>

      {/* INTERACTIVE SAMPLE-FIRST PREVIEW CARD (Eliminates Homepage Dead Clicks & Shows Immediate Value) */}
      <div
        className={`mt-10 max-w-3xl w-full rounded-2xl bg-white/95 backdrop-blur-xl border border-white/20 p-5 sm:p-6 text-neutral-900 shadow-2xl transition-all duration-700 ${
          showChips ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 font-mono">
              Interactive Sample Preview:
            </span>
          </div>
          {/* Sample Niche Picker */}
          <div className="flex items-center gap-1.5">
            {SAMPLE_DEMOS.map((d, idx) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDemo(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedDemo === idx
                    ? "bg-red-600 text-white shadow-2xs font-bold"
                    : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Output Simulation with 1-Click Drilldown */}
        <div className="pt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 space-y-2">
            <span className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest block">
              Draft Title &amp; Topic Evaluated
            </span>
            <h4 className="text-sm sm:text-base font-bold text-neutral-950 leading-snug">
              {currentDemo.title}
            </h4>
            <div className="flex items-center gap-3 text-xs font-mono text-neutral-500">
              <span>Predicted CTR: <strong className="text-neutral-900">{currentDemo.ctr}</strong></span>
              <span>•</span>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {currentDemo.risk}
              </span>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-row md:flex-col items-center md:items-end justify-between gap-2 border-t md:border-t-0 md:border-l border-neutral-100 pt-3 md:pt-0 md:pl-4">
            <div className="text-left md:text-right">
              <span className="text-[10px] font-mono text-neutral-400 font-bold block">PACKAGE SCORE</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black text-neutral-950 font-mono">
                  {currentDemo.score}
                </span>
                <span className="text-xs font-bold text-neutral-400 font-mono">/ 100</span>
                <span className="ml-1 text-[10px] font-bold font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  {currentDemo.tier}
                </span>
              </div>
            </div>

            <Link
              href={`/dashboard/analyze?sample=${currentDemo.id}`}
              className="px-4 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <span>Inspect Full Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
