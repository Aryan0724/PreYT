"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Activity
} from "lucide-react"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"

interface DemoPipeline {
  title: string
  tokens: { text: string; role: string; score: string; type: "tension" | "subject" | "hook" | "safe" }[]
  length: number
  safeLength: boolean
  luminanceDelta: number
  dangerZoneOverlap: number
  readinessScore: number
  tier: string
  pattern: string
}

const ROTATING_WORDS = ["precision.", "analysis.", "intelligence.", "confidence."]

const DEMO_PIPELINES: DemoPipeline[] = [
  {
    title: "Why 90% of Local AI Setups Fail in Production",
    tokens: [
      { text: "Why 90%", role: "Curiosity Anchor", score: "+0.24", type: "tension" },
      { text: "of Local AI Setups", role: "Core Subject Noun", score: "+0.15", type: "subject" },
      { text: "Fail in Production", role: "Risk / Payoff Loop", score: "+0.28", type: "hook" }
    ],
    length: 48,
    safeLength: true,
    luminanceDelta: 88,
    dangerZoneOverlap: 0.0,
    readinessScore: 92,
    tier: "Tier A+ (Optimal)",
    pattern: "Contrarian Warning"
  },
  {
    title: "The Silent Death of Open Source Software (2026)",
    tokens: [
      { text: "The Silent Death", role: "High-Intensity Hook", score: "+0.31", type: "tension" },
      { text: "of Open Source", role: "Category Noun", score: "+0.12", type: "subject" },
      { text: "Software (2026)", role: "Freshness Anchor", score: "+0.18", type: "hook" }
    ],
    length: 49,
    safeLength: true,
    luminanceDelta: 84,
    dangerZoneOverlap: 0.0,
    readinessScore: 89,
    tier: "Tier A (High)",
    pattern: "Revelation Narrative"
  },
  {
    title: "Stop Building RAG Pipelines Like This Mistake",
    tokens: [
      { text: "Stop Building", role: "Urgent Command", score: "+0.26", type: "tension" },
      { text: "RAG Pipelines", role: "Technical Entity", score: "+0.16", type: "subject" },
      { text: "Like This Mistake", role: "Payoff Withheld", score: "+0.29", type: "hook" }
    ],
    length: 45,
    safeLength: true,
    luminanceDelta: 91,
    dangerZoneOverlap: 0.0,
    readinessScore: 94,
    tier: "Tier A+ (Optimal)",
    pattern: "Direct Intervention"
  }
]

