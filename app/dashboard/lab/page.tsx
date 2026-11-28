"use client"

import React, { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "what", "when",
  "into", "about", "just", "have", "will", "how", "why", "you", "are", "was",
  "not", "all", "can", "out", "get", "dont", "did", "does", "so", "to", "in",
  "of", "on", "a", "an", "is", "it", "my", "i",
])

const FLUFF_PHRASES = [
  { pattern: /\b(hey guys|what is up guys|welcome back to my channel)\b/i, tip: 'Cut "Hey guys / Welcome back" greetings — jump right into what the viewer clicked for.' },
  { pattern: /\b(before we start|subscribe|hit the bell|like this video)\b/i, tip: "Do not ask viewers to like or subscribe in the first 30 seconds — earn attention first." },
  { pattern: /\b(sorry i haven't posted|been a while|quick announcement)\b/i, tip: "Skip upload apologies — new viewers don't know your schedule and click away." },
  { pattern: /\b(let me give you some background|first a quick story|history of)\b/i, tip: "Start with the stakes or result before background context." },
]

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/(\d),(\d)/g, "$1$2")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
}

function HookCheckContent() {
  const searchParams = useSearchParams()
  const [title, setTitle] = useState("")
  const [introScript, setIntroScript] = useState("")
  const [hasChecked, setHasChecked] = useState(false)
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  useEffect(() => {
    const qTitle = searchParams.get("title")
    const qHook = searchParams.get("hook")
    if (qTitle) setTitle(qTitle)
    if (qHook) {
      setIntroScript(qHook)
      if (qTitle) setHasChecked(true)
    }
  }, [searchParams])

  const analysis = useMemo(() => {
    const cleanTitle = title.trim()
    const cleanScript = introScript.trim()
    if (!cleanTitle || !cleanScript) return null

    const titleKeywords = Array.from(new Set(tokenize(cleanTitle)))
    const scriptTokens = new Set(tokenize(cleanScript))

    const matchedKeywords = titleKeywords.filter(
      (kw) => scriptTokens.has(kw) || cleanScript.toLowerCase().includes(kw)
    )
    const missingKeywords = titleKeywords.filter((kw) => !matchedKeywords.includes(kw))

    const matchPct =
      titleKeywords.length > 0
        ? Math.round((matchedKeywords.length / titleKeywords.length) * 100)
        : 100

    const wordCount = cleanScript.split(/\s+/).filter(Boolean).length
    const estSeconds = Math.round(wordCount / 2.5) // ~150 spoken words/min = 2.5 words/sec

    const foundFluff = FLUFF_PHRASES.filter((f) => f.pattern.test(cleanScript)).map((f) => f.tip)

    // Check first sentence directness
    const firstSentence = cleanScript.split(/[.!?]/)[0]?.trim() || ""
    const firstSentenceWords = firstSentence.split(/\s+/).filter(Boolean).length

    let score = 55
    score += Math.round((matchPct / 100) * 35)
    if (foundFluff.length === 0) score += 10
    else score -= foundFluff.length * 14
    if (firstSentenceWords > 24) score -= 8
    if (wordCount < 20) score -= 8
    score = Math.max(15, Math.min(98, score))

    const verdict =
      score >= 78
        ? "Strong Opening — Pays off your title right away"
        : score >= 55
        ? "Okay Start — A few small edits will hold more viewers"
        : "High Drop-Off Risk — Viewers may leave before 0:30"

    const rewrites = [
      `Right now we're testing ${cleanTitle.replace(/^[Ii]\s+/, "")} — and within the next few minutes you'll see the exact result without wasting time.`,
      `Most people get "${cleanTitle}" completely wrong. Here is what actually happens when you put it to the test in real life.`,
    ]

    return {
      score,
      verdict,
      matchPct,
      matchedKeywords,
      missingKeywords,
      wordCount,
      estSeconds,
      foundFluff,
      firstSentenceWords,
      rewrites,
    }
  }, [title, introScript])

  const loadSample = (kind: "good" | "weak") => {
    if (kind === "good") {
      setTitle("I Lived on $5 a Day in Tokyo for 7 Days")
      setIntroScript(
        "Most people think Tokyo is impossibly expensive, so for the next 7 days my total food and survival budget is strictly 5 dollars a day. No hotel breakfast, no emergency card — if I run out of yen on day five, the challenge ends immediately."
      )
    } else {
      setTitle("Why My Home Studio Costs $200 But Looks Like $5,000")
      setIntroScript(
        "Hey guys, welcome back to my channel! Sorry I haven't posted in a few weeks, life has been super busy. Before we start, please hit that subscribe button and leave a comment below. Anyway, let me give you some background on when I bought my first camera back in college."
      )
    }
    setHasChecked(true)
  }

  const copyLine = (line: string, idx: number) => {
    navigator.clipboard.writeText(line)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 1800)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>First 30 Seconds Check</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            First 30s Intro Hook Check
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Make sure the first 30 seconds of your video match what viewers clicked for in your title — and spot slow greetings before you hit record.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadSample("good")}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer"
          >
            Try Strong Example
          </button>
          <button
            type="button"
            onClick={() => loadSample("weak")}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold cursor-pointer"
          >
            Try Weak Example
          </button>
        </div>
      </div>

      {/* Input Card */}
      <Card className="p-6 border-[#EAEFF4] bg-white rounded-2xl space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            1. Your Video Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., I Tested 7 Cheap Microphones Against a $1,000 Studio Mic"
            className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-slate-900 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Your Opening Script (First 30s)
            </label>
            <span className="text-xs text-slate-400 font-mono whitespace-nowrap shrink-0">
              {introScript.trim() ? `${introScript.trim().split(/\s+/).length} words` : "0 words"}
            </span>
          </div>
          <textarea
            rows={4}
            value={introScript}
            onChange={(e) => setIntroScript(e.target.value)}
            placeholder="Paste what you plan to say right when the video starts..."
            className="w-full p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
          />
        </div>

        <Button
          type="button"
          onClick={() => setHasChecked(true)}
          disabled={!title.trim() || !introScript.trim()}
          className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
        >
          Check My First 30 Seconds
        </Button>
      </Card>

      {/* Results */}
      {hasChecked && analysis && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Top Score Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Opening Hook Score
              </p>
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-3xl font-black tabular-nums ${
                    analysis.score >= 78
                      ? "text-emerald-600"
                      : analysis.score >= 55
                      ? "text-amber-600"
                      : "text-red-600"
                  }`}
                >
                  {analysis.score}
                </span>
                <span className="text-xs text-slate-400 font-semibold">/ 100</span>
              </div>
              <p className="text-xs font-semibold text-slate-700">{analysis.verdict}</p>
            </Card>

            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Title Promise Match
              </p>
              <p className="text-3xl font-black text-slate-900 tabular-nums">{analysis.matchPct}%</p>
              <p className="text-xs text-slate-600">
                {analysis.matchPct >= 60
                  ? "Your intro quickly confirms what the title promised."
                  : "Your intro doesn't mention key words from your title yet."}
              </p>
            </Card>

            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Spoken Length</span>
              </p>
              <p className="text-3xl font-black text-slate-900 tabular-nums">
                ~{analysis.estSeconds}s
              </p>
              <p className="text-xs text-slate-600">
                {analysis.wordCount} words · First sentence is {analysis.firstSentenceWords} words
                {analysis.firstSentenceWords > 24 ? " (try making line 1 punchier)" : " (good pace)"}
              </p>
            </Card>
          </div>

          {/* Detailed Checks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                Does Your Intro Match Your Title?
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Title words viewers hear right away:</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matchedKeywords.length > 0 ? (
                      analysis.matchedKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                        >
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">None yet — mention your title topic in sentence 1.</span>
                    )}
                  </div>
                </div>

                {analysis.missingKeywords.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-amber-700 mb-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Title words missing from your intro:</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.missingKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-5 border-[#EAEFF4] bg-white rounded-2xl space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                Slow-Start &amp; Filler Check
              </h2>
              {analysis.foundFluff.length > 0 ? (
                <div className="space-y-2.5">
                  {analysis.foundFluff.map((tip, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Clean opening! No slow &ldquo;hey guys&rdquo; greetings or early subscribe interruptions detected.
                  </span>
                </div>
              )}
            </Card>
          </div>

          {/* Alternative Spoken Openers */}
          <Card className="p-5 sm:p-6 border-[#EAEFF4] bg-white rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <h2 className="text-sm font-bold text-slate-900">
                  Punchier Opening Lines You Can Use
                </h2>
              </div>
              <Link
                href={`/dashboard/analyze?title=${encodeURIComponent(title)}`}
                className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Check Thumbnail + Title Together</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {analysis.rewrites.map((line, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <p className="text-xs sm:text-sm text-slate-800 font-medium">&ldquo;{line}&rdquo;</p>
                  <button
                    type="button"
                    onClick={() => copyLine(line, i)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIdx === i ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <CreatorFeedbackPrompt
        placement="analysis_verdict"
        contextLabel="First 30s Hook Check"
        compact
      />
    </div>
  )
}

export default function HookCheckPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading hook check...</div>}>
      <HookCheckContent />
    </Suspense>
  )
}
