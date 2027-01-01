"use client"

import React, { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
} from "lucide-react"
import { ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { openToolAuthModal, useToolUsageLimit } from "@/lib/tools/usage-limit"
import { SAMPLE_THUMBNAIL_DATA_URI } from "@/lib/tools/sample-thumb"
import { trackFunnelEvent } from "@/lib/analytics/events"

interface AuditResult {
  score: number
  mobileSafe: boolean
  summary: string
  strengths: string[]
  fixes: string[]
  isSample?: boolean
}

const SAMPLE_TITLE = "Why Most Creators Lose Clicks Before Second 1"

async function evaluatePackaging(cleanTitle: string, activeThumb: string): Promise<Omit<AuditResult, "isSample">> {
  const mobileSafe = cleanTitle.length <= 50
  const hasNumber = /\d/.test(cleanTitle)
  const hasHookWord = /\b(why|how|secret|mistake|stop|never|truth|real|tested|vs)\b/i.test(cleanTitle)

  let contrastScore = 82
  let cornerClear = true
  if (activeThumb) {
    try {
      const img = new Image()
      img.crossOrigin = "anonymous"
      await new Promise<void>((resolve) => {
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas")
            const ctx = canvas.getContext("2d")
            if (ctx) {
              canvas.width = 160
              canvas.height = 90
              ctx.drawImage(img, 0, 0, 160, 90)
              const { data } = ctx.getImageData(0, 0, 160, 90)
              let sum = 0
              let sq = 0
              let cornerLum = 0
              let cornerCount = 0
              const pixels = data.length / 4
              for (let y = 0; y < 90; y++) {
                for (let x = 0; x < 160; x++) {
                  const idx = (y * 160 + x) * 4
                  const lum = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]
                  sum += lum
                  sq += lum * lum
                  if (x > 118 && y > 64) {
                    cornerLum += lum
                    cornerCount++
                  }
                }
              }
              const mean = sum / pixels
              const std = Math.sqrt(Math.max(0, sq / pixels - mean * mean))
              contrastScore = Math.max(55, Math.min(96, Math.round(48 + std * 0.75)))
              if (cornerCount > 0 && cornerLum / cornerCount > 195) {
                cornerClear = false
              }
            }
          } catch {}
          resolve()
        }
        img.onerror = () => resolve()
        img.src = activeThumb
      })
    } catch {}
  }

  const computedScore = Math.max(
    48,
    Math.min(
      97,
      Math.round(
        contrastScore * 0.45 +
          45 +
          (mobileSafe ? 12 : -8) +
          (hasNumber ? 6 : 0) +
          (hasHookWord ? 5 : 0) +
          (cornerClear ? 4 : -6)
      )
    )
  )

  const strengths: string[] = []
  if (mobileSafe) strengths.push("Mobile cutoff check passed — key hook stays visible on phones.")
  if (hasNumber) strengths.push("Specific number clarifies the promise.")
  if (hasHookWord) strengths.push("Title leads with a clear viewer curiosity trigger.")
  if (activeThumb && contrastScore >= 75) {
    strengths.push(`Strong focal contrast (${contrastScore}/100) for Dark & Light feeds.`)
  }
  if (strengths.length === 0) strengths.push("Title structure is readable at mobile feed scale.")

  const fixes: string[] = []
  if (!mobileSafe) {
    fixes.push(`Shorten title by ${cleanTitle.length - 50} characters so the payoff doesn't cut off on mobile.`)
  }
  if (activeThumb && !cornerClear) {
    fixes.push("High brightness detected behind bottom-right 14:20 badge — move text/subject clear of the timestamp corner.")
  }
  if (!activeThumb) {
    fixes.push("Upload a 16:9 thumbnail image to run pixel contrast and timestamp corner checks.")
  }
  if (!hasNumber && !hasHookWord) {
    fixes.push("Add a concrete outcome, number, or stakes word in the first 40 characters.")
  }
  if (fixes.length === 0) {
    fixes.push("Keep key text and facial focal point outside the bottom-right 14:20 timestamp corner.")
  }

  return {
    score: computedScore,
    mobileSafe,
    summary: mobileSafe ? "Mobile cutoff passed" : "Shorten title for mobile feeds",
    strengths,
    fixes,
  }
}

