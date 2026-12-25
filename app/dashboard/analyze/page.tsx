"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Sparkles,
  BarChart3,
  GitCompare,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Plus,
  Trash2,
  Trophy,
  Upload,
  Layers,
  History,
  Smartphone
} from "lucide-react"
import Link from "next/link"

import { getStoredSession, getConnectedYouTubeChannel, AuthSession } from "@/lib/api/auth"
import { analyzePackage } from "@/lib/api/analysis"
import { optimizeThumbnailForUpload } from "@/lib/utils/compress-thumbnail"
import { AnalysisResult, AnalysisStatus } from "@/lib/types/analysis"
import { getSamplePackage, SAMPLE_PACKAGES } from "@/lib/sample-analyses"
import { PackageInput } from "@/components/dashboard/package-input"
import { AnalysisLoading } from "@/components/dashboard/analysis-loading"
import { VerdictHeader } from "@/components/dashboard/verdict-header"
import { PrimaryBottleneck } from "@/components/dashboard/primary-bottleneck"
import { ActionAngles } from "@/components/dashboard/action-angles"
import { SeverityChecklist } from "@/components/dashboard/severity-checklist"
import { TopicIntelligenceView } from "@/components/dashboard/topic-intelligence-view"
import { ExpandableEvidence } from "@/components/dashboard/expandable-evidence"
import { FeedSimulator } from "@/components/dashboard/feed-simulator"
import { HookStudio } from "@/components/dashboard/hook-studio"
import { OutcomeTracker } from "@/components/dashboard/outcome-tracker"
import { OriginalityCard } from "@/components/dashboard/originality-card"
import { TranscriptPromiseCard } from "@/components/dashboard/transcript-promise-card"
import { CompetitorBenchmarkCard } from "@/components/dashboard/competitor-benchmark-card"
import { DescriptionSeoCard } from "@/components/dashboard/description-seo-card"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface VariantItem {
  id: string
  file: File | null
  preview: string | null
  title: string
}

const DEFAULT_PHONE_PREVIEW_THUMB =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0F172A"/><stop offset="55%" stop-color="#1E3A8A"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/><circle cx="930" cy="360" r="210" fill="#60A5FA" fill-opacity="0.18"/><text x="90" y="305" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="78" font-weight="900">UPLOAD YOUR</text><text x="90" y="395" fill="#93C5FD" font-family="Arial,sans-serif" font-size="78" font-weight="900">THUMBNAIL</text><text x="90" y="465" fill="#E2E8F0" font-family="Arial,sans-serif" font-size="34" font-weight="600">See how it reads on a real phone screen</text></svg>`
  )

