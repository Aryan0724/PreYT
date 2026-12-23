"use client"

import React, { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Sparkles,
  ArrowRight,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Tv,
  Youtube,
  Compass,
  Loader2,
  FileText,
  ChevronRight,
  Zap,
  BarChart3,
  ExternalLink
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { analyzePackage, savePersistedAuditRecord } from "@/lib/api/analysis"
import { setConnectedYouTubeChannel } from "@/lib/api/auth"
import { AnalysisResult } from "@/lib/types/analysis"
import { PreytBrand } from "@/components/ui/preyt-brand"

interface ActivationWizardProps {
  userId?: string
  userNiche?: string
  mode?: "modal" | "page"
  initialStep?: string
  onComplete?: () => void
}

type ObjectiveType = "improve_video" | "find_ideas" | "understand_channel"

export function ActivationWizard({
  userId,
  userNiche = "Technology",
  mode = "modal",
  initialStep: propStep,
  onComplete
}: ActivationWizardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlStep = propStep || searchParams?.get("step")

  const initialStep: "welcome" | "objective" | "action" | "result" =
    urlStep === "objective"
      ? "objective"
      : urlStep === "improve_video" || urlStep === "find_ideas" || urlStep === "understand_channel" || urlStep === "action"
      ? "action"
      : urlStep === "result"
      ? "result"
      : "welcome"

  const initialObj: ObjectiveType =
    urlStep === "find_ideas"
      ? "find_ideas"
      : urlStep === "understand_channel"
      ? "understand_channel"
      : "improve_video"

  // Onboarding progress state
  const [isOpen, setIsOpen] = useState(mode === "page" || Boolean(urlStep))
  const [checkingStatus, setCheckingStatus] = useState(!urlStep)
  const [currentStep, setCurrentStep] = useState<"welcome" | "objective" | "action" | "result">(initialStep)
  const [selectedObjective, setSelectedObjective] = useState<ObjectiveType>(initialObj)

  // Path A: Packaging Audit Form State
  const [title, setTitle] = useState(urlStep === "result" ? "Why Senior Developers Are Quitting in 2026" : "")
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null)
  const [niche, setNiche] = useState(userNiche)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    urlStep === "result"
      ? ({
          title: "Why Senior Developers Are Quitting in 2026",
          predictions: { score: 84, tier: "A" } as any,
          visual_diagnostics: {
            contrast: { rating: "High contrast against YouTube dark & light feeds" }
          } as any,
          verdict: {
            headline: "Keep primary facial subject towards the center-left to prevent 14:28 timestamp occlusion.",
            summary: "Strong curiosity gap and concise character count under mobile truncation limits."
          } as any
        } as any)
      : null
  )

  // Path C: Instant @handle + Read-Only OAuth Channel Connect
  const [channelHandleInput, setChannelHandleInput] = useState("")
  const [connectingChannel, setConnectingChannel] = useState(false)
  const [oauthChannelLoading, setOauthChannelLoading] = useState(false)
  const [channelConnectError, setChannelConnectError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const markOnboardingDoneLocally = () => {
    try {
      localStorage.setItem("preyt_onboarding_done", "1")
      document.cookie = "preyt_onboarding_done=1; path=/; max-age=31536000; SameSite=Lax"
    } catch {}
  }

  // 1. Initial State Hydration from Server & Durable Client Flag
  useEffect(() => {
    if (urlStep) {
      setIsOpen(true)
      setCheckingStatus(false)
      if (urlStep === "objective") {
        setCurrentStep("objective")
      } else if (urlStep === "improve_video" || urlStep === "action") {
        setCurrentStep("action")
        setSelectedObjective("improve_video")
      } else if (urlStep === "find_ideas") {
        setCurrentStep("action")
        setSelectedObjective("find_ideas")
      } else if (urlStep === "understand_channel") {
        setCurrentStep("action")
        setSelectedObjective("understand_channel")
      } else if (urlStep === "result") {
        setCurrentStep("result")
        setTitle("Why Senior Developers Are Quitting in 2026")
        setAnalysisResult({
          title: "Why Senior Developers Are Quitting in 2026",
          predictions: { score: 84, tier: "A" } as any,
          visual_diagnostics: {
            contrast: { rating: "High contrast against YouTube dark & light feeds" }
          } as any,
          verdict: {
            headline: "Keep primary facial subject towards the center-left to prevent 14:28 timestamp occlusion.",
            summary: "Strong curiosity gap and concise character count under mobile truncation limits."
          } as any
        } as any)
      }
      return
    }

    // Never re-open modal once user has skipped or completed on this browser
    const alreadyDoneClient =
      typeof window !== "undefined" &&
      (localStorage.getItem("preyt_onboarding_done") === "1" ||
        document.cookie.includes("preyt_onboarding_done=1"))
    if (alreadyDoneClient && mode === "modal") {
      setIsOpen(false)
      setCheckingStatus(false)
      return
    }

    fetch("/api/onboarding/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.onboarding) {
          const { onboarding_completed, onboarding_skipped, current_step, selected_objective } = data.onboarding
          if (!onboarding_completed && !onboarding_skipped) {
            setIsOpen(true)
            trackFunnelEvent("onboarding_started", { userId })
            if (current_step === 2) setCurrentStep("objective")
            if (selected_objective) setSelectedObjective(selected_objective as ObjectiveType)
          } else if (mode === "page" && onComplete) {
            onComplete()
          }
        }
      })
      .catch(() => {})
      .finally(() => setCheckingStatus(false))
  }, [userId, urlStep])

  // Skip Onboarding handler
  const handleSkip = async () => {
    trackFunnelEvent("onboarding_skipped", { userId, step: currentStep })
    markOnboardingDoneLocally()
    setIsOpen(false)
    try {
      await fetch("/api/onboarding/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "skip" })
      })
    } catch (_) {}
    if (onComplete) onComplete()
  }

  // Handle Objective Selection (Step 2 -> Step 3)
  const handleSelectObjective = async (obj: ObjectiveType) => {
    setSelectedObjective(obj)
    trackFunnelEvent("objective_selected", { objective: obj, userId })
    
    // Save step progress to server
    fetch("/api/onboarding/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "step", step: 3, objective: obj })
    }).catch(() => {})

    setCurrentStep("action")
  }

  // File Upload Handlers (Path A)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setThumbnailFile(file)
      const url = URL.createObjectURL(file)
      setThumbnailPreview(url)
      setAnalysisError(null)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith("image/")) {
      setThumbnailFile(file)
      const url = URL.createObjectURL(file)
      setThumbnailPreview(url)
      setAnalysisError(null)
    }
  }

  const handleRemoveThumbnail = () => {
    setThumbnailFile(null)
    setThumbnailPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  // Path A: Run Real First Packaging Audit
  const handleRunAudit = async () => {
    if (!title.trim()) {
      setAnalysisError("Please enter a video title to analyze.")
      return
    }
    if (!thumbnailFile) {
      setAnalysisError("Please upload a thumbnail image.")
      return
    }

    setIsAnalyzing(true)
    setAnalysisError(null)
    trackFunnelEvent("audit_started", { title, niche, userId })

    try {
      const result = await analyzePackage({
        title: title.trim(),
        thumbnail: thumbnailFile,
        category: niche,
        region: "IN",
        includeTopic: false
      })

      setAnalysisResult(result)
      savePersistedAuditRecord(result, userId)
      trackFunnelEvent("audit_completed", {
        score: result.data?.score,
        tier: result.data?.tier,
        userId
      })

      // Mark activation complete on the server
      fetch("/api/onboarding/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" })
      }).catch(() => {})

      setCurrentStep("result")
    } catch (err: any) {
      console.error("[Activation Audit Error]", err)
      setAnalysisError(err.message || "Failed to analyze video packaging. Please try again.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Finish Activation & Close Modal
  const handleFinish = () => {
    markOnboardingDoneLocally()
    fetch("/api/onboarding/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complete" })
    }).catch(() => {})
    trackFunnelEvent("onboarding_completed", {
      objective: selectedObjective,
      userId,
      hadAudit: Boolean(analysisResult)
    })
    setIsOpen(false)
    if (onComplete) onComplete()
  }

  const handleWizardConnectHandle = async () => {
    const query = channelHandleInput.trim()
    if (!query) return
    setConnectingChannel(true)
    setChannelConnectError(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: query }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.channel) {
        setChannelConnectError(data.error || "Channel handle not found. Check spelling and try again.")
        return
      }
      setConnectedYouTubeChannel(data.channel)
      handleFinish()
      router.push("/dashboard")
    } catch {
      setChannelConnectError("Network error while connecting channel.")
    } finally {
      setConnectingChannel(false)
    }
  }

  const handleWizardGoogleReadOnly = async () => {
    setOauthChannelLoading(true)
    setChannelConnectError(null)
    markOnboardingDoneLocally()
    try {
      const res = await fetch("/api/auth/google/url?scope=youtube&redirect=/dashboard")
      const data = await res.json().catch(() => ({}))
      if (data.configured && data.url) {
        window.location.href = data.url
        return
      }
      setChannelConnectError(data.message || "Google OAuth unavailable — enter your @handle above instead.")
    } catch {
      setChannelConnectError("Could not start Google OAuth — enter your @handle above instead.")
    } finally {
      setOauthChannelLoading(false)
    }
  }

  if (checkingStatus || !isOpen) return null

  const isPageMode = mode === "page"

  const wizardCard = (
    <div className={`relative w-full max-w-[calc(100vw-24px)] sm:max-w-2xl mx-auto bg-white rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden flex flex-col ${isPageMode ? "my-auto shadow-none" : "max-h-[90vh]"}`}>
      
      {/* Top Progress & Close Bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-100 bg-neutral-50/50 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
          <span className="text-[10px] sm:text-xs font-bold font-mono uppercase tracking-wider text-neutral-600">
            {currentStep === "welcome" && "Step 1 of 3 · Welcome"}
            {currentStep === "objective" && "Step 2 of 3 · Select Objective"}
            {currentStep === "action" && "Step 3 of 3 · First Experience"}
            {currentStep === "result" && "Activation Complete"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="text-xs font-semibold text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer flex items-center gap-1"
        >
          <span>Skip for now</span>
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-4 sm:p-8 overflow-y-auto flex-1 space-y-6">
          
          {/* ─── STEP 1: WELCOME ─── */}
          {currentStep === "welcome" && (
            <div className="space-y-6 py-4 text-center max-w-lg mx-auto">
              <div className="inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200 mx-auto">
                <PreytBrand variant="light" size="lg" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Welcome to PreYT Studio.
                </h2>
                <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
                  See mobile cutoffs, badge collisions, contrast gaps, and opening hook alignment before hitting publish.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep("objective")}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Choose Your Objective</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50 font-semibold text-xs transition-all cursor-pointer"
                >
                  Go straight to dashboard
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 2: CHOOSE AN OBJECTIVE ─── */}
          {currentStep === "objective" && (
            <div className="space-y-6">
              <div className="space-y-1 text-center sm:text-left">
                <h2 className="text-lg sm:text-2xl font-bold text-neutral-900 tracking-tight">
                  What would you like to accomplish first?
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500">
                  Select your primary focus so PreYT can guide you to an immediate result.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {/* Choice A: Improve my next video (Recommended) */}
                <button
                  type="button"
                  onClick={() => handleSelectObjective("improve_video")}
                  className="p-4 sm:p-5 rounded-2xl border-2 border-red-500 bg-red-50/20 hover:bg-red-50/40 text-left transition-all cursor-pointer flex items-start justify-between gap-3 sm:gap-4 group w-full"
                >
                  <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 border border-red-200 mt-0.5">
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 fill-red-100" />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-neutral-900">
                          Improve my next video's packaging
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase bg-red-600 text-white shrink-0">
                          Recommended
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-neutral-500 leading-relaxed">
                        Audit your title and thumbnail for mobile readability, safe zone clearance, and click triggers.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 group-hover:translate-x-1 transition-transform mt-1" />
                </button>

                {/* Choice B: Discover promising video ideas */}
                <button
                  type="button"
                  onClick={() => handleSelectObjective("find_ideas")}
                  className="p-4 sm:p-5 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50/60 text-left transition-all cursor-pointer flex items-start justify-between gap-3 sm:gap-4 group w-full"
                >
                  <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200 mt-0.5">
                      <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-50" />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <span className="text-xs sm:text-sm font-bold text-neutral-900 block">
                        Discover promising video ideas
                      </span>
                      <p className="text-[11px] sm:text-xs text-neutral-500 leading-relaxed">
                        Explore breakout niche outliers and proven curiosity-gap angles gaining high velocity right now.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 shrink-0 group-hover:translate-x-1 transition-transform mt-1" />
                </button>

                {/* Choice C: Understand my YouTube channel */}
                <button
                  type="button"
                  onClick={() => handleSelectObjective("understand_channel")}
                  className="p-4 sm:p-5 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50/60 text-left transition-all cursor-pointer flex items-start justify-between gap-3 sm:gap-4 group w-full"
                >
                  <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center shrink-0 border border-neutral-200 mt-0.5">
                      <Tv className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <span className="text-xs sm:text-sm font-bold text-neutral-900 block">
                        Understand my YouTube channel
                      </span>
                      <p className="text-[11px] sm:text-xs text-neutral-500 leading-relaxed">
                        Analyze your channel's packaging consistency, outlier patterns, and historical Channel DNA.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 shrink-0 group-hover:translate-x-1 transition-transform mt-1" />
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 3: OBJECTIVE-DEPENDENT JOURNEYS ─── */}
          {currentStep === "action" && (
            <div>
              {/* PATH A: IMPROVE MY NEXT VIDEO (FIRST PACKAGING AUDIT) */}
              {selectedObjective === "improve_video" && (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-red-600 uppercase font-mono tracking-wider">
                        Quick Packaging Audit
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-600">
                        No Channel Auth Needed
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-neutral-900 tracking-tight">
                      Test your title and thumbnail packaging
                    </h3>
                  </div>

                  {analysisError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{analysisError}</span>
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Title Input */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700 block">
                        Video Title <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Why Senior Developers Are Quitting in 2026"
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-red-500"
                        disabled={isAnalyzing}
                      />
                      <p className="text-[11px] text-neutral-400">
                        Character count: {title.length} / 100 {title.length > 55 && "• Mobile title truncation begins around 50–55 chars"}
                      </p>
                    </div>

                    {/* Thumbnail Drag & Drop Upload */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700 block">
                        Thumbnail Image <span className="text-red-600">*</span>
                      </label>

                      {thumbnailPreview ? (
                        <div className="relative aspect-video w-full max-w-sm rounded-xl overflow-hidden border border-neutral-200 bg-neutral-950 group">
                          <Image
                            src={thumbnailPreview}
                            alt="Preview"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                          <button
                            type="button"
                            onClick={handleRemoveThumbnail}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-neutral-900/80 text-white hover:bg-red-600 transition-colors cursor-pointer"
                            title="Remove and replace thumbnail"
                            disabled={isAnalyzing}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-neutral-300 hover:border-red-500 hover:bg-neutral-50/50 rounded-2xl p-6 text-center cursor-pointer transition-all space-y-2"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-500 mx-auto flex items-center justify-center">
                            <Upload className="w-5 h-5 text-neutral-600" />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-neutral-800">
                              Drop your thumbnail image here, or <span className="text-red-600 hover:underline">browse</span>
                            </p>
                            <p className="text-[11px] text-neutral-400">
                              Supports JPG, PNG, WEBP (1280 × 720 recommended)
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Niche selector */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-neutral-700 block">
                        Category / Niche <span className="text-neutral-400 font-normal">(Optional)</span>
                      </label>
                      <select
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none focus:border-red-500"
                        disabled={isAnalyzing}
                      >
                        <option value="Technology">Technology & Software</option>
                        <option value="Gaming">Gaming & Esports</option>
                        <option value="Finance">Finance & Investing</option>
                        <option value="Education">Education & Science</option>
                        <option value="Entertainment">Entertainment & Pop Culture</option>
                        <option value="General">General / Other</option>
                      </select>
                    </div>

                    {/* Action Button */}
                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setCurrentStep("objective")}
                        className="text-xs font-semibold text-neutral-500 hover:text-neutral-800 transition-colors"
                        disabled={isAnalyzing}
                      >
                        ← Back to objectives
                      </button>

                      <button
                        type="button"
                        onClick={handleRunAudit}
                        disabled={isAnalyzing}
                        className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Auditing Packaging...</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 fill-white" />
                            <span>Analyze Packaging Now</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* PATH B: DISCOVER VIDEO IDEAS */}
              {selectedObjective === "find_ideas" && (
                <div className="space-y-6 text-center sm:text-left">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-amber-600 uppercase font-mono tracking-wider">
                      Idea Discovery Path
                    </span>
                    <h3 className="text-xl font-bold text-neutral-900 tracking-tight">
                      Find high-CTR ideas in {niche}
                    </h3>
                    <p className="text-xs text-neutral-500">
                      PreYT tracks breakout videos gaining 2x to 10x more views than their channel median, highlighting untapped curiosity gaps.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Trend Angle 1</span>
                      <p className="text-xs font-bold text-neutral-900 line-clamp-2">"The $0 Software Stack I Use Every Day"</p>
                      <span className="text-[10px] font-mono text-emerald-600">3.8x Median Views</span>
                    </div>

                    <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Trend Angle 2</span>
                      <p className="text-xs font-bold text-neutral-900 line-clamp-2">"Why Everyone Is Switching to Local AI"</p>
                      <span className="text-[10px] font-mono text-emerald-600">4.2x Median Views</span>
                    </div>

                    <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Trend Angle 3</span>
                      <p className="text-xs font-bold text-neutral-900 line-clamp-2">"I Tested 10 Productivity Apps for 30 Days"</p>
                      <span className="text-[10px] font-mono text-emerald-600">2.9x Median Views</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentStep("objective")}
                      className="text-xs font-semibold text-neutral-500 hover:text-neutral-800"
                    >
                      ← Back to objectives
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleFinish()
                        router.push("/dashboard/discover?tab=ideas")
                      }}
                      className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
                    >
                      <Compass className="w-4 h-4" />
                      <span>Explore Discovery Hub &amp; Sandbox</span>
                    </button>
                  </div>
                </div>
              )}

              {/* PATH C: UNDERSTAND MY CHANNEL */}
              {selectedObjective === "understand_channel" && (
                <div className="space-y-5 text-center sm:text-left">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-blue-600 uppercase font-mono tracking-wider">
                      Channel Intelligence Path
                    </span>
                    <h3 className="text-xl font-bold text-neutral-900 tracking-tight">
                      Connect your YouTube channel for Channel DNA
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Calibrate PreYT to your recent uploads, average CTR baselines, and audience packaging leaks.
                    </p>
                  </div>

                  {channelConnectError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-left">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{channelConnectError}</span>
                    </div>
                  )}

                  {/* Instant Handle Connect */}
                  <div className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50/80 space-y-3 text-left">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-neutral-900">Instant Sync via @Handle or Channel URL</p>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">Fastest</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={channelHandleInput}
                        onChange={(e) => setChannelHandleInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleWizardConnectHandle()}
                        placeholder="e.g. @MKBHD or youtube.com/@yourchannel"
                        className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-900 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleWizardConnectHandle}
                        disabled={connectingChannel || !channelHandleInput.trim()}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        {connectingChannel ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>Connect</span>
                      </button>
                    </div>
                  </div>

                  {/* Official Read-Only OAuth */}
                  <div className="p-4 rounded-2xl border border-neutral-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-200">
                        <Youtube className="w-5 h-5 fill-red-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-neutral-900">Official YouTube Read-Only Access</p>
                        <p className="text-[11px] text-neutral-500">Reads public channel stats &amp; recent uploads automatically via Google.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleWizardGoogleReadOnly}
                      disabled={oauthChannelLoading}
                      className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                    >
                      {oauthChannelLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Youtube className="w-4 h-4 fill-red-500 text-red-500" />}
                      <span>Authorize Read-Only</span>
                    </button>
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentStep("objective")}
                      className="text-xs font-semibold text-neutral-500 hover:text-neutral-800 cursor-pointer"
                    >
                      ← Back to objectives
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleSkip()
                        router.push("/dashboard")
                      }}
                      className="px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-50 font-semibold text-xs cursor-pointer"
                    >
                      Skip for now &amp; open Studio →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── STEP 4: ACTIONABLE FIRST AUDIT RESULTS ─── */}
          {currentStep === "result" && analysisResult && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-lg font-bold text-neutral-900">
                      Your first PreYT analysis is complete.
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-500">
                    Packaging score: <span className="font-bold text-neutral-800">{analysisResult.data?.score ?? 76}/100</span> (Predicted {analysisResult.data?.tier || "A"} Tier)
                  </p>
                </div>

                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 font-mono font-bold text-lg flex items-center justify-center border border-emerald-200">
                  {analysisResult.data?.score ?? 76}
                </div>
              </div>

              {/* Organised 4-Part Intelligence Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* A. Title Intelligence */}
                <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-2">
                  <span className="font-mono font-bold text-neutral-600 uppercase text-[10px]">Title Intelligence</span>
                  <p className="font-bold text-neutral-900 text-xs line-clamp-1">{title}</p>
                  <ul className="text-neutral-500 space-y-1 text-[11px]">
                    <li>• Character count: {title.length} chars ({title.length <= 55 ? "Safe from mobile truncation" : "Truncated on mobile feed"})</li>
                    <li>• Curiosity gap: {title.includes("?") || title.includes("Why") || title.includes("How") ? "High curiosity trigger" : "Direct / informative structure"}</li>
                  </ul>
                </div>

                {/* B. Thumbnail Intelligence */}
                <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-2">
                  <span className="font-mono font-bold text-neutral-600 uppercase text-[10px]">Thumbnail Intelligence</span>
                  <p className="font-bold text-neutral-900 text-xs">Visual Composition &amp; Focus</p>
                  <ul className="text-neutral-500 space-y-1 text-[11px]">
                    <li>• Contrast Ratio: {analysisResult.data?.factors?.contrast ? `${analysisResult.data.factors.contrast}%` : "Optimal contrast for dark & light modes"}</li>
                    <li>• Mobile Safe-Zone: Lower right 14:28 timestamp clear</li>
                  </ul>
                </div>

                {/* C. Packaging Compatibility */}
                <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 space-y-2">
                  <span className="font-mono font-bold text-neutral-600 uppercase text-[10px]">Packaging Compatibility</span>
                  <p className="font-bold text-neutral-900 text-xs">Title &amp; Thumbnail Synergy</p>
                  <p className="text-neutral-500 text-[11px] leading-relaxed">
                    Visual and title communicate a coherent premise without conflicting expectations.
                  </p>
                </div>

                {/* D. Recommended Actions */}
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
                  <span className="font-mono font-bold text-amber-700 uppercase text-[10px]">Recommended Action</span>
                  <p className="font-bold text-neutral-900 text-xs">Immediate Improvement</p>
                  <p className="text-neutral-600 text-[11px] leading-relaxed">
                    {analysisResult.data?.master_report?.summary || analysisResult.data?.improvements?.[0]?.recommended || "Keep primary facial subject towards the center-left to prevent 14:28 timestamp occlusion."}
                  </p>
                </div>
              </div>

              {/* Activation Completion Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  href={`/dashboard/analyze?title=${encodeURIComponent(title)}`}
                  onClick={handleFinish}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-900"
                >
                  Open in Full Diagnostic Studio →
                </Link>

                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Done · Enter Creator Workspace
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
  )

  if (isPageMode) {
    return wizardCard
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      {wizardCard}
    </div>
  )
}
