"use client"

import React, { useMemo, useState } from "react"
import {
  Sparkles,
  Copy,
  Check,
  Image as ImageIcon,
  Wrench,
  Type,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import {
  diagnoseTitleIssues,
  generateSmartTitleAlternatives,
  generateThumbnailFixPlaybook,
} from "@/lib/packaging-suggestions"
import type {
  ThumbnailFixGuidance,
  TitleSuggestionItem,
} from "@/lib/types/analysis"

export interface HookStudioProps {
  currentTitle: string
  archetypeName?: string
  suggestedAngles?: { angle: string; reason: string }[]
  titleSuggestions?: TitleSuggestionItem[]
  thumbnailFixes?: ThumbnailFixGuidance
}

export function HookStudio({
  currentTitle,
  archetypeName = "General Hybrid",
  suggestedAngles = [],
  titleSuggestions,
  thumbnailFixes,
}: HookStudioProps) {
  const [copiedIdx, setCopiedIdx] = useState<string | null>(null)

  const titleIssues = useMemo(
    () => diagnoseTitleIssues(currentTitle),
    [currentTitle]
  )

  const formulas: TitleSuggestionItem[] = useMemo(() => {
    if (Array.isArray(titleSuggestions) && titleSuggestions.length > 0) {
      return titleSuggestions.slice(0, 3)
    }
    if (Array.isArray(suggestedAngles) && suggestedAngles.length > 0) {
      const looksLikeRealTitles = suggestedAngles.every(
        (a) =>
          a.angle &&
          a.angle.split(/\s+/).length >= 4 &&
          !/^(contrarian truth|curiosity gap|proof of concept)$/i.test(a.angle.trim())
      )
      if (looksLikeRealTitles) {
        return suggestedAngles.slice(0, 3).map((a, idx) => ({
          category:
            idx === 0
              ? "Curiosity Hook"
              : idx === 1
              ? "Contrast Angle"
              : "Story Stakes",
          title: a.angle,
          character_count: a.angle.length,
          safe_mobile: a.angle.length <= 52,
          why_it_works: a.reason,
        }))
      }
    }
    return generateSmartTitleAlternatives(currentTitle).slice(0, 3)
  }, [titleSuggestions, suggestedAngles, currentTitle])

  const playbook: ThumbnailFixGuidance = useMemo(() => {
    if (thumbnailFixes && thumbnailFixes.how_to_fix?.length > 0) {
      return thumbnailFixes
    }
    return generateThumbnailFixPlaybook(currentTitle)
  }, [thumbnailFixes, currentTitle])

  const handleCopy = (text: string, key: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedIdx(key)
      setTimeout(() => setCopiedIdx(null), 2000)
    }
  }

  return (
    <div className="space-y-6">
      {/* 0. What's Wrong With Your Current Title (Explicit Diagnostics) */}
      <Card className="p-6 border bg-card text-card-foreground space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h3 className="text-base font-bold text-foreground">
              What to Fix in Your Current Title
            </h3>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-muted border">
            {currentTitle.length} / 50 chars (phone cutoff)
          </span>
        </div>

        {/* Exact Mobile Cutoff Visual Bar */}
        {currentTitle.trim().length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                <span>How your title looks on phones:</span>
              </span>
              <span className={currentTitle.trim().length > 50 ? "text-amber-700" : "text-emerald-700"}>
                {currentTitle.trim().length > 50
                  ? `${currentTitle.trim().length - 50} chars hidden behind "..."`
                  : "Full title visible"}
              </span>
            </div>
            <p className="text-sm font-bold leading-snug">
              <span className="text-slate-900">{currentTitle.trim().slice(0, 50)}</span>
              {currentTitle.trim().length > 50 && (
                <span className="text-red-500/75 line-through decoration-red-400">
                  {currentTitle.trim().slice(50)}
                </span>
              )}
            </p>
          </div>
        )}

        <div className="space-y-2.5">
          {titleIssues.map((item, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                item.severity === "high"
                  ? "bg-red-50/70 border-red-200/80"
                  : item.severity === "medium"
                  ? "bg-amber-50/70 border-amber-200/80"
                  : "bg-emerald-50/70 border-emerald-200/80"
              }`}
            >
              {item.severity === "ok" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    item.severity === "high" ? "text-red-600" : "text-amber-600"
                  }`}
                />
              )}
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-foreground">
                  {item.issue}
                </div>
                <div className="text-xs text-muted-foreground leading-relaxed">
                  {item.fix}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 1. Title Alternatives */}
      <Card className="p-6 border bg-card text-card-foreground space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-bold text-foreground">
                Stronger Title Alternatives (Mobile-Safe)
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Clean single-hook rewrites calibrated for {archetypeName} — under 52 characters so phones don&apos;t cut off your ending.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {formulas.map((formula, idx) => {
            const copyKey = `title-${idx}`
            return (
              <div
                key={idx}
                className="p-4 rounded-xl border bg-muted/20 hover:border-primary/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded-md bg-background border">
                      {formula.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                        formula.safe_mobile
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      <Smartphone className="w-3 h-3" />
                      {formula.safe_mobile ? "Fits Mobile" : "Trim Slightly"}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-foreground leading-snug">
                    &ldquo;{formula.title}&rdquo;
                  </h4>

                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {formula.why_it_works}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px]">
                  <span
                    className={`font-mono font-medium ${
                      formula.safe_mobile
                        ? "text-muted-foreground"
                        : "text-amber-600 font-bold"
                    }`}
                  >
                    {formula.character_count} chars{" "}
                    {formula.safe_mobile ? "(Safe)" : "(Cutoff >52)"}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCopy(formula.title, copyKey)}
                    className="px-2.5 py-1 rounded-md bg-background border hover:bg-muted text-foreground text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedIdx === copyKey ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* 2. How to Fix Your Thumbnail (3-4 Word Rule & Concrete Visual Fixes) */}
      <Card className="p-6 border bg-card text-card-foreground space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-red-600" />
              <h3 className="text-base font-bold text-foreground">
                How to Fix Your Thumbnail &amp; Title Pairing
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {playbook.visual_diagnosis}
            </p>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
            3–4 Word Thumbnail Rule
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Type className="w-3.5 h-3.5 text-primary" />
            <span>Put Only 3–4 Words on the Thumbnail (Never Repeat the Title):</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {playbook.thumbnail_text_ideas.map((textHook, idx) => {
              const copyKey = `thumb-${idx}`
              const wordCount = textHook.split(/\s+/).filter(Boolean).length
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border bg-muted/20 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-black tracking-tight text-foreground">
                      {textHook}
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground">
                      {wordCount} {wordCount === 1 ? "word" : "words"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(textHook, copyKey)}
                    className="p-1.5 rounded-lg bg-background border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    title="Copy thumbnail text"
                  >
                    {copiedIdx === copyKey ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/60">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Wrench className="w-3.5 h-3.5 text-amber-600" />
              <span>How to Fix the Thumbnail</span>
            </div>
            <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
              {playbook.how_to_fix.map((fix, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-foreground mt-0.5">{i + 1}.</span>
                  <span>{fix}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Title Rules That Pair With This Thumbnail</span>
            </div>
            <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
              {playbook.title_patterns_to_use.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-foreground mt-0.5">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}
