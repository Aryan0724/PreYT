"use client"

import React, { useState } from "react"
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Hash,
  Search,
  Sparkles,
} from "lucide-react"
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
    <Card className="p-5 sm:p-7 space-y-5 bg-white border-slate-200 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600 shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Complete YouTube Description &amp; Search SEO
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase">
                Ready to Paste
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {seo.source_line ||
                "Structured 150-char search hook, summary, chapters, keywords, and hashtags built for YouTube Search."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => copyText(seo.optimized_description, "full")}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0 transition-colors"
        >
          {copiedKey === "full" ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>
            {copiedKey === "full"
              ? "Copied Full Description"
              : "Copy Full Description"}
          </span>
        </button>
      </div>

      {/* What works vs what to avoid (grounded in competitor descriptions) */}
      {((seo.what_works && seo.what_works.length > 0) ||
        (seo.avoid && seo.avoid.length > 0)) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {seo.what_works && seo.what_works.length > 0 && (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>What works in this topic</span>
              </div>
              <ul className="space-y-1.5 text-xs text-emerald-950 leading-relaxed">
                {seo.what_works.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold mt-0.5">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {seo.avoid && seo.avoid.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>What to avoid</span>
              </div>
              <ul className="space-y-1.5 text-xs text-amber-950 leading-relaxed">
                {seo.avoid.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold mt-0.5">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* First 150 chars shown in Search */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            First 2 Lines Shown in YouTube Search ({seo.search_hook.length} / 150 chars)
          </span>
          <button
            type="button"
            onClick={() => copyText(seo.search_hook, "hook")}
            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            {copiedKey === "hook" ? (
              <Check className="w-3 h-3" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copiedKey === "hook" ? "Copied" : "Copy Lines 1–2"}</span>
          </button>
        </div>
        <p className="text-sm font-medium text-slate-900 leading-relaxed">
          {seo.search_hook}
        </p>
      </div>

      {/* Full description + Chapters / Keywords / Hashtags */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Complete Description Draft ({seo.optimized_description.length} chars)
            </span>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] text-slate-800 leading-relaxed">
            {seo.optimized_description}
          </pre>
        </div>

        <div className="lg:col-span-5 space-y-3.5">
          {seo.chapters && seo.chapters.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Suggested Chapters
                </span>
                <button
                  type="button"
                  onClick={() => copyText(seo.chapters.join("\n"), "chapters")}
                  className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "chapters" ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === "chapters" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <ul className="space-y-1.5 text-xs font-mono text-slate-800">
                {seo.chapters.map((ch) => (
                  <li key={ch}>{ch}</li>
                ))}
              </ul>
            </div>
          )}

          {seo.hashtags && seo.hashtags.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                  <Hash className="w-3 h-3 text-blue-600" />
                  <span>Hashtags (3–5 max)</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyText(seo.hashtags!.join(" "), "hashtags")}
                  className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "hashtags" ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === "hashtags" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {seo.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200/80 text-xs font-semibold text-blue-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {seo.target_keywords && seo.target_keywords.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>Search Keywords &amp; Tags</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(seo.target_keywords.join(", "), "tags")
                  }
                  className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "tags" ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === "tags" ? "Copied Tags" : "Copy Tags"}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {seo.target_keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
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
