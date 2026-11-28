"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import {
  ChevronUp,
  ChevronDown,
  Sparkles,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Flame,
  ArrowRight,
  MessageSquare,
  ThumbsUp,
  Sliders,
  Check,
  X,
  Loader2,
  Tag
} from "lucide-react"
import { BreadcrumbSchema } from "@/components/seo/json-ld"

interface Suggestion {
  id: string
  title: string
  description: string
  category: string
  status: "under_review" | "planned" | "in_progress" | "completed" | "rejected"
  upvotes: number
  downvotes: number
  score: number
  author_name: string
  author_channel?: string
  created_at: string
  is_featured?: boolean
  admin_notes?: string
}

const CATEGORIES = [
  "All Categories",
  "Transcript & Retention",
  "Thumbnail Forensics",
  "Mobile Simulator",
  "Creator Radar",
  "A/B Lab",
  "General"
]

export default function RoadmapSuggestionsPage() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState("All Categories")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"top" | "newest">("top")
  const [searchQuery, setSearchQuery] = useState("")
  
  // User vote tracking via localStorage
  const [userVotes, setUserVotes] = useState<Record<string, "up" | "down">>({})
  const [votingId, setVotingId] = useState<string | null>(null)

  // Suggestion Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [formTitle, setFormTitle] = useState("")
  const [formCategory, setFormCategory] = useState("Transcript & Retention")
  const [formDesc, setFormDesc] = useState("")
  const [formAuthor, setFormAuthor] = useState("")
  const [formChannel, setFormChannel] = useState("")

  useEffect(() => {
    // Load local vote record
    try {
      const stored = localStorage.getItem("preyt_user_votes")
      if (stored) {
        setUserVotes(JSON.parse(stored))
      }
    } catch {}

    fetchSuggestions()
  }, [])

  const fetchSuggestions = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/suggestions")
      const data = await res.json()
      if (data.suggestions) {
        setSuggestions(data.suggestions)
      }
    } catch (err) {
      console.warn("Failed to load suggestions:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (id: string, requestedType: "up" | "down") => {
    if (votingId) return
    setVotingId(id)

    const currentVote = userVotes[id]
    let newType: "up" | "down" | "clear" = requestedType

    if (currentVote === requestedType) {
      newType = "clear"
    }

    // Optimistic UI update
    setSuggestions(prev => prev.map(item => {
      if (item.id !== id) return item
      let up = item.upvotes
      let down = item.downvotes

      if (currentVote === "up") up = Math.max(0, up - 1)
      if (currentVote === "down") down = Math.max(0, down - 1)

      if (newType === "up") up += 1
      if (newType === "down") down += 1

      return {
        ...item,
        upvotes: up,
        downvotes: down,
        score: up - down
      }
    }))

    const updatedUserVotes = { ...userVotes }
    if (newType === "clear") {
      delete updatedUserVotes[id]
    } else {
      updatedUserVotes[id] = newType
    }
    setUserVotes(updatedUserVotes)
    try {
      localStorage.setItem("preyt_user_votes", JSON.stringify(updatedUserVotes))
    } catch {}

    try {
      await fetch("/api/suggestions/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          type: newType,
          previousType: currentVote || null
        })
      })
    } catch (err) {
      console.warn("Voting error:", err)
    } finally {
      setVotingId(null)
    }
  }

  const handleSubmitSuggestion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim() || !formDesc.trim()) return

    setSubmitting(true)
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formTitle,
          description: formDesc,
          category: formCategory,
          author_name: formAuthor || "Creator",
          author_channel: formChannel || undefined
        })
      })
      const data = await res.json()
      if (data.suggestion) {
        setSuggestions(prev => [data.suggestion, ...prev])
        setSubmitSuccess(true)
        setTimeout(() => {
          setIsModalOpen(false)
          setSubmitSuccess(false)
          setFormTitle("")
          setFormDesc("")
          setFormAuthor("")
          setFormChannel("")
        }, 1500)
      }
    } catch (err) {
      console.warn("Submission error:", err)
    } finally {
      setSubmitting(false)
    }
  }

  // Filtered & Sorted Suggestions
  const filtered = suggestions.filter(item => {
    if (activeCategory !== "All Categories" && item.category !== activeCategory) {
      return false
    }
    if (statusFilter !== "all" && item.status !== statusFilter) {
      return false
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      return item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    }
    return true
  })

  if (sortBy === "top") {
    filtered.sort((a, b) => b.score - a.score)
  } else {
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }

  const getStatusBadge = (status: Suggestion["status"]) => {
    switch (status) {
      case "in_progress":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">IN PROGRESS</span>
      case "planned":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">PLANNED (NEXT RELEASE)</span>
      case "completed":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">LIVE &amp; COMPLETED</span>
      case "rejected":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-neutral-100 text-neutral-600 border border-neutral-200">DECLINED</span>
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200">UNDER COMMUNITY VOTE</span>
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Roadmap", url: "/roadmap" }
        ]}
      />
      <Navbar variant="light" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 w-full">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-neutral-200">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>[ COMMUNITY DRIVEN ROADMAP // VOTE &amp; SUGGEST ]</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight leading-tight">
              Community Suggestions &amp; <br />
              <span className="text-red-600">Feature Voting Board</span>
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-normal">
              Vote on the tools and heuristics you need most. The highest-voted suggestions are prioritized directly in our upcoming engineering sprints.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Submit a Suggestion</span>
          </button>
        </div>

        {/* Filters & Search Control Bar */}
        <div className="py-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-200/60 border border-neutral-200 text-xs overflow-x-auto">
              {[
                { id: "all", label: "All Items" },
                { id: "planned", label: "Planned" },
                { id: "in_progress", label: "In Progress" },
                { id: "completed", label: "Completed" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    statusFilter === tab.id
                      ? "bg-white text-neutral-950 shadow-xs"
                      : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Sort & Search */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search suggestions..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-semibold bg-white text-neutral-700 cursor-pointer focus:outline-none"
              >
                <option value="top">🔥 Most Upvoted</option>
                <option value="newest">🕒 Newest First</option>
              </select>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? "bg-neutral-950 text-white border-neutral-950 font-bold"
                    : "bg-white text-neutral-600 border-neutral-300 hover:border-neutral-400"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Suggestion Cards Grid / Table */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-red-600 mx-auto" />
            <p className="text-xs font-mono text-neutral-500">Loading community suggestions...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-neutral-300 bg-white p-8 space-y-3">
            <MessageSquare className="w-8 h-8 text-neutral-400 mx-auto" />
            <h3 className="text-base font-bold text-neutral-900">No suggestions match your filter.</h3>
            <p className="text-xs text-neutral-500">Be the first to submit a suggestion for this category!</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Submit Suggestion</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((item, index) => {
              const myVote = userVotes[item.id]
              return (
                <div
                  key={item.id}
                  className={`p-5 sm:p-6 rounded-2xl border bg-white transition-all shadow-2xs hover:shadow-xs flex items-start gap-4 sm:gap-6 ${
                    item.is_featured ? "border-red-300 ring-1 ring-red-100" : "border-neutral-200"
                  }`}
                >
                  {/* Upvote / Downvote Score Column */}
                  <div className="flex flex-col items-center justify-center bg-neutral-50 border border-neutral-200/80 rounded-xl p-1.5 sm:p-2 shrink-0 min-w-[54px]">
                    <button
                      type="button"
                      onClick={() => handleVote(item.id, "up")}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        myVote === "up" ? "bg-red-600 text-white font-bold" : "text-neutral-500 hover:text-red-600 hover:bg-neutral-100"
                      }`}
                      aria-label="Upvote suggestion"
                    >
                      <ChevronUp className="w-5 h-5" />
                    </button>

                    <span className={`text-sm sm:text-base font-black font-mono my-0.5 ${
                      item.score > 0 ? "text-neutral-950" : item.score < 0 ? "text-red-600" : "text-neutral-400"
                    }`}>
                      {item.score > 0 ? `+${item.score}` : item.score}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleVote(item.id, "down")}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        myVote === "down" ? "bg-neutral-800 text-white font-bold" : "text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
                      }`}
                      aria-label="Downvote suggestion"
                    >
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Content Details */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200">
                          {item.category}
                        </span>
                        {item.is_featured && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-100 text-red-700">
                            ⭐ TOP REQUEST
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-neutral-400">
                          #{index + 1}
                        </span>
                      </div>
                      <div>
                        {getStatusBadge(item.status)}
                      </div>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-neutral-950 leading-snug">
                      {item.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                      {item.description}
                    </p>

                    {item.admin_notes && (
                      <div className="p-2.5 rounded-lg bg-red-50/60 border border-red-100 text-xs text-red-900 font-medium flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>PreYT Dev Note: {item.admin_notes}</span>
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between text-xs text-neutral-400 font-mono">
                      <span>Submitted by {item.author_name} {item.author_channel && `(${item.author_channel})`}</span>
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* Suggestion Submission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 border border-neutral-200">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-red-600" />
                <h3 className="font-extrabold text-lg text-neutral-950">Suggest a New Feature</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-base text-neutral-950">Thank You for Your Suggestion!</h4>
                <p className="text-xs text-neutral-600">Your suggestion has been posted to the community board for creator upvoting.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitSuggestion} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-800">Feature Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Transcript-to-Thumbnail Promise Audit"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-800">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                  >
                    <option value="Transcript & Retention">Transcript & Retention</option>
                    <option value="Thumbnail Forensics">Thumbnail Forensics</option>
                    <option value="Mobile Simulator">Mobile Simulator</option>
                    <option value="Creator Radar">Creator Radar</option>
                    <option value="A/B Lab">A/B Lab</option>
                    <option value="General">General Platform</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-800">What problem does this solve? *</label>
                  <textarea
                    required
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Explain why this feature would help creators improve their click-through rate or packaging workflow..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700">Your Name / Creator Alias</label>
                    <input
                      type="text"
                      value={formAuthor}
                      onChange={(e) => setFormAuthor(e.target.value)}
                      placeholder="e.g. Alex M."
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700">YouTube Handle (Optional)</label>
                    <input
                      type="text"
                      value={formChannel}
                      onChange={(e) => setFormChannel(e.target.value)}
                      placeholder="e.g. @AlexExplains"
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !formTitle.trim() || !formDesc.trim()}
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    <span>Submit to Roadmap</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
