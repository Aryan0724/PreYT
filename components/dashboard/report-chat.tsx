"use client"

import React, { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  Check,
  Copy,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react"
import { getAuthHeaders } from "@/lib/api/auth"

export interface ReportChatContext {
  title: string
  score: number
  verdictLabel: string
  countLabel: string
  keywords: string[]
  fixes: Array<{
    id: string
    severity: "blocker" | "upgrade"
    heading: string
    evidence: string
    before: string
    after: string
    applied: boolean
  }>
  promiseAudit?: {
    score?: number
    bounceRisk?: string
    verdict?: string
    matchedKeywords?: string[]
    missingKeywords?: string[]
    hookAdvice?: string
    rewrittenOpeningHook?: string
    deliveryTimeSec?: number
  }
  competitors?: {
    queryUsed?: string
    sampleSize?: number
    medianViews?: number
    avgTitleLength?: number
    pctWithNumbers?: number
    pctWithQuestions?: number
    takeaway?: string
    items?: Array<{
      title: string
      channel: string
      views?: number
      viewsVsMedian?: number
    }>
  }
  visualMetrics?: {
    contrastRatio?: number
    brightness?: number
    mobileReadability?: number
    timestampSafeScore?: number
  }
  weaknesses: string[]
  strengths: string[]
}

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  text: string
  suggestedTitles?: string[]
  suggestedThumbText?: string[]
  sourceLine?: string
  error?: boolean
  retryPrompt?: string
}

const QUICK_CHIPS = [
  "What do I fix first?",
  "Rewrite my title 3 ways",
  "Why is my hook risky?",
  "What are competitors doing?",
]

export interface ReportChatProps {
  reportContext: ReportChatContext
  open: boolean
  onOpenChange: (open: boolean) => void
  queuedPrompt?: { id: number; text: string } | null
  onApplyTitle?: (title: string) => void
  onPreviewThumbText?: (text: string) => void
}

export function ReportChat({
  reportContext,
  open,
  onOpenChange,
  queuedPrompt,
  onApplyTitle,
  onPreviewThumbText,
}: ReportChatProps) {
  const [mounted, setMounted] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "I answer strictly from this report using preYT. Every title or thumbnail suggestion stays anchored to this video's keywords.",
      sourceLine:
        reportContext.keywords.length > 0
          ? `Keywords: ${reportContext.keywords.slice(0, 5).join(", ")}`
          : "Grounded in current report",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const lastQueuedId = useRef<number | null>(null)
  const sendingRef = useRef(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" })
      setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [open, messages, loading])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onOpenChange(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onOpenChange])

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim()
    if (!text || sendingRef.current) return
    sendingRef.current = true
    setLoading(true)
    setInput("")

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      text,
    }
    setMessages((prev) => [...prev, userMsg])

    const history = messages
      .filter((m) => m.id !== "welcome" && !m.error)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.text.slice(0, 1200),
      }))

    try {
      const res = await fetch("/api/creator/report-chat", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          message: text,
          history,
          reportContext,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.answer) {
        const errText =
          json?.error || `Unable to reach preYT assistant (${res.status}).`
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: "assistant",
            text: errText,
            error: true,
            retryPrompt: text,
          },
        ])
        return
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          text: String(json.answer),
          suggestedTitles: Array.isArray(json.suggested_titles)
            ? json.suggested_titles
            : [],
          suggestedThumbText: Array.isArray(json.suggested_thumb_text)
            ? json.suggested_thumb_text
            : [],
          sourceLine: json.source_line ? String(json.source_line) : undefined,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          text: "Network error while checking your report with preYT. Please retry.",
          error: true,
          retryPrompt: text,
        },
      ])
    } finally {
      sendingRef.current = false
      setLoading(false)
    }
  }

  useEffect(() => {
    if (queuedPrompt && queuedPrompt.id !== lastQueuedId.current) {
      lastQueuedId.current = queuedPrompt.id
      void sendMessage(queuedPrompt.text)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt])

  const copyText = (val: string, id: string) => {
    if (typeof navigator === "undefined") return
    navigator.clipboard?.writeText(val)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  if (!mounted) return null

  return createPortal(
    <>
      {/* Floating Ask PreYT Trigger (portaled to body so overflow/transform never clip it) */}
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls="preyt-report-chat-panel"
        className="fixed right-5 bottom-5 sm:right-6 sm:bottom-6 z-[90] inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 text-sm font-bold shadow-xl shadow-blue-950/25 ring-2 ring-white transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        {open ? (
          <X className="w-4 h-4" />
        ) : (
          <MessageSquareText className="w-4 h-4" />
        )}
        <span>{open ? "Close help" : "Ask preYT"}</span>
      </button>

      {/* Drawer Panel */}
      {open && (
        <aside
          id="preyt-report-chat-panel"
          aria-label="Ask preYT report chat"
          className="fixed right-4 bottom-20 sm:right-6 sm:bottom-22 z-[90] w-[min(400px,calc(100vw-2rem))] max-h-[min(68vh,580px)] flex flex-col rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold leading-tight text-slate-900 truncate">
                  Ask preYT
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Grounded in this report only
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 text-sm bg-white">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : m.error
                      ? "bg-rose-50 text-rose-800 border border-rose-200 rounded-bl-sm"
                      : "bg-slate-50 text-slate-900 border border-slate-200 rounded-bl-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-[13px]">
                    {m.text}
                  </p>

                  {/* Grounded Title Suggestions */}
                  {m.suggestedTitles && m.suggestedTitles.length > 0 && (
                    <div className="mt-2.5 space-y-1.5">
                      {m.suggestedTitles.map((t, i) => (
                        <div
                          key={`${m.id}-t-${i}`}
                          className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 leading-snug">
                              {t}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {t.length} chars
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {onApplyTitle && (
                              <button
                                type="button"
                                onClick={() => onApplyTitle(t)}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold cursor-pointer"
                              >
                                Apply
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => copyText(t, `${m.id}-t-${i}`)}
                              aria-label="Copy title"
                              className="p-1 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
                            >
                              {copiedId === `${m.id}-t-${i}` ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Grounded Thumbnail Text Chips */}
                  {m.suggestedThumbText && m.suggestedThumbText.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.suggestedThumbText.map((tx, i) => (
                        <button
                          key={`${m.id}-th-${i}`}
                          type="button"
                          onClick={() => {
                            if (onPreviewThumbText) onPreviewThumbText(tx)
                            copyText(tx, `${m.id}-th-${i}`)
                          }}
                          className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-900 hover:border-blue-500 cursor-pointer inline-flex items-center gap-1"
                        >
                          <span>{tx}</span>
                          {copiedId === `${m.id}-th-${i}` ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : null}
                        </button>
                      ))}
                    </div>
                  )}

                  {m.sourceLine && !m.error && (
                    <div className="mt-1.5 text-[10px] text-slate-500">
                      {m.sourceLine}
                    </div>
                  )}

                  {m.error && m.retryPrompt && (
                    <button
                      type="button"
                      onClick={() => void sendMessage(m.retryPrompt!)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-600 px-2 py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                <span>Checking your report with preYT…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 flex flex-wrap gap-1.5 border-t border-slate-100 bg-slate-50/70 shrink-0">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(chip)}
                className="px-2.5 py-1 rounded-full border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 text-[11px] font-medium text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void sendMessage(input)
            }}
            className="flex items-center gap-2 p-2.5 border-t border-slate-200 bg-white shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={600}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your report…"
              aria-label="Ask about your report"
              className="flex-1 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="h-9 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>
      )}
    </>,
    document.body
  )
}
