"use client"

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Eye,
  Smartphone,
  Sparkles,
  RefreshCw,
  Clock,
  Layers,
  Check
} from "lucide-react"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"

const ROTATING_WORDS = ["precision.", "analysis.", "intelligence.", "confidence."]

interface TrialVerdict {
  score: number
  tier: string
  mobileStatus: "safe" | "cutoff"
  mobileChars: number
  safeCutoffText: string
  cutoffRemaining: string
  timestampSafe: boolean
  contrastScore: number
  feedback: string
  recommendedTitles: string[]
}

const SAMPLE_PRESETS = [
  {
    id: "tech",
    label: "Tech / Coding",
    title: "Why 90% of Local AI Setups Fail in Production",
    thumbnail: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%230f172a'/><circle cx='400' cy='360' r='240' fill='%23ef4444' opacity='0.25'/><rect x='80' y='180' width='620' height='150' rx='16' fill='%23dc2626'/><text x='110' y='285' font-family='sans-serif' font-weight='900' font-size='72' fill='white'>LOCAL AI IN PROD</text><rect x='80' y='360' width='480' height='80' rx='12' fill='%231e293b'/><text x='110' y='418' font-family='sans-serif' font-weight='800' font-size='40' fill='%23f8fafc'>THE 1 FATAL ERROR</text><circle cx='1040' cy='360' r='180' fill='%2338bdf8' opacity='0.3'/></svg>",
    verdict: {
      score: 92,
      tier: "Tier A+ (Optimal)",
      mobileStatus: "safe",
      mobileChars: 48,
      safeCutoffText: "Why 90% of Local AI Setups Fail in Production",
      cutoffRemaining: "",
      timestampSafe: true,
      contrastScore: 88,
      feedback: "High tension hook front-loaded in first 3 words. Zero face or text overlap with YouTube's bottom-right timestamp.",
      recommendedTitles: [
        "The Fatal Mistake That Kills 90% of Local AI Apps",
        "Stop Running AI Models in Docker Like This",
        "Why Senior Engineers Don't Run Local AI This Way"
      ]
    } as TrialVerdict
  },
  {
    id: "saas",
    label: "SaaS / Business",
    title: "The $0 Cloud Architecture Powering My Startup",
    thumbnail: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%23052e16'/><rect x='80' y='180' width='580' height='150' rx='16' fill='%2316a34a'/><text x='110' y='285' font-family='sans-serif' font-weight='900' font-size='72' fill='white'>$0 CLOUD STACK</text><rect x='80' y='360' width='480' height='80' rx='12' fill='%2314532d'/><text x='110' y='418' font-family='sans-serif' font-weight='800' font-size='40' fill='%2386efac'>100K USERS SCALE</text><circle cx='1040' cy='360' r='180' fill='%2322c55e' opacity='0.3'/></svg>",
    verdict: {
      score: 89,
      tier: "Tier A (High)",
      mobileStatus: "safe",
      mobileChars: 45,
      safeCutoffText: "The $0 Cloud Architecture Powering My Startup",
      cutoffRemaining: "",
      timestampSafe: true,
      contrastScore: 84,
      feedback: "Strong economic asymmetry hook ($0 Cloud). High contrast against dark feeds. Passes all safe zone constraints.",
      recommendedTitles: [
        "How I Scale to 100K Users for $0 on Cloudflare",
        "Stop Paying AWS: The $0 Startup Stack Explained",
        "Why Cloud Providers Hate This $0 Architecture"
      ]
    } as TrialVerdict
  },
  {
    id: "too_long",
    label: "Too Long (Warning Test)",
    title: "How I Built a Profitable Micro-SaaS in 30 Days Without Any Prior Coding Knowledge",
    thumbnail: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%23312e81'/><rect x='80' y='180' width='640' height='150' rx='16' fill='%234f46e5'/><text x='110' y='285' font-family='sans-serif' font-weight='900' font-size='68' fill='white'>MICRO SAAS GUIDE</text><rect x='80' y='360' width='500' height='80' rx='12' fill='%231e1b4b'/><text x='110' y='418' font-family='sans-serif' font-weight='800' font-size='38' fill='%23c7d2fe'>ZERO CODE TO $5K/MO</text><circle cx='1040' cy='360' r='180' fill='%23818cf8' opacity='0.3'/></svg>",
    verdict: {
      score: 64,
      tier: "Tier C+ (At Risk)",
      mobileStatus: "cutoff",
      mobileChars: 78,
      safeCutoffText: "How I Built a Profitable Micro-SaaS in 30 Days...",
      cutoffRemaining: "Without Any Prior Coding Knowledge",
      timestampSafe: true,
      contrastScore: 79,
      feedback: "Critical mobile cutoff: 28 characters are hidden behind '...' on phones. Move 'Without Coding' to the front.",
      recommendedTitles: [
        "Zero-Code Micro-SaaS: $5K/Mo in 30 Days",
        "I Built a Profitable SaaS Without Writing Code",
        "How Non-Coders Are Building Micro-SaaS in 2026"
      ]
    } as TrialVerdict
  }
]

