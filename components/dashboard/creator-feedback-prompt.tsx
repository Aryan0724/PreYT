"use client"

import React, { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import {
  CheckCircle2,
  Lightbulb,
  Loader2,
  Mail,
  MessageSquarePlus,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Wrench,
  X,
} from "lucide-react"
import {
  getConnectedYouTubeChannel,
  getStoredSession,
} from "@/lib/api/auth"
import type {
  FeedbackPlacement,
  FeedbackSentiment,
} from "@/lib/server/feedback-store"

const REASON_PRESETS: Record<FeedbackPlacement, string[]> = {
  analysis_verdict: [
    "Verdict felt spot-on",
    "Title rewrite ideas helped",
    "Mobile feed preview clicked",
    "Score felt inaccurate for my niche",
    "Want deeper hook feedback",
    "Something looked broken",
  ],
  overview_pulse: [
    "Easy to understand right away",
    "Like the clean layout",
    "Not sure what to click first",
    "Slow loading or glitchy",
    "Missing a tool I need",
    "Want better niche benchmarks",
  ],
  discover_hub: [
    "Found a strong video angle",
    "Outliers fit my niche",
    "Outliers felt off-topic",
    "Want faster topic filtering",
    "Need more small-channel examples",
  ],
  channel_calibration: [
    "Channel sync worked smoothly",
    "Benchmarks matched my niche",
    "Channel metrics looked off",
    "Had trouble connecting YouTube",
    "Want custom competitor tracking",
  ],
  topbar_quick: [
    "Something saved me time",
    "Confusing step or wording",
    "Bug or visual issue",
    "Feature request",
    "Prediction / score accuracy",
    "Onboarding & setup",
  ],
}

const DEFAULT_HEADLINES: Record<
  FeedbackPlacement,
  { title: string; subtitle: string; placeholder: string }
> = {
  analysis_verdict: {
    title: "Did this packaging diagnosis match your video?",
    subtitle: "Pick a quick reaction — your honest view tunes our scoring & fix suggestions.",
    placeholder: "e.g. 'The title truncation check caught a cut-off word, though my niche uses longer titles...'",
  },
  overview_pulse: {
    title: "Quick check-in: how does your workspace feel today?",
    subtitle: "Tap one reaction below — takes 5 seconds and goes directly to the PreYT builder team.",
    placeholder: "e.g. 'Love how clean the recent audits list is, wish I could compare 3 thumbnails faster...'",
  },
  discover_hub: {
    title: "Were these niche outliers & ideas relevant to your channel?",
    subtitle: "Tell us what hit or missed so we tighten your channel's feed.",
    placeholder: "e.g. 'Great tech ideas, would love smaller 10K-sub channel outliers too...'",
  },
  channel_calibration: {
    title: "Was your channel breakdown clear and helpful?",
    subtitle: "One quick click helps us make channel insights even easier to read.",
    placeholder: "e.g. 'Loved seeing my top vs slower videos, wish I could filter by Shorts vs long-form...'",
  },
  topbar_quick: {
    title: "Share quick feedback with the PreYT team",
    subtitle: "Tell us what worked cleanly, what felt confusing, or what feature you want next.",
    placeholder: "Write as much or as little as you want — bugs, confusion, wins, or wishes...",
  },
}

const SENTIMENT_OPTIONS: Array<{
  id: FeedbackSentiment
  label: string
  icon: React.ComponentType<{ className?: string }>
  activeClass: string
}> = [
  {
    id: "helpful",
    label: "Spot on",
    icon: ThumbsUp,
    activeClass: "border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs",
  },
  {
    id: "mixed",
    label: "Needs clarity",
    icon: Wrench,
    activeClass: "border-amber-500 bg-amber-50 text-amber-800 shadow-xs",
  },
  {
    id: "needs_work",
    label: "Feels off",
    icon: ThumbsDown,
    activeClass: "border-red-600 bg-red-50 text-red-700 shadow-xs",
  },
  {
    id: "idea",
    label: "I have an idea",
    icon: Lightbulb,
    activeClass: "border-neutral-900 bg-neutral-900 text-white shadow-xs",
  },
]

interface CreatorFeedbackPromptProps {
  placement: FeedbackPlacement
  variant?: "inline" | "modal"
  isOpen?: boolean
  onClose?: () => void
  contextLabel?: string
  compact?: boolean
}

export function CreatorFeedbackPrompt({
  placement,
  variant = "inline",
  isOpen = false,
  onClose,
  contextLabel,
  compact = false,
}: CreatorFeedbackPromptProps) {
  const pathname = usePathname()
  const copy = DEFAULT_HEADLINES[placement]
  const presetReasons = REASON_PRESETS[placement]

  const [sentiment, setSentiment] = useState<FeedbackSentiment | null>(
    variant === "modal" ? "helpful" : null
  )
  const [selectedReasons, setSelectedReasons] = useState<string[]>([])
  const [message, setMessage] = useState("")
  const [showContactFields, setShowContactFields] = useState(false)
  const [contactEmail, setContactEmail] = useState("")
  const [channelHandle, setChannelHandle] = useState("")
  const [authorName, setAuthorName] = useState("")
  const [userId, setUserId] = useState<string | undefined>(undefined)

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const session = getStoredSession()
    const ch = getConnectedYouTubeChannel() || session?.user?.youtube_channel || null
    if (session?.user?.email && !contactEmail) {
      setContactEmail(session.user.email)
    }
    if (session?.user?.full_name) {
      setAuthorName(session.user.full_name)
    }
    if (session?.user?.id) {
      setUserId(session.user.id)
    }
    if (ch?.handle && !channelHandle) {
      setChannelHandle(ch.handle)
    }
  }, [isOpen])

  if (variant === "modal" && !isOpen) {
    return null
  }

  const toggleReason = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((item) => item !== reason) : [...prev, reason]
    )
    setErrorMsg(null)
  }

  const resetForm = () => {
    setSubmitted(false)
    setSelectedReasons([])
    setMessage("")
    setErrorMsg(null)
    if (variant !== "modal") {
      setSentiment(null)
      setShowContactFields(false)
    }
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!sentiment && selectedReasons.length === 0 && !message.trim()) {
      setErrorMsg("Tap any reaction or reason above first.")
      return
    }

    setSubmitting(true)
    setErrorMsg(null)

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placement,
          sentiment: sentiment || "helpful",
          reasons: selectedReasons,
          message: message.trim(),
          contact_opt_in: showContactFields,
          contact_email: showContactFields ? contactEmail.trim() : "",
          channel_handle: showContactFields ? channelHandle.trim() : channelHandle.trim(),
          author_name: authorName || "Creator",
          user_id: userId,
          page_path: pathname || "/dashboard",
          context_label: contextLabel,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorMsg(data.error || "Could not send feedback right now. Please try again.")
        return
      }
      setSubmitted(true)
    } catch {
      setErrorMsg("Network issue while sending feedback. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const expanded = variant === "modal" || sentiment !== null

  const cardBody = submitted ? (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-neutral-900">
            Feedback received — thank you!
          </p>
          <p className="text-xs text-neutral-500 mt-0.5">
            Your note has been logged for our team
            {showContactFields && contactEmail ? ` and we can reply to ${contactEmail}` : ""}.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={resetForm}
          className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
        >
          Send another note
        </button>
        {variant === "modal" && onClose && (
          <button
            type="button"
            onClick={() => {
              resetForm()
              onClose()
            }}
            className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
          >
            Done
          </button>
        )}
      </div>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-100 text-[10px] font-bold uppercase tracking-wider text-red-700">
              <Sparkles className="w-3 h-3" />
              Your Viewpoint
            </span>
            {contextLabel && (
              <span className="text-[11px] font-mono text-neutral-400 truncate max-w-[240px]">
                {contextLabel}
              </span>
            )}
          </div>
          <h3 className={compact ? "text-sm font-bold text-neutral-900" : "text-base font-bold text-neutral-950"}>
            {copy.title}
          </h3>
          <p className="text-xs text-neutral-500">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {SENTIMENT_OPTIONS.map((option) => {
            const Icon = option.icon
            const isActive = sentiment === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setSentiment(option.id)
                  setErrorMsg(null)
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? option.activeClass
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 hover:border-neutral-300"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{option.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {expanded && (
        <div className="pt-3 border-t border-neutral-100 space-y-4 animate-in fade-in duration-200">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral-700">
              Pick any reasons that apply <span className="font-normal text-neutral-400">(optional, click to select)</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {presetReasons.map((reason) => {
                const selected = selectedReasons.includes(reason)
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => toggleReason(reason)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                      selected
                        ? "bg-red-600 text-white border-red-600 shadow-2xs"
                        : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                    }`}
                  >
                    {selected && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                    <span>{reason}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700">
              Tell us in your own words <span className="font-normal text-neutral-400">(optional — one sentence helps a lot)</span>
            </label>
            <textarea
              rows={variant === "modal" ? 3 : 2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.placeholder}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-red-500 focus:bg-white transition-all resize-y"
            />
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showContactFields}
                onChange={(e) => setShowContactFields(e.target.checked)}
                className="mt-0.5 rounded border-neutral-300 text-red-600 focus:ring-red-500 cursor-pointer"
              />
              <span className="text-xs text-neutral-700">
                <strong className="font-semibold text-neutral-900">
                  Optional: It’s okay to contact me about this
                </strong>
                <span className="block text-[11px] text-neutral-500">
                  Leave unchecked if you prefer to stay 100% anonymous.
                </span>
              </span>
            </label>

            {showContactFields && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                    Email for reply (optional)
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@channel.com"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs text-neutral-900 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                    YouTube @handle (optional)
                  </label>
                  <input
                    type="text"
                    value={channelHandle}
                    onChange={(e) => setChannelHandle(e.target.value)}
                    placeholder="@yourchannel"
                    className="w-full px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs text-neutral-900 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-red-600">{errorMsg}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-neutral-400">
              Goes straight to PreYT’s founder inbox &amp; roadmap queue.
            </span>
            <div className="flex items-center gap-2">
              {variant !== "modal" && (
                <button
                  type="button"
                  onClick={() => {
                    setSentiment(null)
                    setErrorMsg(null)
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 cursor-pointer"
                >
                  Collapse
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Feedback</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  )

  if (variant === "modal") {
    return (
      <div
        className="fixed inset-0 z-50 bg-neutral-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Share Dashboard Feedback"
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose()
        }}
      >
        <div className="w-full max-w-xl rounded-2xl bg-white border border-neutral-200 shadow-2xl p-5 sm:p-6 relative animate-in fade-in zoom-in-95 duration-150">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close feedback dialog"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="flex items-center gap-2 mb-3 text-neutral-900">
            <MessageSquarePlus className="w-4 h-4 text-red-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Creator Feedback
            </span>
          </div>
          {cardBody}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 shadow-2xs">
      {cardBody}
    </div>
  )
}
