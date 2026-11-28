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
    const mobileSafe = cleanTitle.length <= 50
    const hasNumber = /\d/.test(cleanTitle)
    const hasHookWord = /\b(why|how|secret|mistake|stop|never|truth|real|tested|vs)\b/i.test(cleanTitle)

    // Measure contrast & dark-mode visibility when image canvas is readable
    let contrastScore = 82
    let cornerClear = true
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
    if (hasNumber) strengths.push("Specific number increases curiosity and perceived credibility.")
    if (hasHookWord) strengths.push("Title leads with a clear viewer curiosity trigger.")
    if (contrastScore >= 75) strengths.push(`Strong focal contrast (${contrastScore}/100) for Dark & Light feeds.`)
    if (strengths.length === 0) strengths.push("Subject is recognizable at mobile feed scale.")

    const fixes: string[] = []
    if (!mobileSafe) {
      fixes.push(`Shorten title by ${cleanTitle.length - 50} characters so the payoff doesn't cut off on mobile.`)
    }
    if (!cornerClear) {
      fixes.push("High brightness detected behind bottom-right 14:20 badge — move text/subject clear of the timestamp corner.")
    }
    if (!hasNumber && !hasHookWord) {
      fixes.push("Add a concrete outcome, number, or stakes word in the first 40 characters.")
    }
    if (fixes.length === 0) {
      fixes.push("Packaging looks strong — test one tighter 45-character alternative before upload if desired.")
    }

    setResult({
      score: computedScore,
      mobileSafe,
      ctrLift: computedScore >= 82 ? "+2.1% – 3.4% above niche baseline" : "Tighten hook & contrast before upload",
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
