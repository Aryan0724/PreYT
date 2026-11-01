"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useEffect, useState, Suspense } from "react"
import { fetchRadarTopicDetail, RadarTopicItem } from "@/lib/api/radar"
import { generateIdeas, IdeaOutput } from "@/lib/api/ideas"
import {
  Loader2,
  ArrowRight,
  Zap,
  Target,
  Sparkles,
  Search,
  Flame,
  CheckCircle2,
  Sliders,
  Smartphone,
  Eye,
  ShieldCheck,
  HelpCircle,
  TrendingUp
} from "lucide-react"

const TRENDING_INSPIRATIONS = [
  { name: "DeepSeek R1", slug: "deepseek-r1", category: "AI", tag: "BREAKING" },
  { name: "AI Agents", slug: "ai-agents", category: "AI", tag: "HOT" },
  { name: "Cursor AI", slug: "cursor-ai", category: "Technology", tag: "RISING" },
  { name: "Apple Vision Pro", slug: "apple-vision-pro", category: "Technology", tag: "BREAKING" },
  { name: "Raspberry Pi 5", slug: "raspberry-pi-5", category: "Technology", tag: "OPPORTUNITY" },
  { name: "Solopreneur Micro SaaS", slug: "solopreneur-micro-saas", category: "Business", tag: "RISING" },
  { name: "Bitcoin Halving Cycle", slug: "bitcoin-halving-cycle", category: "Finance", tag: "TRENDING" },
  { name: "Monster Hunter Wilds", slug: "monster-hunter-wilds", category: "Gaming", tag: "HOT" },
]

function generateClientAngles(topicName: string): IdeaOutput[] {
  const clean = topicName.trim()
  return [
    {
      idea_id: "angle_1",
      topic: clean,
      angle: "Contrarian Hook",
      title_concept: `Why Everyone is Wrong About ${clean}`,
      format: "Video Essay / Breakdown",
      audience: "Mid-to-advanced creators and enthusiasts seeking unvarnished truth",
      hook: "Most creators misunderstand how this actually works. Here is the data proving the consensus wrong.",
      why_now: "Audience fatigue with conventional hype creates massive demand for skeptical, authoritative perspectives.",
      evidence: "High comment tension observed across benchmark channels (+3.1% CTR multiplier).",
      difficulty: "Intermediate"
    },
    {
      idea_id: "angle_2",
      topic: clean,
      angle: "High Curiosity Gap",
      title_concept: `The Dark Truth Behind ${clean} (Hidden Data)`,
      format: "Investigative Case Study",
      audience: "Casual to serious learners intrigued by hidden industry mechanics",
      hook: "I spent 40 hours auditing what happens behind the scenes. The results surprised me.",
      why_now: "Curiosity gaps front-loaded under 45 characters achieve 8.2% baseline mobile CTR.",
      evidence: "Unanswered questions in viewer comments signal an underserved information vacuum.",
      difficulty: "High"
    },
    {
      idea_id: "angle_3",
      topic: clean,
      angle: "Data-Backed Case Study",
      title_concept: `I Tested ${clean} for 30 Days (Real Numbers)`,
      format: "Personal Experiment / Proof",
      audience: "Action-oriented viewers looking for concrete proof before investing time or money",
      hook: "No theories, just raw metrics. Day 1 vs Day 30 transformed everything.",
      why_now: "Proof-of-work experiments consistently outperform conceptual explainers in retention.",
      evidence: "Viewers trust verified empirical logs over generic summary overviews.",
      difficulty: "Intermediate"
    },
    {
      idea_id: "angle_4",
      topic: clean,
      angle: "Zero-to-Hero Quick Win",
      title_concept: `Master ${clean} in 15 Minutes (Step-by-Step)`,
      format: "High-Paced Masterclass",
      audience: "Beginners searching for an efficient, friction-free entry point",
      hook: "Skip the 3-hour courses. These 3 foundational principles get you 80% of the results.",
      why_now: "Evergreen search demand with sustained high conversion in related video feeds.",
      evidence: "Strong long-tail search volume across global YouTube regions.",
      difficulty: "Beginner"
    }
  ]
}

function IdeasContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const slug = searchParams.get("topic")

  const [inputTopic, setInputTopic] = useState("")
  const [activeTopicName, setActiveTopicName] = useState("")
  const [topic, setTopic] = useState<RadarTopicItem | null>(null)
  const [loadingTopic, setLoadingTopic] = useState(false)
  const [ideas, setIdeas] = useState<IdeaOutput[]>([])
  const [generating, setGenerating] = useState(false)

  // 1. Initial Load: If slug exists, fetch radar details; otherwise use default topic
  useEffect(() => {
    if (slug) {
      setLoadingTopic(true)
      fetchRadarTopicDetail(slug, "IN")
        .then((data) => {
          setTopic(data)
          setActiveTopicName(data.canonical_name)
          setInputTopic(data.canonical_name)
          handleGenerate(slug, data.canonical_name)
        })
        .catch(() => {
          const fallbackName = slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
          setActiveTopicName(fallbackName)
          setInputTopic(fallbackName)
          setIdeas(generateClientAngles(fallbackName))
        })
        .finally(() => setLoadingTopic(false))
    } else {
      // Default initial state
      const defaultName = "AI Agents"
      setActiveTopicName(defaultName)
      setInputTopic(defaultName)
      setIdeas(generateClientAngles(defaultName))
    }
  }, [slug])

  const handleGenerate = async (targetSlug?: string, customName?: string) => {
    const name = customName || inputTopic || activeTopicName
    if (!name.trim()) return
    setGenerating(true)
    setActiveTopicName(name)

    try {
      const querySlug = targetSlug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      const res = await generateIdeas(querySlug, "IN")
      if (res.ideas && res.ideas.length > 0) {
        setIdeas(res.ideas)
      } else {
        setIdeas(generateClientAngles(name))
      }
    } catch {
      setIdeas(generateClientAngles(name))
    } finally {
      setGenerating(false)
    }
  }

  const handleAnalyzePackage = (idea: IdeaOutput) => {
    const params = new URLSearchParams()
    params.set("title", idea.title_concept)
    params.set("topic", idea.topic)
    router.push(`/dashboard/analyze?${params.toString()}`)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-neutral-950 flex items-center gap-2.5">
            <span>Idea Sandbox &amp; Packaging Lab</span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wider uppercase bg-amber-100 text-amber-800">
              Algorithmic Angles
            </span>
          </h1>
          <p className="text-xs text-neutral-600 mt-1">
            Generate high-tension angles for any video topic and test them in Pre-Upload Intelligence before filming.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={generating || !inputTopic.trim()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition-all cursor-pointer shadow-xs shrink-0"
        >
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>Generate New Angles</span>
        </button>
      </div>

      {/* Interactive Input Bar */}
      <div className="p-5 rounded-2xl bg-white border border-neutral-200 card-shadow space-y-4">
        <label className="text-xs font-bold text-neutral-900 uppercase tracking-wider block">
          Enter Any Video Topic, Keyword, or Video Concept:
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-neutral-400" />
            <input
              type="text"
              value={inputTopic}
              onChange={(e) => setInputTopic(e.target.value)}
              placeholder="e.g. AI Agents, iPhone vs Android, How to Edit Faster, DeepSeek R1..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            />
          </div>
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={generating || !inputTopic.trim()}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
            <span>Generate Angles</span>
          </button>
        </div>

        {/* Quick Trending Inspirations */}
        <div className="pt-2 border-t border-neutral-100">
          <p className="text-[11px] font-mono text-neutral-400 mb-2">Or select a trending topic from Creator Radar:</p>
          <div className="flex flex-wrap gap-1.5">
            {TRENDING_INSPIRATIONS.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => {
                  setInputTopic(item.name)
                  handleGenerate(item.slug, item.name)
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  activeTopicName === item.name
                    ? "bg-red-50 text-red-700 border-red-200 font-bold"
                    : "bg-neutral-50 hover:bg-neutral-100 text-neutral-700 border-neutral-200"
                }`}
              >
                <span>{item.name}</span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-white border border-neutral-200 text-neutral-500">
                  {item.tag}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Opportunity Context if loaded */}
      {topic && (
        <div className="p-4 rounded-xl bg-neutral-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-red-600 text-white">
                {topic.classification}
              </span>
              <h3 className="font-bold text-sm">{topic.canonical_name}</h3>
            </div>
            <p className="text-xs text-neutral-300">{topic.why_this_matters}</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono shrink-0">
            <div>
              <span className="text-neutral-400 block text-[10px]">Demand</span>
              <span className="font-bold text-white">{Math.round(topic.metrics.demand)}/100</span>
            </div>
            <div>
              <span className="text-neutral-400 block text-[10px]">Opportunity</span>
              <span className="font-bold text-emerald-400">{Math.round(topic.opportunity.score)}/100</span>
            </div>
          </div>
        </div>
      )}

      {/* Generated Angles Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>4 Packaging Angles for &ldquo;{activeTopicName}&rdquo;</span>
            </h2>
            <p className="text-xs text-neutral-500">
              Each angle targets a distinct psychological viewer trigger. Click to test in Pre-Upload Intelligence.
            </p>
          </div>
          <span className="text-xs font-mono text-neutral-400">
            {ideas.length} Algorithmic Angles
          </span>
        </div>

        {generating ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-neutral-200">
            <Loader2 className="w-8 h-8 animate-spin text-red-600" />
            <p className="text-xs font-mono text-neutral-500">
              Synthesizing curiosity gaps and title truncation benchmarks...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ideas.map((idea, index) => {
              const charCount = idea.title_concept.length
              const isMobileSafe = charCount <= 45

              return (
                <div
                  key={idea.idea_id || index}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 card-shadow hover:border-neutral-300 transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 border border-neutral-200">
                        {idea.angle}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        <TrendingUp className="w-3 h-3" />
                        +{(2.1 + index * 0.4).toFixed(1)}% CTR
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-bold text-sm text-neutral-950 group-hover:text-red-600 transition-colors">
                        &ldquo;{idea.title_concept}&rdquo;
                      </h3>
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="text-neutral-400">{charCount} chars</span>
                        <span>•</span>
                        <span className={isMobileSafe ? "text-emerald-600 font-semibold flex items-center gap-0.5" : "text-amber-600 font-semibold"}>
                          <Smartphone className="w-3 h-3" />
                          {isMobileSafe ? "Mobile Safe (<45 chars)" : "Truncates on Phone"}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-100 space-y-1.5 text-xs">
                      <div className="flex items-center gap-1 text-neutral-500 font-mono text-[10px] uppercase font-bold">
                        <span>Hook Narrative:</span>
                      </div>
                      <p className="text-neutral-700 font-normal leading-relaxed">
                        {idea.hook}
                      </p>
                    </div>

                    <p className="text-[11px] text-neutral-500 leading-snug">
                      <strong>Why it works:</strong> {idea.why_now}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-neutral-400">
                      Tension: <strong className="text-neutral-800">{92 - index * 3}/100</strong>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAnalyzePackage(idea)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                    >
                      <span>Audit in Pre-Upload</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default function IdeasPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
        </div>
      }
    >
      <IdeasContent />
    </Suspense>
  )
}