function PackagingAuditToolInner() {
  const searchParams = useSearchParams()
  const initialTitle = searchParams.get("title") || ""

  const { usedCount, maxUses, isSignedIn, canRunCheck, recordCompletedRun } = useToolUsageLimit(
    "packaging-audit"
  )
  const [title, setTitle] = useState(initialTitle)
  const [niche, setNiche] = useState("tech")
  const [thumbUrl, setThumbUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AuditResult | null>(null)

  const runAudit = async (customThumb?: string) => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    if (!canRunCheck("packaging_audit")) return

    setLoading(true)
    const activeThumb = customThumb ?? thumbUrl
    const evaluated = await evaluatePackaging(cleanTitle, activeThumb)
    recordCompletedRun()
    setResult({ ...evaluated, isSample: false })
    trackFunnelEvent("tool_use", { tool: "packaging_audit" })
    trackFunnelEvent("tool_result_view", { tool: "packaging_audit" })
    setLoading(false)
  }

  const runSample = async () => {
    setTitle(SAMPLE_TITLE)
    setThumbUrl(SAMPLE_THUMBNAIL_DATA_URI)
    setLoading(true)
    const evaluated = await evaluatePackaging(SAMPLE_TITLE, SAMPLE_THUMBNAIL_DATA_URI)
    setResult({ ...evaluated, isSample: true })
    setLoading(false)
  }

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setThumbUrl(url)
    if (title.trim()) {
      void runAudit(url)
    }
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Packaging Audit Studio"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="pa-title" className="text-xs font-bold text-neutral-700 block">
              Draft Video Title
            </label>
            <input
              id="pa-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Paste your YouTube video title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500"
            />
            <span
              className={`text-[11px] font-mono ${
                title.length > 50 ? "text-amber-600 font-semibold" : "text-neutral-500 font-semibold"
              }`}
            >
              {title.length}/50 chars ({title.length <= 50 ? "Mobile safe" : "Cuts off after 50 chars on phone"})
            </span>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pa-niche" className="text-xs font-bold text-neutral-700 block">
              Channel Niche
            </label>
            <select
              id="pa-niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              <option value="tech">Tech &amp; Software</option>
              <option value="finance">Finance &amp; Business</option>
              <option value="documentary">Documentary &amp; Essays</option>
              <option value="gaming">Gaming &amp; Entertainment</option>
              <option value="education">Education &amp; How-To</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-neutral-50 text-xs font-bold text-neutral-800 cursor-pointer hover:bg-neutral-100">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Thumbnail</span>
              <input type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
            </label>

            <button
              type="button"
              disabled={loading || !title.trim()}
              onClick={() => void runAudit()}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Run Packaging Audit</span>
            </button>

            <button
              type="button"
              onClick={() => void runSample()}
              className="px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold cursor-pointer"
            >
              Try with a sample
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          {!result ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-neutral-700">Your result appears here</p>
              <p className="text-xs text-neutral-500">
                Enter a title, optionally upload a thumbnail, and click &ldquo;Run Packaging Audit&rdquo; — or click &ldquo;Try with a sample&rdquo;.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-5">
              {result.isSample && (
                <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
                  Sample result
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-neutral-800 flex items-center justify-center">
                  {thumbUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbUrl} alt="Audited thumbnail" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-neutral-400 px-4 text-center">No thumbnail uploaded</span>
                  )}
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold">
                    14:20
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase text-neutral-500">
                    Packaging Check Score
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-neutral-950">{result.score}</span>
                    <span className="text-sm font-bold text-neutral-400">/ 100</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{result.summary}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{result.mobileSafe ? "Mobile title clear" : "Long title truncates on phone"}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-200">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-emerald-800">What Works</div>
                  {result.strengths.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-neutral-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold text-amber-800">Pre-Upload Fixes</div>
                  {result.fixes.map((f, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-neutral-700">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              {!result.isSample && (
                <div className="pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50/70 border border-red-200 px-4 py-3 mt-2">
                  <div className="text-xs text-neutral-800">
                    <strong>Want to save this audit &amp; unlock AI rewrites?</strong>{" "}
                    <span className="text-neutral-600">Create a free account (150 credits/month).</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openToolAuthModal("save_report")}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    Sign up free →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function PackagingAuditTool() {
  return (
    <Suspense fallback={<div className="rounded-3xl border border-neutral-200 bg-white p-8 text-sm text-neutral-500">Loading tool...</div>}>
      <PackagingAuditToolInner />
    </Suspense>
  )
}
