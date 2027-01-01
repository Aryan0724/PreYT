"use client"

import React, { useState } from "react"
import { AlertTriangle, CheckCircle2, Clock, ShieldCheck } from "lucide-react"
import { ToolTrialBanner } from "@/components/tools/tool-usage-gate"
import { openToolAuthModal, useToolUsageLimit } from "@/lib/tools/usage-limit"
import { trackFunnelEvent } from "@/lib/analytics/events"

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "what", "when",
  "into", "about", "just", "have", "will", "how", "why", "you", "are", "was",
  "not", "all", "can", "out", "get", "dont", "did", "does", "so", "to", "in",
  "of", "on", "a", "an", "is", "it", "my", "i",
])

const FLUFF_RULES = [
  { pattern: /\b(hey guys|what is up guys|welcome back to my channel)\b/i, tip: 'Cut greeting ("Hey guys / Welcome back") — deliver the title promise in sentence 1.' },
  { pattern: /\b(before we start|subscribe|hit the bell|like this video)\b/i, tip: "Remove early subscribe asks — earn trust in the first 30 seconds first." },
  { pattern: /\b(sorry i haven't posted|been a while|quick announcement)\b/i, tip: "Remove upload apologies — new viewers click away fast." },
]

const SAMPLE_TITLE = "Why 90% of Small Channels Quit Before 10K Views"
const SAMPLE_SCRIPT =
  "Most small channels don't quit because their editing is bad — they quit because they lose half their audience before second 20. Here are the three fixes that doubled our first-hour retention."

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
}

function evaluateHook(t: string, s: string) {
  const titleWords = Array.from(new Set(tokenize(t)))
  const scriptTokens = new Set(tokenize(s))
  const matched = titleWords.filter((w) => scriptTokens.has(w) || s.toLowerCase().includes(w))
  const missing = titleWords.filter((w) => !matched.includes(w))
  const matchPct = titleWords.length > 0 ? Math.round((matched.length / titleWords.length) * 100) : 100
  const wordCount = s.split(/\s+/).filter(Boolean).length
  const estSeconds = Math.max(3, Math.round(wordCount / 2.5))
  const warnings = FLUFF_RULES.filter((r) => r.pattern.test(s)).map((r) => r.tip)
  if (estSeconds > 35) {
    warnings.push("Your intro takes over 35 seconds spoken (~2.5 words/sec). Tighten to 15–25 seconds.")
  }

  const score = Math.max(
    35,
    Math.min(98, 55 + Math.round((matchPct / 100) * 35) + (warnings.length === 0 ? 8 : -warnings.length * 12))
  )

  return { score, matchPct, estSeconds, matched, missing, warnings }
}

export function HookCheckerTool() {
  const { usedCount, maxUses, isSignedIn, canRunCheck, recordCompletedRun } = useToolUsageLimit("hook-checker")
  const [title, setTitle] = useState("")
  const [script, setScript] = useState("")
  const [checked, setChecked] = useState<(ReturnType<typeof evaluateHook> & { isSample?: boolean }) | null>(null)

  const runCheck = () => {
    const t = title.trim()
    const s = script.trim()
    if (!t || !s) return
    if (!canRunCheck("hook_checker")) return

    const res = evaluateHook(t, s)
    recordCompletedRun()
    setChecked({ ...res, isSample: false })
    trackFunnelEvent("tool_use", { tool: "hook_checker" })
    trackFunnelEvent("tool_result_view", { tool: "hook_checker" })
  }

  const runSample = () => {
    setTitle(SAMPLE_TITLE)
    setScript(SAMPLE_SCRIPT)
    setChecked({ ...evaluateHook(SAMPLE_TITLE, SAMPLE_SCRIPT), isSample: true })
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <ToolTrialBanner
        toolName="First 30s Hook Checker"
        usedCount={usedCount}
        maxUses={maxUses}
        isSignedIn={isSignedIn}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="hc-title" className="text-xs font-bold text-neutral-700 block">
              Video Title Promise
            </label>
            <input
              id="hc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Paste your video title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hc-script" className="text-xs font-bold text-neutral-700 block">
              First 30 Seconds Spoken Script
            </label>
            <textarea
              id="hc-script"
              rows={5}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Paste your opening 2–4 spoken sentences"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!title.trim() || !script.trim()}
              onClick={runCheck}
              className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Check 30s Hook Match</span>
            </button>
            <button
              type="button"
              onClick={runSample}
              className="py-3 px-4 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold cursor-pointer"
            >
              Try with a sample
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          {!checked ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center space-y-2 h-full flex flex-col items-center justify-center">
              <p className="text-sm font-semibold text-neutral-700">Your result appears here</p>
              <p className="text-xs text-neutral-500">
                Enter your title and opening script — or click &ldquo;Try with a sample&rdquo;.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-4">
              {checked.isSample && (
                <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
                  Sample result
                </div>
              )}

              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase text-neutral-500">
                    Intro Retention Fit Score
                  </div>
                  <div className="text-3xl font-black text-neutral-950">{checked.score} / 100</div>
                </div>
                <div className="text-right space-y-1">
                  <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-neutral-700 bg-white border border-neutral-200 px-2.5 py-1 rounded-lg">
                    <Clock className="w-3.5 h-3.5 text-red-600" />
                    <span>~{checked.estSeconds}s spoken</span>
                  </div>
                  <div className="text-[11px] text-neutral-500">{checked.matchPct}% title keyword match</div>
                </div>
              </div>

              {checked.matched.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-emerald-800">Promise Keywords Reinforced Early</div>
                  <div className="flex flex-wrap gap-1.5">
                    {checked.matched.map((w) => (
                      <span key={w} className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {checked.missing.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-amber-800">Title Words Missing From Opening Line</div>
                  <div className="flex flex-wrap gap-1.5">
                    {checked.missing.map((w) => (
                      <span key={w} className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-neutral-200">
                {checked.warnings.length === 0 ? (
                  <div className="flex items-start gap-2 text-xs text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Zero filler warnings detected — opening line confirms what the viewer clicked for right away.</span>
                  </div>
                ) : (
                  checked.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-amber-800">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))
                )}
              </div>

              {!checked.isSample && (
                <div className="pt-2 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => openToolAuthModal("save_report")}
                    className="text-xs font-semibold text-neutral-900 underline underline-offset-2 hover:text-red-600 cursor-pointer"
                  >
                    Save this report (free account)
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
