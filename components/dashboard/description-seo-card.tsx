"use client"

import React, { useState } from "react"
import { Check, Copy, Search, Sparkles } from "lucide-react"
import { Card } from "@/components/ui/card"
import type { DescriptionSeoGuidance } from "@/lib/types/analysis"

export function DescriptionSeoCard({ seo }: { seo?: DescriptionSeoGuidance }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  if (!seo) return null

  const copyText = (text: string, key: string) => {
    if (typeof navigator === "undefined") return
    navigator.clipboard?.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  return (
    <Card className="p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-600/20 flex items-center justify-center text-emerald-600 shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-foreground">
                YouTube Description SEO &amp; Search Ranking
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase">
                Ready to Paste
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Structured opening 150-character search hook, chapters, and target search phrases to help YouTube index and rank this video.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => copyText(seo.optimized_description, "full")}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
        >
          {copiedKey === "full" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedKey === "full" ? "Copied Full Description" : "Copy Full Description"}</span>
        </button>
      </div>

      {/* First 150 chars shown in Search */}
      <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            First 2 Lines Shown in YouTube Search ({seo.search_hook.length} / 150 chars)
          </span>
          <button
            type="button"
            onClick={() => copyText(seo.search_hook, "hook")}
            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            {copiedKey === "hook" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copiedKey === "hook" ? "Copied" : "Copy Lines 1–2"}</span>
          </button>
        </div>
        <p className="text-sm font-medium text-foreground leading-relaxed">
          {seo.search_hook}
        </p>
      </div>

      {/* Full description + Keywords grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-xl bg-background border border-border space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
            Full Search-Optimized Description Draft
          </span>
          <pre className="whitespace-pre-wrap font-sans text-xs text-foreground leading-relaxed">
            {seo.optimized_description}
          </pre>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {seo.chapters && seo.chapters.length > 0 && (
            <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Suggested Chapters
                </span>
                <button
                  type="button"
                  onClick={() => copyText(seo.chapters.join("\n"), "chapters")}
                  className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "chapters" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === "chapters" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <ul className="space-y-1 text-xs font-mono text-foreground">
                {seo.chapters.map((ch) => (
                  <li key={ch}>{ch}</li>
                ))}
              </ul>
            </div>
          )}

          {seo.target_keywords && seo.target_keywords.length > 0 && (
            <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>Search Keywords &amp; Tags</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyText(seo.target_keywords.join(", "), "tags")}
                  className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "tags" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === "tags" ? "Copied Tags" : "Copy Tags"}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {seo.target_keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2.5 py-1 rounded-lg bg-background border border-border text-xs font-medium text-foreground"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
