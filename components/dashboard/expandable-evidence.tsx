"use client"

import React, { useState } from "react"
import { VisualFactors, ChannelDna } from "@/lib/types/analysis"
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Palette,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
} from "lucide-react"

export interface ExpandableEvidenceProps {
  title?: string
  factors?: VisualFactors
  strengths?: string[]
  weaknesses?: string[]
  channelDna?: ChannelDna
  engineVersion?: string
}

const MOBILE_LIMIT = 50

export function ExpandableEvidence({
  title = "",
  factors = {},
  strengths = [],
  weaknesses = [],
}: ExpandableEvidenceProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [activeTab, setActiveTab] = useState<"visual" | "mobile" | "criteria">("visual")

  const brightness = factors.brightness ?? 136
  const contrastRatio = factors.wcag_contrast_ratio ?? 5.4
  const saturation = factors.saturation ?? 60
  const mobileReadability = factors.mobile_readability ?? 80
  const colorPalette: string[] = factors.color_palette || ["#0F172A", "#1E293B", "#2563EB", "#F8FAFC"]
  const timestampSafeScore = factors.timestamp_safe_score ?? 90

  const cleanTitle = title.trim()
  const visibleMobilePart = cleanTitle.slice(0, MOBILE_LIMIT)
  const cutOffPart = cleanTitle.slice(MOBILE_LIMIT)
  const isTruncated = cleanTitle.length > MOBILE_LIMIT

  const contrastPass = contrastRatio >= 4.5
  const darkModePass = brightness >= 38 && brightness <= 220
  const safeZonePass = timestampSafeScore >= 75

  return (
    <div className="w-full bg-background border rounded-3xl overflow-hidden shadow-sm transition-all text-left">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 sm:p-8 flex items-center justify-between hover:bg-muted/30 transition-all cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-600">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-base font-bold text-foreground">
                Pre-Upload Visual &amp; Phone Screen Check
              </h4>
              <span className="px-2.5 py-0.5 text-[10px] font-semibold rounded-md bg-muted text-muted-foreground border border-border">
                Readability &amp; Safe Zones
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Check thumbnail contrast against YouTube Dark Mode, bottom-right timer overlap, and phone title cutoff.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground shrink-0">
          <span>{isOpen ? "Collapse" : "Inspect Checks"}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-6 sm:p-8 pt-0 border-t border-border space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/40 rounded-xl border border-border w-fit text-xs font-semibold mt-4">
            <button
              type="button"
              onClick={() => setActiveTab("visual")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "visual" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Thumbnail Readiness</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("mobile")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "mobile" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Phone Title Cutoff ({MOBILE_LIMIT} chars)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("criteria")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "criteria" ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>What We Check</span>
            </button>
          </div>

          {activeTab === "visual" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-muted/20 border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-foreground">Subject-to-Background Pop</span>
                    <span className={`text-xs font-mono font-bold ${contrastPass ? "text-emerald-600" : "text-amber-600"}`}>
                      {contrastRatio.toFixed(1)} : 1
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {contrastPass
                      ? "Strong visual separation so your subject stands out in small feed cards."
                      : "Low separation (< 4.5:1). Add stronger rim lighting, larger text, or a darker backdrop behind your subject."}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-muted/20 border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-foreground">Dark Mode Edge Visibility</span>
                    <span className={`text-xs font-mono font-bold ${darkModePass ? "text-emerald-600" : "text-amber-600"}`}>
                      {darkModePass ? "Clear" : "Too Dark/Bright"}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {darkModePass
                      ? "Brightness and midtones stay distinct against YouTube's #0F0F0F dark background."
                      : "Image edges may blend into dark feeds or wash out white text. Add a subtle highlight or dark gradient behind text."}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-muted/20 border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-foreground">Bottom-Right Timer Clearance</span>
                    <span className={`text-xs font-mono font-bold ${safeZonePass ? "text-emerald-600" : "text-red-600"}`}>
                      {safeZonePass ? "Clear" : "Overlap Risk"}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {safeZonePass
                      ? "Bottom-right ~24% × 26% area looks clear for YouTube's video timestamp badge."
                      : "Important text or detail sits near the bottom-right corner where YouTube covers it with the video duration badge."}
                  </p>
                </div>
              </div>

              {colorPalette && colorPalette.length > 0 && (
                <div className="p-4 rounded-2xl bg-muted/20 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                    <Palette className="w-4 h-4 text-blue-600" />
                    <span>Main Colors in Your Thumbnail ({Math.round(mobileReadability)}/100 mobile legibility · {Math.round(saturation)}% color punch)</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {colorPalette.map((hex, i) => (
                      <div key={i} className="flex items-center gap-1.5 bg-background border px-2.5 py-1 rounded-lg text-xs font-mono">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="font-semibold text-foreground">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "mobile" && (
            <div className="p-5 rounded-2xl bg-muted/20 border border-border space-y-4">
              <div className="space-y-1">
                <h5 className="text-sm font-bold text-foreground">
                  What Viewers Actually See on Mobile Phones
                </h5>
                <p className="text-xs text-muted-foreground">
                  YouTube cuts off titles around character 50 on small phone screens. Anything past that gets hidden behind &ldquo;...&rdquo;. Put the core promise before letter 50.
                </p>
              </div>

              {cleanTitle ? (
                <div className="p-4 rounded-xl bg-background border space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">Phone Screen Preview</span>
                    <span className={`font-mono font-bold ${isTruncated ? "text-amber-600" : "text-emerald-600"}`}>
                      {cleanTitle.length} / {MOBILE_LIMIT} chars {isTruncated ? "(Clips on mobile)" : "(Fits cleanly)"}
                    </span>
                  </div>
                  <p className="text-base font-bold leading-snug">
                    <span className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">
                      {visibleMobilePart}
                    </span>
                    {isTruncated && (
                      <span className="text-red-500/75 line-through decoration-red-400/70 ml-0.5">
                        {cutOffPart}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isTruncated
                      ? `Hidden behind "..." on phones: "${cutOffPart.trim()}". Move those words earlier or tighten the phrasing.`
                      : "Your entire title stays visible without truncation on phone feeds."}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Enter a title to preview exact mobile cutoff placement.
                </p>
              )}
            </div>
          )}

          {activeTab === "criteria" && (
            <div className="p-5 rounded-2xl bg-muted/20 border border-border space-y-4">
              <div>
                <h5 className="text-sm font-bold text-foreground">
                  How PreYT Evaluates Your Upload Package
                </h5>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Practical pre-publish checks combining thumbnail contrast measurement, mobile title truncation rules, opening script review, and live YouTube topic comparisons.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { feature: "Title Clarity & 50-Char Mobile Fit", weight: 30, desc: "Checks whether your hook fits before mobile truncation without stacking multiple topics." },
                  { feature: "Thumbnail Readability & Safe Zone", weight: 30, desc: "Checks subject separation, dark-mode legibility, 2–4 word text discipline, and bottom-right corner clearance." },
                  { feature: "Opening 30s Script / Transcript Delivery", weight: 25, desc: "Verifies whether the spoken opening delivers on the title and thumbnail without slow greetings." },
                  { feature: "Live Niche Competitor Differentiation", weight: 15, desc: "Compares your title framing and search keywords against real competing YouTube videos on the same topic." },
                ].map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-background border space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground">{item.feature}</span>
                      <span className="font-mono font-semibold text-blue-600">{item.weight}%</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {strengths.length > 0 && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                <span className="text-[10px] uppercase font-bold text-emerald-700 block tracking-wider">
                  What&apos;s Working
                </span>
                <ul className="space-y-1.5">
                  {strengths.map((s, i) => (
                    <li key={i} className="text-xs text-foreground flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {weaknesses.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                <span className="text-[10px] uppercase font-bold text-amber-700 block tracking-wider">
                  Things to Tighten Before Upload
                </span>
                <ul className="space-y-1.5">
                  {weaknesses.map((w, i) => (
                    <li key={i} className="text-xs text-foreground flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