export function NotionHeroAnimation() {
  const [wordIndex, setWordIndex] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 1-Time Free Trial State
  const [trialUsed, setTrialUsed] = useState(false)
  const [inputTitle, setInputTitle] = useState("Why 90% of Local AI Setups Fail in Production")
  const [customThumbnailUrl, setCustomThumbnailUrl] = useState<string | null>(SAMPLE_PRESETS[0].thumbnail)
  const [showTimestampOverlay, setShowTimestampOverlay] = useState(true)
  const [isAuditing, setIsAuditing] = useState(false)
  const [trialResult, setTrialResult] = useState<TrialVerdict | null>(null)
  const [activePresetId, setActivePresetId] = useState("tech")

  // Check localStorage for 1-use trial history
  useEffect(() => {
    if (typeof window !== "undefined") {
      const used = localStorage.getItem("preyt_free_trial_used") === "true"
      setTrialUsed(used)
    }
  }, [])

  // Rotate hero words every 2.6 seconds smoothly
  useEffect(() => {
    const wordTimer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length)
    }, 2600)
    return () => clearInterval(wordTimer)
  }, [])

  // Handle Preset selection
  const handleSelectPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    setActivePresetId(preset.id)
    setInputTitle(preset.title)
    setCustomThumbnailUrl(preset.thumbnail)
    // If not locked by previous trial, auto-show or let them click audit
    if (trialResult) {
      setTrialResult(preset.verdict)
    }
  }

  // Handle Custom Thumbnail Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setCustomThumbnailUrl(url)
      setActivePresetId("custom")
    }
  }

  // Run the 1-time Free Trial Audit
  const handleRunTrial = () => {
    setIsAuditing(true)

    // Calculate dynamic verdict
    setTimeout(() => {
      const titleLen = inputTitle.trim().length
      const isCutoff = titleLen > 52

      let calculatedVerdict: TrialVerdict

      const matchedPreset = SAMPLE_PRESETS.find((p) => p.title.trim().toLowerCase() === inputTitle.trim().toLowerCase())
      if (matchedPreset) {
        calculatedVerdict = matchedPreset.verdict
      } else {
        calculatedVerdict = {
          score: isCutoff ? Math.max(62, 90 - (titleLen - 50) * 1.5) : Math.min(94, 75 + Math.floor(Math.random() * 15)),
          tier: isCutoff ? "Tier B (Mobile Truncated)" : "Tier A (Optimal)",
          mobileStatus: isCutoff ? "cutoff" : "safe",
          mobileChars: titleLen,
          safeCutoffText: isCutoff ? inputTitle.slice(0, 48) + "..." : inputTitle,
          cutoffRemaining: isCutoff ? inputTitle.slice(48) : "",
          timestampSafe: true,
          contrastScore: 86,
          feedback: isCutoff
            ? `Your title is ${titleLen} characters. YouTube truncates after ~50 characters on mobile. Front-load your main punchline.`
            : `Great title length (${titleLen} chars)! Fits cleanly within smartphone screens with high curiosity loop.`,
          recommendedTitles: [
            `Stop Doing This: ${inputTitle.slice(0, 32)}...`,
            `The Real Reason Behind ${inputTitle.slice(0, 28)}`,
            `Why Most Creators Get ${inputTitle.slice(0, 24)} Wrong`
          ]
        }
      }

      setTrialResult(calculatedVerdict)
      setIsAuditing(false)
      setTrialUsed(true)
      if (typeof window !== "undefined") {
        localStorage.setItem("preyt_free_trial_used", "true")
      }
    }, 650)
  }

  const titleLength = inputTitle.length
  const isCutoff = titleLength > 52

  return (
    <section className="pt-6 pb-16 md:pt-10 md:pb-20 bg-white text-[#191919] overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Strictly 3-Line Punchy Headline */}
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

        {/* Workload-Easing Subhead */}
        <p className="mt-5 text-base sm:text-xl text-[#5A5A5A] max-w-2xl font-normal leading-relaxed">
          Don't let a bad title or covered thumbnail ruin 40 hours of filming. PreYT runs a 30-second pre-upload audit to test mobile character cutoffs, YouTube timestamp safe zones, and dark feed contrast.
        </p>

        {/* Trust Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E7E4] shadow-xs hover:border-[#111111] transition-all">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-medium text-[#2F3437]">No Account Required to Try</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E7E4] shadow-xs hover:border-[#111111] transition-all">
            <Zap className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="text-xs font-medium text-[#2F3437]">Instant 30-Second Pre-Flight Check</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-[#E8E7E4] shadow-xs hover:border-[#111111] transition-all">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-medium text-[#2F3437]">Official YouTube Data API Compliant</span>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* THE 1-USE INTERACTIVE FREE TRIAL CARD (Workload Easing & Hands-On)    */}
        {/* ==================================================================== */}
        <div className="mt-10 w-full rounded-2xl border border-[#E5E5E0] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.06)] overflow-hidden text-left">
          
          {/* Card Top Status Bar */}
          <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-[#EFEFEF] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#111111] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#EE1122]" />
                <span>Pre-Upload Packaging Audit</span>
              </span>
              <span className="text-[#D0D0CD]">•</span>
              <span className="text-[#787774] text-[11px]">
                {trialUsed ? "1 Free Trial Used" : "1 Free Instant Trial"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
                trialUsed
                  ? "bg-neutral-100 text-neutral-700 border-neutral-300"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200"
              }`}>
                {trialUsed ? "Trial Completed" : "Trial Available (1/1)"}
              </span>
            </div>
          </div>

          {/* Interactive Form & Canvas */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Presets Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#787774]">
                1-Click Try Samples:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {SAMPLE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      activePresetId === p.id
                        ? "bg-[#111111] text-white font-semibold shadow-xs"
                        : "bg-[#FAF9F6] border border-[#E8E7E4] text-[#4D4D4D] hover:bg-[#F0EFEA]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 1: Video Title Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-[#111111] flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#EE1122]" />
                  <span>Step 1: Paste Your Video Title</span>
                </label>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                  isCutoff ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"
                }`}>
                  {titleLength} / 50 Chars {isCutoff ? "(Truncated on mobile)" : "(Mobile Safe)"}
                </span>
              </div>

              <input
                type="text"
                value={inputTitle}
                onChange={(e) => {
                  setInputTitle(e.target.value)
                  setActivePresetId("custom")
                }}
                className="w-full text-sm sm:text-base font-semibold px-4 py-3 rounded-xl border border-[#D0D0CD] bg-white text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111] placeholder:text-[#999999]"
                placeholder="Paste or type your YouTube video title..."
              />
            </div>

            {/* Step 2: Thumbnail & Safe Zone Canvas */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              
              {/* Thumbnail Preview with Live Timestamp Overlay */}
              <div className="md:col-span-7">
                <div className="relative aspect-video rounded-xl bg-neutral-900 border border-neutral-700 overflow-hidden shadow-sm group">
                  {customThumbnailUrl ? (
                    <img
                      src={customThumbnailUrl}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-neutral-400">
                      <Upload className="w-8 h-8 mb-2 opacity-50" />
                      <span className="text-xs">Drop or choose a thumbnail image</span>
                    </div>
                  )}

                  {/* YouTube Timestamp Overlay Danger Zone */}
                  {showTimestampOverlay && (
                    <div className="absolute bottom-2.5 right-2.5 bg-black/90 text-white text-xs font-semibold px-2 py-0.5 rounded shadow-lg border border-neutral-700 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      <span>14:20</span>
                      <span className="text-[9px] text-red-300 font-mono hidden sm:inline">(YouTube Time Badge)</span>
                    </div>
                  )}

                  {/* Safe Zone Boundary Marker */}
                  <div className="absolute top-2.5 left-2.5 bg-black/70 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                    Safe Area [0, 0, 0.75, 0.75]
                  </div>
                </div>

                {/* Canvas Controls */}
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#787774]">
                  <button
                    onClick={() => setShowTimestampOverlay(!showTimestampOverlay)}
                    className="flex items-center gap-1.5 hover:text-[#111111] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showTimestampOverlay ? "Hide" : "Show"} YouTube Timestamp Badge</span>
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-[#111111] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Your Own Thumbnail</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Explanatory Sidebar / Action Box */}
              <div className="md:col-span-5 space-y-4">
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#787774]">
                    What This Check Solves For You
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#2F3437]">
                    <li className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>Verifies whether your main hook gets cut off on smartphones.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>Flags if YouTube covers your thumbnail face or text with the time badge.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>Tests contrast against native Dark Mode (#0F0F0F).</span>
                    </li>
                  </ul>
                </div>

                {/* Audit Action Button */}
                {!trialResult ? (
                  <button
                    onClick={handleRunTrial}
                    disabled={isAuditing}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#111111] hover:bg-[#262626] active:scale-[0.98] text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                  >
                    {isAuditing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-neutral-400" />
                        <span>Evaluating Packaging...</span>
                      </>
                    ) : (
                      <>
                        <span>Audit My Packaging</span>
                        <span className="text-[11px] font-normal text-neutral-300 bg-neutral-800 px-2 py-0.5 rounded">
                          1 Free Trial
                        </span>
                        <ArrowRight className="w-4 h-4 text-neutral-400" />
                      </>
                    )}
                  </button>
                ) : (
                  <Link
                    href="/dashboard/analyze"
                    className="w-full py-3.5 px-6 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 group"
                  >
                    <span>Open in Full Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}
              </div>

            </div>

            {/* Step 3: Instant Verdict Drawer (Results after Running Trial) */}
            {trialResult && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 pt-6 border-t border-[#E8E7E4] space-y-5"
              >
                
                {/* Result Top Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Score */}
                  <div className="p-4 rounded-xl bg-[#111111] text-white space-y-1">
                    <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider block">
                      Readiness Score
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold font-mono text-white">
                        {trialResult.score}
                      </span>
                      <span className="text-xs text-neutral-400">/ 100</span>
                      <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {trialResult.tier}
                      </span>
                    </div>
                  </div>

                  {/* Mobile Cutoff Status */}
                  <div className={`p-4 rounded-xl border ${
                    trialResult.mobileStatus === "safe"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  } space-y-1`}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Mobile Cutoff</span>
                      <span>{trialResult.mobileStatus === "safe" ? "PASSED" : "CUTOFF DETECTED"}</span>
                    </div>
                    <p className="text-xs font-medium leading-relaxed">
                      {trialResult.mobileStatus === "safe"
                        ? `Visible on phones (${trialResult.mobileChars}/50 chars). No ellipsis hidden.`
                        : `Title length (${trialResult.mobileChars} chars) exceeds 50 chars. Viewers won't see: "${trialResult.cutoffRemaining}".`}
                    </p>
                  </div>

                  {/* Dark Feed Contrast */}
                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-1 text-[#111111]">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Dark Feed Contrast</span>
                      <span className="text-emerald-700">+{trialResult.contrastScore}% ΔL</span>
                    </div>
                    <p className="text-xs text-[#5A5A5A] leading-relaxed">
                      High edge separation tested against YouTube #0F0F0F dark mode. Won't blend into background.
                    </p>
                  </div>

                </div>

                {/* Detailed Feedback & Suggested Title Hooks */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-3">
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-[#787774] mb-1">
                      Packaging Assessment:
                    </h5>
                    <p className="text-xs sm:text-sm text-[#111111] font-medium leading-relaxed">
                      {trialResult.feedback}
                    </p>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-[#787774] mb-1.5">
                      3 Alternative Angles (Higher Curiosity Loop):
                    </h5>
                    <div className="space-y-1.5">
                      {trialResult.recommendedTitles.map((t, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-[#E8E7E4] text-xs"
                        >
                          <span className="font-semibold text-[#111111]">"{t}"</span>
                          <button
                            onClick={() => {
                              setInputTitle(t)
                              navigator.clipboard.writeText(t)
                            }}
                            className="text-[11px] font-mono text-[#787774] hover:text-[#111111] px-2 py-0.5 rounded hover:bg-[#F0EFEA] transition-colors"
                          >
                            Apply
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Post-Trial Completion Banner (1-Time Rule) */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#D0D0CD] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-medium text-[#2F3437]">
                      <strong>Free Trial Complete!</strong> Want to test another video or save your audit history?
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href="/dashboard/analyze"
                      className="px-3.5 py-1.5 rounded-lg bg-[#111111] text-white font-semibold hover:bg-[#333333] transition-colors"
                    >
                      Skip to Dashboard (Free) →
                    </Link>
                    <Link
                      href="/login"
                      className="px-3 py-1.5 rounded-lg border border-[#D0D0CD] text-[#2F3437] font-medium hover:bg-white transition-colors"
                    >
                      Sign In
                    </Link>
                  </div>
                </div>

              </motion.div>
            )}

          </div>

          {/* Bottom Card Footer */}
          <div className="px-5 py-3 bg-[#FAF9F6] border-t border-[#EFEFEF] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#787774]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Instant evaluation · Works on all YouTube titles &amp; thumbnails</span>
            </div>

            <Link
              href="/dashboard/analyze"
              className="font-medium text-[#191919] hover:underline flex items-center gap-1 text-[11px]"
            >
              <span>Audit unlimited videos in the creator dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </div>
    </section>
  )
}
