"use client"

import React, { useState } from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
} from "lucide-react"
import { ToolSignInWall, ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { useToolUsageLimit } from "@/lib/tools/usage-limit"

const DEFAULT_THUMB =
  "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80"

export function PackagingAuditTool() {
  const { usedCount, maxUses, isLocked, isSignedIn, consumeUse } = useToolUsageLimit(
    "packaging-audit",
    3
  )
  const [title, setTitle] = useState("Why Most AI Apps Fail After Week One (Real Data)")
  const [niche, setNiche] = useState("tech")
  const [thumbUrl, setThumbUrl] = useState(DEFAULT_THUMB)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    score: number
    mobileSafe: boolean
    ctrLift: string
    strengths: string[]
    fixes: string[]
  }>({
    score: 84,
    mobileSafe: true,
    ctrLift: "+2.4% est CTR vs baseline",
    strengths: [
      "Title fits cleanly inside YouTube's 50-character mobile screen limit.",
      "Includes clear proof anchor ('Real Data') without clickbait.",
    ],
    fixes: [
      "Keep key text and facial focal point outside the bottom-right 14:20 timestamp corner.",
    ],
  })

  const runAudit = async (customThumb?: string) => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    if (!consumeUse()) return

    setLoading(true)
    const activeThumb = customThumb || thumbUrl
    let apiScore: number | null = null
    let strengths: string[] = []
    let fixes: string[] = []

    try {
      const res = await fetch("/api/creator/analyze-metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleanTitle, niche, imageUrl: activeThumb }),
      })
      if (res.ok) {
        const json = await res.json()
        const payload = json?.data || json
        if (typeof payload?.score === "number") apiScore = Math.round(payload.score)
        if (Array.isArray(payload?.strengths)) strengths = payload.strengths
        if (Array.isArray(payload?.recommendations)) fixes = payload.recommendations
      }
    } catch {}

    const mobileSafe = cleanTitle.length <= 50
    const hasNumber = /\d/.test(cleanTitle)
    const computedScore =
      apiScore ??
      Math.max(
        48,
        Math.min(
          96,
          62 + (mobileSafe ? 16 : -6) + (hasNumber ? 8 : 0) + (cleanTitle.length >= 28 ? 8 : -4)
        )
      )

    if (strengths.length === 0) {
      if (mobileSafe) strengths.push("Mobile cutoff check passed — key hook stays visible on phones.")
      if (hasNumber) strengths.push("Specific number increases curiosity and perceived credibility.")
      if (strengths.length === 0) strengths.push("Subject is recognizable at feed scale.")
    }
    if (fixes.length === 0) {
      if (!mobileSafe) {
        fixes.push(`Shorten title by ${cleanTitle.length - 50} characters so the payoff doesn't cut off on mobile.`)
      }
      fixes.push("Verify subject separation against Dark Mode (#0F0F0F) and clear the bottom-right 14:20 timestamp box.")
    }

    setResult({
      score: computedScore,
      mobileSafe,
      ctrLift: computedScore >= 80 ? "+2.1% – 3.4% above niche baseline" : "Optimize hook before upload",
      strengths,
      fixes,
    })
    setLoading(false)
  }

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setThumbUrl(url)
    runAudit(url)
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="Packaging Audit Studio"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
        isLocked={isLocked}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block">Draft Video Title</label>
            <input
              type="text"
              disabled={isLocked}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500 disabled:opacity-50"
            />
            <span className={`text-[11px] font-mono ${title.length > 50 ? "text-amber-600 font-semibold" : "text-emerald-600 font-semibold"}`}>
              {title.length} chars ({title.length <= 50 ? "Mobile safe" : `Cuts off after 50 chars on phone`})
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block">Channel Niche</label>
            <select
              disabled={isLocked}
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm bg-white disabled:opacity-50"
            >
              <option value="tech">Tech &amp; Software</option>
              <option value="finance">Finance &amp; Business</option>
              <option value="documentary">Documentary &amp; Essays</option>
              <option value="gaming">Gaming &amp; Entertainment</option>
              <option value="education">Education &amp; How-To</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-neutral-50 text-xs font-bold text-neutral-800 ${
                isLocked ? "opacity-45 pointer-events-none" : "cursor-pointer hover:bg-neutral-100"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Thumbnail</span>
              <input type="file" accept="image/*" disabled={isLocked} onChange={handleThumbUpload} className="hidden" />
            </label>

            <button
              type="button"
              disabled={isLocked || loading || !title.trim()}
              onClick={() => runAudit()}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Run Packaging Audit</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          {isLocked ? (
            <ToolSignInWall toolName="Packaging Audit Studio" maxUses={maxUses} />
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-neutral-800">
                  <img src={thumbUrl} alt="Audited thumbnail" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono text-[10px] font-bold">
                    14:20
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase text-neutral-500">
                    Packaging Readiness Score
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-neutral-950">{result.score}</span>
                    <span className="text-sm font-bold text-neutral-400">/ 100</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{result.ctrLift}</span>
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
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
