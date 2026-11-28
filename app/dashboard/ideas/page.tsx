"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Loader2,
  Search,
  Smartphone,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Youtube,
  Zap,
} from "lucide-react"
import { generateIdeas, type IdeaOutput, type ReferenceVideoItem } from "@/lib/api/ideas"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"

const SAMPLE_TOPICS = [
  "How ancient women invented fire",
  "Why electric cars lose range in winter",
  "Budget home recording studio setup",
  "How to learn coding from scratch",
  "Personal finance habits in your 20s",
]

function formatViews(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

function IdeasContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTopicParam = searchParams.get("topic")

  const [inputTopic, setInputTopic] = useState(
    initialTopicParam ? initialTopicParam.replace(/-/g, " ") : "How ancient women invented fire"
  )
  const [activeTopicName, setActiveTopicName] = useState(
    initialTopicParam ? initialTopicParam.replace(/-/g, " ") : "How ancient women invented fire"
  )
  const [ideas, setIdeas] = useState<IdeaOutput[]>([])
  const [referenceVideos, setReferenceVideos] = useState<ReferenceVideoItem[]>([])
  const [refFilter, setRefFilter] = useState<"all" | "good" | "bad">("all")
  const [generating, setGenerating] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [quickTopics, setQuickTopics] = useState<string[]>(SAMPLE_TOPICS)

  useEffect(() => {
    let active = true
    fetch("/api/cms/public", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: { siteConfig?: { hooksQuickTopics?: string[] } } } | null) => {
        const list = json?.data?.siteConfig?.hooksQuickTopics
        if (active && Array.isArray(list) && list.length > 0) {
          setQuickTopics(list)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const handleGenerate = useCallback(async (overrideTopic?: string) => {
    const clean = (overrideTopic ?? inputTopic).trim()
    if (!clean) return
    if (overrideTopic) setInputTopic(clean)

    setGenerating(true)
    setErrorMsg(null)
    setActiveTopicName(clean)

    try {
      const res = await generateIdeas(clean, "US")
      setIdeas(res.ideas || [])
      setReferenceVideos(res.reference_videos || [])
      setRefFilter("all")
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not generate title ideas right now.")
    } finally {
      setGenerating(false)
    }
  }, [inputTopic])

  useEffect(() => {
    const startTopic = initialTopicParam
      ? initialTopicParam.replace(/-/g, " ")
      : "How ancient women invented fire"
    handleGenerate(startTopic)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopicParam])

  const copyTitle = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const goodRefs = referenceVideos.filter((v) => v.performance_status === "good")
  const badRefs = referenceVideos.filter((v) => v.performance_status === "bad")
  const visibleRefs =
    refFilter === "good"
      ? goodRefs
      : refFilter === "bad"
      ? badRefs
      : referenceVideos

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PreYT AI Hooks</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Title Ideas, Opening Hooks &amp; Real Video Examples
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Enter any topic or keyword. Get natural, phone-friendly video titles and opening lines — plus see real videos already uploaded on YouTube, which ones did well, and why others got fewer views.
          </p>
        </div>
      </div>

      {/* Topic Input */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#EAEFF4] space-y-4">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
          What is your next video about?
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={inputTopic}
              onChange={(e) => setInputTopic(e.target.value)}
              placeholder="e.g. How ancient women invented fire, budget camera setup, coding interview..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-slate-900 focus:outline-none focus:border-blue-500"
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            />
          </div>
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={generating || !inputTopic.trim()}
            className="h-11 px-5 rounded-xl text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            <span>{generating ? "Thinking..." : "Get Titles & Video Breakdown"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-slate-400 mr-1">Try examples:</span>
          {quickTopics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleGenerate(t)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                activeTopicName.toLowerCase() === t.toLowerCase()
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {/* ─── SECTION 1: NATURAL SUGGESTED TITLES & OPENING HOOKS ─── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Suggested Titles &amp; Opening Hooks for &ldquo;{activeTopicName}&rdquo;
            </h2>
            <p className="text-xs text-slate-500">
              Written cleanly for real viewers — short enough so phones don&apos;t cut them off.
            </p>
          </div>
        </div>

        {generating ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-[#EAEFF4]">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <p className="text-xs text-slate-500">
              Checking existing YouTube videos on this topic and writing tailored titles...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ideas.map((idea, index) => {
              const charCount = idea.title_concept.length
              const isMobileSafe = charCount <= 52
              const cardId = idea.idea_id || String(index)

              return (
                <div
                  key={cardId}
                  className="rounded-2xl border border-[#EAEFF4] bg-white p-5 hover:border-blue-200 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                        {idea.angle}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          isMobileSafe
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        <Smartphone className="w-3 h-3" />
                        <span>
                          {charCount} chars · {isMobileSafe ? "Fits on phone" : "Shorten slightly"}
                        </span>
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 leading-snug">
                      {idea.title_concept}
                    </h3>

                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4] space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                        Say this in your first 10 seconds
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        &ldquo;{idea.hook}&rdquo;
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">Why people click:</strong> {idea.why_now}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EAEFF4] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => copyTitle(idea.title_concept, cardId)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === cardId ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Title</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/lab?title=${encodeURIComponent(
                          idea.title_concept
                        )}&hook=${encodeURIComponent(idea.hook)}`}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1"
                      >
                        <span>Check Opening Hook</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/dashboard/analyze?title=${encodeURIComponent(idea.title_concept)}`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Test in Studio</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* ─── SECTION 2: REAL UPLOADED VIDEOS ON THIS KEYWORD (DOING GOOD VS BAD) ─── */}
      <section className="rounded-2xl border border-[#EAEFF4] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Youtube className="w-4 h-4 text-red-600 fill-red-600" />
              <span>
                Videos Already Uploaded for &ldquo;{activeTopicName}&rdquo;
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              See which videos beat their channel&apos;s normal views (and how) vs which ones got fewer views (and why).
            </p>
          </div>

          {referenceVideos.length > 0 && (
            <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs w-fit">
              <button
                type="button"
                onClick={() => setRefFilter("all")}
                className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                  refFilter === "all" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
                }`}
              >
                All ({referenceVideos.length})
              </button>
              <button
                type="button"
                onClick={() => setRefFilter("good")}
                className={`px-3 py-1 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  refFilter === "good" ? "bg-white text-emerald-700 shadow-2xs" : "text-slate-600"
                }`}
              >
                <ThumbsUp className="w-3 h-3" />
                <span>Doing Well ({goodRefs.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRefFilter("bad")}
                className={`px-3 py-1 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  refFilter === "bad" ? "bg-white text-amber-700 shadow-2xs" : "text-slate-600"
                }`}
              >
                <ThumbsDown className="w-3 h-3" />
                <span>Got Fewer Views ({badRefs.length})</span>
              </button>
            </div>
          )}
        </div>

        {generating ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : visibleRefs.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F8FAFC] border border-[#EAEFF4] text-center text-xs text-slate-500">
            {referenceVideos.length > 0
              ? "No videos fell into this specific filter for that search — switch back to All above."
              : "No public YouTube videos were returned for this exact query right now."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleRefs.map((v) => {
              const isGood = v.performance_status === "good"
              const isBad = v.performance_status === "bad"
              return (
                <div
                  key={v.video_id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    isGood
                      ? "border-emerald-200 bg-emerald-50/25"
                      : isBad
                      ? "border-amber-200 bg-amber-50/25"
                      : "border-[#EAEFF4] bg-[#F8FAFC]"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row gap-3.5">
                    <div className="sm:w-44 shrink-0 aspect-video rounded-lg overflow-hidden bg-slate-200 relative">
                      <img
                        src={v.thumbnail_url}
                        alt={v.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isGood
                              ? "bg-emerald-600 text-white"
                              : isBad
                              ? "bg-amber-600 text-white"
                              : "bg-slate-700 text-white"
                          }`}
                        >
                          {isGood ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : null}
                          <span>
                            {isGood
                              ? `Doing Well (${v.performance_ratio.toFixed(1)}× avg)`
                              : isBad
                              ? `Underperforming (${v.performance_ratio.toFixed(1)}× avg)`
                              : `Steady (${v.performance_ratio.toFixed(1)}× avg)`}
                          </span>
                        </span>
                      </div>

                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                        {v.title}
                      </h3>

                      <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                        <span className="truncate">{v.channel_name}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700 shrink-0">
                          <Eye className="w-3 h-3" />
                          {formatViews(v.video_views)} views
                        </span>
                      </p>
                    </div>
                  </div>

                  <p
                    className={`text-xs leading-relaxed p-3 rounded-lg border bg-white ${
                      isGood
                        ? "border-emerald-100 text-emerald-950"
                        : isBad
                        ? "border-amber-100 text-amber-950"
                        : "border-slate-200 text-slate-700"
                    }`}
                  >
                    {v.how_or_why}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <Link
                      href={`/dashboard/analyze?title=${encodeURIComponent(v.title)}`}
                      className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Test &amp; beat this title</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>

                    <a
                      href={v.youtube_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                    >
                      <span>Watch on YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <CreatorFeedbackPrompt
        placement="discover_hub"
        contextLabel={`PreYT AI Hooks: ${activeTopicName}`}
        compact
      />
    </div>
  )
}

export default function IdeasPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      }
    >
      <IdeasContent />
    </Suspense>
  )
}