function AnalyzeContent() {
  const searchParams = useSearchParams()

  const [activeTab, setActiveTab] = useState<"analyze" | "mobile" | "compare">("analyze")
  const [status, setStatus] = useState<AnalysisStatus>("IDLE")
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [session, setSession] = useState<AuthSession | null>(null)
  const [channelName, setChannelName] = useState<string>("Your Channel")
  const [mobileThumbUrl, setMobileThumbUrl] = useState<string>(DEFAULT_PHONE_PREVIEW_THUMB)
  const [mobileTitle, setMobileTitle] = useState<string>(
    "I Tested 7 Tools So You Don't Have To"
  )

  useEffect(() => {
    setSession(getStoredSession())
    const ch = getConnectedYouTubeChannel()
    if (ch?.title) setChannelName(ch.title)
  }, [])

  useEffect(() => {
    const viewParam = searchParams.get("view")
    const tabParam = searchParams.get("tab")
    if (viewParam === "mobile") {
      setActiveTab("mobile")
    } else if (tabParam === "compare") {
      setActiveTab("compare")
    } else if (tabParam === "analyze" || (!viewParam && !tabParam)) {
      setActiveTab("analyze")
    }
  }, [searchParams])

  // 1-Click Sample Demo Auto-Loader (Instant Try-Before-Commit Flow)
  useEffect(() => {
    const sampleKey = searchParams.get("sample") || searchParams.get("demo")
    if (sampleKey && status === "IDLE") {
      const sample = getSamplePackage(sampleKey)
      setAnalysisResult(sample.result)
      setThumbnailPreviewUrl(sample.thumbnailSvgUrl)
      setAnalyzedTitle(sample.title)
      setStatus("SUCCESS")
    }
  }, [searchParams, status])

  // Local preview state for live feed simulation
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string | null>(null)
  const [analyzedTitle, setAnalyzedTitle] = useState<string>("")
  const [analyzedCategory, setAnalyzedCategory] = useState<string>("General")
  const [analyzedRegion, setAnalyzedRegion] = useState<string>("IN")

  // Compare mode state
  const [variants, setVariants] = useState<VariantItem[]>([
    { id: "1", file: null, preview: null, title: "" },
    { id: "2", file: null, preview: null, title: "" }
  ])
  const [compareLoading, setCompareLoading] = useState(false)
  const [compareResult, setCompareResult] = useState<any | null>(null)
  const [compareError, setCompareError] = useState<string | null>(null)

  // Handle single package analysis
  const handleAnalyze = async (params: {
    thumbnail: File
    title: string
    category: string
    region: string
    includeTopic: boolean
    archetype?: string
    transcript?: string
  }) => {
    setStatus("ANALYZING")
    setErrorMessage(null)

    // Store preview URL, title, niche, and region for the Feed Simulator
    try {
      const previewUrl = URL.createObjectURL(params.thumbnail)
      setThumbnailPreviewUrl(previewUrl)
      setAnalyzedTitle(params.title)
      setAnalyzedCategory(params.category || "General")
      setAnalyzedRegion(params.region || "IN")
    } catch (_) {}

    try {
      const result = await analyzePackage(params)
      setAnalysisResult(result)
      setStatus("SUCCESS")
    } catch (err: any) {
      console.error("Analysis failed:", err)
      setErrorMessage(err.message || "Failed to analyze video package.")
      setStatus("ERROR")
    }
  }

  const handleReset = () => {
    setStatus("IDLE")
    setAnalysisResult(null)
    setErrorMessage(null)
    setThumbnailPreviewUrl(null)
    setAnalyzedTitle("")
  }

  // Variant comparison functions
  const handleVariantFile = (idx: number, file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      setVariants((prev) => {
        const updated = [...prev]
        updated[idx] = {
          ...updated[idx],
          file,
          preview: e.target?.result as string
        }
        return updated
      })
    }
    reader.readAsDataURL(file)
  }

  const handleVariantTitle = (idx: number, title: string) => {
    setVariants((prev) => {
      const updated = [...prev]
      updated[idx] = { ...updated[idx], title }
      return updated
    })
  }

  const handleCompareSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCompareError(null)

    const twoVariants = variants.slice(0, 2)
    const validVariants = twoVariants.filter((v) => v.file && v.title.trim())
    if (validVariants.length < 2) {
      setCompareError("Please add both Variant A and Variant B (thumbnail + title).")
      return
    }

    setCompareLoading(true)
    try {
      const optimizedFiles = await Promise.all(
        validVariants.map((v) =>
          optimizeThumbnailForUpload(v.file!, {
            maxBytes: 550_000,
            maxWidth: 1280,
            maxHeight: 720,
          })
        )
      )

      const formData = new FormData()
      validVariants.forEach((v, i) => {
        formData.append(`thumbnail_${i}`, optimizedFiles[i])
        formData.append(`title_${i}`, v.title.trim())
      })
      formData.append("variant_count", String(validVariants.length))

      const { getAuthHeaders } = await import("@/lib/api/auth")
      const { notifyCreditsUpdated } = await import("@/lib/api/credits-client")
      const res = await fetch("/api/creator/compare", {
        method: "POST",
        credentials: "include",
        headers: getAuthHeaders(),
        body: formData
      })
      const data = await res.json().catch(() => ({
        error: `Server responded with status ${res.status}`,
      }))

      if (!res.ok) {
        throw new Error(data.detail || data.error || "Comparison failed.")
      }
      if (data?._credits) {
        notifyCreditsUpdated(data._credits)
      }

      setCompareResult(data.data || data)
    } catch (err: any) {
      console.error("Comparison error:", err)
      setCompareError(err.message || "Failed to compare variants.")
    } finally {
      setCompareLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* Navigation / Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Pre-Publish Packaging Intelligence
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Evaluate thumbnail, title, and topic alignment before rendering or uploading.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1 bg-muted/50 rounded-xl border border-border w-full sm:w-fit">
          <button
            onClick={() => {
              setActiveTab("analyze")
              setCompareResult(null)
            }}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "analyze"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" />
            <span>Packaging Audit</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mobile")}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "mobile"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>Phone Feed View</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("compare")}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "compare"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5 shrink-0" />
            <span>A/B Split Lab (2)</span>
          </button>
          <Link
            href="/dashboard/history"
            className="flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground transition-all"
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>Audit Archive</span>
          </Link>
        </div>
      </div>

      {/* Mode M: Standalone Phone Feed Preview */}
      {activeTab === "mobile" && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6 border-[#EAEFF4] bg-white rounded-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Phone Feed View
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  See exactly how your thumbnail and title look on a phone screen before publishing. Titles longer than 52 letters usually get cut off.
                </p>
              </div>
              <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold shrink-0">
                Instant Live Preview
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4 space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Upload Thumbnail (16:9)
                </label>
                <label className="flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] hover:border-blue-400 hover:bg-blue-50/40 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Choose thumbnail image...</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const reader = new FileReader()
                      reader.onload = (ev) => {
                        if (ev.target?.result) {
                          setMobileThumbUrl(ev.target.result as string)
                        }
                      }
                      reader.readAsDataURL(file)
                    }}
                  />
                </label>
              </div>

              <div className="md:col-span-8 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Test Video Title
                  </label>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      mobileTitle.length > 52 ? "text-amber-600" : "text-emerald-700"
                    }`}
                  >
                    {mobileTitle.length} / 52 letters {mobileTitle.length > 52 ? "(Gets cut off on phones)" : "(Fits cleanly)"}
                  </span>
                </div>
                <input
                  type="text"
                  value={mobileTitle}
                  onChange={(e) => setMobileTitle(e.target.value)}
                  placeholder="Type your video title to test mobile wrapping..."
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </Card>

          <FeedSimulator
            initialViewMode="mobile"
            thumbnailUrl={thumbnailPreviewUrl || mobileThumbUrl}
            title={mobileTitle || analyzedTitle || "Your Candidate Video Title"}
            channelName={channelName}
            niche={analyzedCategory}
            region={analyzedRegion}
            clashRisk={false}
          />
        </div>
      )}

      {/* Mode A: Single Package Analysis */}
      {activeTab === "analyze" && (
        <div className="space-y-6">
          {status === "IDLE" && (
            <PackageInput
              onAnalyze={handleAnalyze}
              onLoadSample={(sampleKey) => {
                const sample = getSamplePackage(sampleKey)
                setAnalysisResult(sample.result)
                setThumbnailPreviewUrl(sample.thumbnailSvgUrl)
                setAnalyzedTitle(sample.title)
                setStatus("SUCCESS")
              }}
              isLoading={false}
              initialTitle={searchParams.get("title") || searchParams.get("q") || searchParams.get("topic") || ""}
              initialCategory="Entertainment"
              initialRegion="IN"
            />
          )}

          {status === "ANALYZING" && <AnalysisLoading />}

          {status === "ERROR" && (
            <div className="p-8 rounded-2xl border border-destructive/20 bg-destructive/5 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">
                  Audit Failed
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  {errorMessage || "An unexpected error occurred during analysis."}
                </p>
              </div>
              <div className="pt-2">
                <Button onClick={handleReset} variant="outline" className="rounded-xl">
                  Try Again
                </Button>
              </div>
            </div>
          )}

          {status === "SUCCESS" && analysisResult && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              {/* Top Reset Action */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="rounded-xl text-xs font-semibold"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Audit Another Video
                </Button>

                <div className="flex items-center gap-2">
                  {analysisResult.data.archetype && (
                    <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-red-600/10 text-red-600 border border-red-600/20">
                      {analysisResult.data.archetype.name}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground font-mono">
                    ID: {analysisResult.metadata.analysis_id.slice(0, 8)}
                  </span>
                </div>
              </div>

              {/* 1. Score & Executive Verdict Header */}
              <VerdictHeader
                score={analysisResult.data.score}
                tier={analysisResult.data.tier}
                masterReport={analysisResult.data.master_report}
                aiStatus={analysisResult.data.ai?.status}
              />

              {/* 2. Interactive YouTube Mobile & Desktop Feed Simulator */}
              {thumbnailPreviewUrl && (
                <FeedSimulator
                  thumbnailUrl={thumbnailPreviewUrl}
                  title={analyzedTitle || analysisResult.metadata.title || "Video Packaging"}
                  channelName={analysisResult.data.channel_dna?.channel_title || "Your Channel"}
                  niche={analyzedCategory}
                  region={analyzedRegion}
                  clashRisk={analysisResult.data.weaknesses?.some(w => w.toLowerCase().includes("danger zone") || w.toLowerCase().includes("timestamp"))}
                  warnings={analysisResult.data.weaknesses}
                />
              )}

              {/* 3. 1-Click Alternative High-Converting Title Hooks & Thumbnail Fix Playbook */}
              <HookStudio
                currentTitle={analyzedTitle || analysisResult.metadata.title || ""}
                archetypeName={analysisResult.data.archetype?.name || "General Hybrid"}
                suggestedAngles={analysisResult.data.master_report?.recommended_angles}
                titleSuggestions={analysisResult.data.master_report?.title_suggestions}
                thumbnailFixes={analysisResult.data.master_report?.thumbnail_fixes}
              />

              {/* 3.5 Thumbnail-to-Transcript Promise Audit (USP) */}
              {analysisResult.data.transcript_promise_audit && (
                <div id="transcript-audit-section">
                  <TranscriptPromiseCard
                    audit={analysisResult.data.transcript_promise_audit}
                  />
                </div>
              )}

              {/* 4. Competing YouTube Videos on This Topic */}
              {analysisResult.data.master_report?.competitor_map && (
                <CompetitorBenchmarkCard
                  competitorMap={analysisResult.data.master_report.competitor_map}
                  draftTitle={analyzedTitle || analysisResult.metadata.title || ""}
                />
              )}

              {/* 4.5 YouTube Description SEO & Search Ranking */}
              {analysisResult.data.master_report?.description_seo && (
                <DescriptionSeoCard
                  seo={analysisResult.data.master_report.description_seo}
                />
              )}

              {/* 5. Thumbnail Originality & Formula Saturation Check */}
              {analysisResult.data.originality && (
                <OriginalityCard
                  originality={analysisResult.data.originality}
                />
              )}

              {/* 5. #1 Primary Bottleneck */}
              <div id="primary-bottleneck-section">
                <PrimaryBottleneck
                masterReport={analysisResult.data.master_report}
                />
              </div>

              {/* 6. Actionable Content Angles */}
              {analysisResult.data.master_report?.recommended_angles && (
                <ActionAngles
                  angles={analysisResult.data.master_report.recommended_angles}
                />
              )}

              {/* 7. Topic Intelligence Sparkline */}
              {analysisResult.data.topic_intelligence && (
                <div id="topic-intelligence-section">
                <TopicIntelligenceView
                  topicData={analysisResult.data.topic_intelligence}
                />
              </div>
              )}

              {/* 8. Prioritized Optimization Checklist */}
              <SeverityChecklist
                improvements={analysisResult.data.improvements}
                optimizationPlan={analysisResult.data.master_report?.optimization_plan}
              />

              {/* 9. Easy Creator Viewpoint Check */}
              <CreatorFeedbackPrompt
                placement="analysis_verdict"
                contextLabel={`Score ${analysisResult.data.score} (${analysisResult.data.tier}) · ${analyzedTitle || "Audit"}`}
                compact
              />

              {/* 10. Closed-Loop Feedback: Track Real YouTube Performance */}
              <OutcomeTracker
                analysisId={analysisResult.metadata.analysis_id}
                predictedScore={analysisResult.data.score}
                predictedTier={analysisResult.data.tier}
              />

              {/* 10. Pre-Upload Visual & Phone Screen Check */}
              <div id="expandable-evidence-section">
                <ExpandableEvidence
                  title={analyzedTitle || analysisResult.metadata.title || ""}
                  factors={analysisResult.data.factors}
                  strengths={analysisResult.data.strengths}
                  weaknesses={analysisResult.data.weaknesses}
                  channelDna={analysisResult.data.channel_dna}
                  engineVersion={analysisResult.data.engine_version}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode B: A/B Variant Comparison (Strictly 2 Variants) */}
      {activeTab === "compare" && (
        <form onSubmit={handleCompareSubmit} className="space-y-6">
          <Card className="p-6 sm:p-8 border-[#EAEFF4] bg-white rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  A/B Split Test (Option A vs Option B)
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  Compare 2 thumbnail and title ideas side-by-side before publishing.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold shrink-0">
                2 Variants Only
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {variants.slice(0, 2).map((variant, idx) => (
                <div
                  key={variant.id}
                  className="p-5 rounded-2xl border border-[#EAEFF4] bg-[#F8FAFC] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Option {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {idx === 0 ? "Idea A" : "Idea B"}
                    </span>
                  </div>

                  {/* Thumbnail Upload Drop Area */}
                  <div
                    onClick={() => {
                      const input = document.getElementById(`file-input-${idx}`)
                      input?.click()
                    }}
                    className={`relative aspect-video rounded-xl border-2 border-dashed ${
                      variant.preview ? "border-primary/50" : "border-border hover:border-primary/40"
                    } flex items-center justify-center cursor-pointer overflow-hidden bg-background transition-colors`}
                  >
                    {variant.preview ? (
                      <img
                        src={variant.preview}
                        alt={`Variant ${String.fromCharCode(65 + idx)}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-4">
                        <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                        <p className="text-xs font-medium text-foreground">
                          Upload Thumbnail
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          1280x720 recommended
                        </p>
                      </div>
                    )}
                    <input
                      id={`file-input-${idx}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleVariantFile(idx, file)
                      }}
                    />
                  </div>

                  {/* Title Input */}
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1 block">
                      Working Title
                    </label>
                    <input
                      type="text"
                      value={variant.title}
                      onChange={(e) => handleVariantTitle(idx, e.target.value)}
                      placeholder="e.g. How I Built a $10M Company in 1 Year"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              ))}
            </div>

            {compareError && (
              <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-sm text-destructive">
                {compareError}
              </div>
            )}

            <Button
              type="submit"
              disabled={compareLoading}
              size="lg"
              className="w-full h-14 text-base rounded-xl mt-8"
            >
              {compareLoading ? "Evaluating Variants..." : "Compare Variants"}
            </Button>
          </Card>

          {/* Comparison Results */}
          {compareResult?.all_variants && (
            <Card className="p-8 space-y-6">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-xl font-bold text-foreground">
                  Comparison Verdict
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {compareResult.all_variants.map((variant: any, i: number) => {
                  const isWinner = variant.rank === 1
                  return (
                    <div
                      key={i}
                      className={`p-6 rounded-2xl border ${
                        isWinner
                          ? "bg-amber-50 border-amber-200"
                          : "bg-muted/20 border-border"
                      } space-y-4`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-muted-foreground">
                          Rank #{variant.rank}
                        </span>
                        {isWinner && (
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500 text-white uppercase tracking-wider">
                            Predicted Winner
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className={`text-4xl font-black ${isWinner ? 'text-amber-600' : 'text-foreground'}`}>
                          {variant.score}
                        </span>
                        <span className="text-xs font-bold text-muted-foreground">
                          / 100 (Tier {variant.tier})
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-foreground truncate">
                        {variant.name}
                      </p>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}
        </form>
      )}
    </div>
  )
}

export default function AnalyzePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-96 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      }
    >
      <AnalyzeContent />
    </Suspense>
  )
}