export function NotionHeroAnimation() {
  const [wordIndex, setWordIndex] = useState(0)
  const [pipelineIndex, setPipelineIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const current = DEMO_PIPELINES[pipelineIndex]

  // Rotate hero words every 2.6 seconds smoothly
  useEffect(() => {
    const wordTimer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length)
    }, 2600)
    return () => clearInterval(wordTimer)
  }, [])

  // Auto-cycle through engineering pipelines smoothly if user hasn't paused
  useEffect(() => {
    if (!isAutoPlaying) return
    const timer = setInterval(() => {
      setPipelineIndex((prev) => (prev + 1) % DEMO_PIPELINES.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [isAutoPlaying])

  return (
    <section className="pt-6 pb-16 md:pt-10 md:pb-20 bg-white text-[#191919] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* High-Converting Notion Headline with Red Animated Word - Strictly 3 Lines */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-[#111111] leading-[1.08] max-w-4xl mx-auto">
          Stop publishing blind. <br />
          Package with <br />
          <span className="inline-block relative">
            <AnimatePresence mode="wait">
              <motion.span
                key={ROTATING_WORDS[wordIndex]}
                initial={{ y: 26, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -26, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block text-[#EE1122] underline decoration-[#EE1122]/40 decoration-wavy decoration-2 sm:decoration-4 underline-offset-8"
              >
                {ROTATING_WORDS[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>

        {/* High-Converting Subhead */}
        <p className="mt-5 text-base sm:text-xl text-[#5A5A5A] max-w-3xl font-normal leading-relaxed">
          Don't let a bad title kill 40 hours of filming. PreYT audits mobile character cutoffs, tests thumbnail contrast against dark feeds, and predicts click readiness before you publish.
        </p>

        {/* Action Row: Skip to Dashboard (Free Audit) + Direct Google Sign In */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/dashboard/analyze"
            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#050505] hover:bg-[#262626] active:scale-[0.98] text-white font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2.5 h-11 shrink-0 group"
          >
            <span>Start Free Audit</span>
            <span className="text-[11px] font-normal text-neutral-300 bg-neutral-800 px-2 py-0.5 rounded-md hidden sm:inline">
              Skip to Dashboard
            </span>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <div className="w-full sm:w-auto shrink-0">
            <GoogleSignInButton
              label="Sign in with Google"
              redirect="/dashboard"
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl text-sm font-semibold border border-[#E8E7E4] hover:bg-[#FAF9F6] text-[#2F3437] h-11 flex items-center justify-center shadow-xs"
            />
          </div>
        </div>

        <p className="mt-2.5 text-xs text-[#787774]">
          Zero login required to audit. Try your title &amp; thumbnail immediately.
        </p>

        {/* Notion Style Trust Badges (3 Polished Micro-Pill Cards) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E7E4] shadow-xs hover:border-[#111111] transition-all">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-medium text-[#2F3437]">0 Channel Credentials Stored</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E7E4] shadow-xs hover:border-[#111111] transition-all">
            <Zap className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="text-xs font-medium text-[#2F3437]">Sub-100ms Heuristic Pipeline</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E7E4] shadow-xs hover:border-[#111111] transition-all">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-medium text-[#2F3437]">Official YouTube Data API Compliant</span>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* THE NOTION HERO ANIMATION CANVAS (Pure Software UI & Engineering)     */}
        {/* ==================================================================== */}
        <div className="mt-12 w-full max-w-5xl rounded-2xl border border-[#E5E5E0] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.06)] overflow-hidden text-left">
          
          {/* Top Terminal Bar */}
          <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-[#EFEFEF] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] font-bold bg-[#EFEFEF] text-[#191919] px-2 py-0.5 rounded">
                HEURISTIC_PIPELINE.EXE
              </span>
              <span className="text-[#D0D0CD]">/</span>
              <span className="font-mono text-[#787774] text-[11px]">
                Pattern: <strong className="text-[#191919]">{current.pattern}</strong>
              </span>
            </div>

            {/* Pipeline Selector Pills */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-[#999999] mr-1 hidden sm:inline">Stream:</span>
              {DEMO_PIPELINES.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPipelineIndex(idx)
                    setIsAutoPlaying(false)
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                    pipelineIndex === idx
                      ? "bg-[#191919] text-white font-semibold"
                      : "bg-white border border-[#E8E7E4] text-[#4D4D4D] hover:bg-[#F0EFEA]"
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Pipeline Execution Grid */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Title Stream Display */}
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#787774] flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                  <span>Input Stream Payload</span>
                </span>
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#DEF7EC] text-[#03543F]">
                  {current.length} / 54 chars (Mobile Safe)
                </span>
              </div>
              <p className="text-base sm:text-lg font-bold text-[#111111] tracking-tight">
                "{current.title}"
              </p>
            </div>

            {/* Step 1: Real-Time Token Forensics (Animated Tokens) */}
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#787774] block mb-2.5">
                Stage 01 · Lexical Syntax Decomposition
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {current.tokens.map((tok, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white border border-[#E8E7E4] shadow-xs flex flex-col justify-between space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#787774]">
                        Token #{idx + 1}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#EBF5EE] text-[#1E7E34]">
                        {tok.score} Impact
                      </span>
                    </div>

                    <div className="font-mono text-xs font-bold text-[#111111] bg-[#F7F6F5] p-2 rounded border border-[#EFEFEF]">
                      {tok.text}
                    </div>

                    <div className="text-[11px] text-[#5A5A5A] font-medium flex items-center justify-between">
                      <span>Role:</span>
                      <strong className="text-[#191919]">{tok.role}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 2: Saliency Geometry & Mathematical Telemetry */}
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#787774] block mb-2.5">
                Stage 02 · Geometric Safe-Zone &amp; Saliency Telemetry
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Metric A: Bounding Box Intersection */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-2">
                  <span className="text-xs font-medium text-[#787774] block">
                    Timestamp Overlay Occlusion
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-[#111111]">
                      {current.dangerZoneOverlap.toFixed(2)}%
                    </span>
                    <span className="text-xs text-[#1E7E34] font-semibold bg-[#DEF7EC] px-1.5 py-0.5 rounded">
                      Passed [0.75, 0.75, 1.0, 1.0]
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A5A5A] leading-relaxed">
                    Zero visual subject overlap within YouTube's 180×60px time badge bounding box.
                  </p>
                </div>

                {/* Metric B: Dark-Feed Luminance Delta */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-2">
                  <span className="text-xs font-medium text-[#787774] block">
                    Dark Feed Luminance Delta (ΔL)
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-[#111111]">
                      +{current.luminanceDelta}%
                    </span>
                    <span className="text-xs text-[#1E7E34] font-semibold bg-[#DEF7EC] px-1.5 py-0.5 rounded">
                      High Edge Separation
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A5A5A] leading-relaxed">
                    Foreground subject separation tested against YouTube native dark mode (#0F0F0F).
                  </p>
                </div>

                {/* Metric C: Algorithmic Readiness Verdict */}
                <div className="p-4 rounded-xl bg-[#111111] text-white border border-[#262626] space-y-2 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono text-neutral-400 block uppercase tracking-wider">
                      Composite Readiness
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl font-extrabold font-mono text-white">
                        {current.readinessScore}
                      </span>
                      <span className="text-xs text-neutral-400">/ 100</span>
                      <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                        {current.tier}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-800 text-[11px] text-neutral-300 flex items-center justify-between">
                    <span>Probability of Mobile Cutoff:</span>
                    <strong className="text-emerald-400 font-mono">0.0%</strong>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Engine Status Bar */}
          <div className="px-5 py-3 bg-[#FAF9F6] border-t border-[#EFEFEF] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#787774]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-[11px]">Real-time execution latency: 42ms · Heuristics v4.0</span>
            </div>

            <Link
              href="/dashboard/analyze"
              className="font-medium text-[#191919] hover:underline flex items-center gap-1 font-mono text-[11px]"
            >
              <span>Test your own title string</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </div>
    </section>
  )
}
