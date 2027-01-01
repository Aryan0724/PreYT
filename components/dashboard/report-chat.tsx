"use client"

import React, { useEffect, useRef, useState } from "react"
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "I answer strictly from this report using Gemini. Every title or thumbnail suggestion stays anchored to this video's keywords.",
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
          json?.error || `Unable to reach Ask PreYT (${res.status}).`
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
          text: "Network error while contacting Gemini. Please retry.",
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

  return (
    <>
      {/* Floating Ask PreYT Trigger */}
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls="preyt-report-chat-panel"
        className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 inline-flex items-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 text-sm font-bold shadow-lg shadow-indigo-950/25 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        {open ? (
          <X className="w-4 h-4" />
        ) : (
          <MessageSquareText className="w-4 h-4" />
        )}
        <span>{open ? "Close chat" : "Ask PreYT"}</span>
      </button>

      {/* Drawer Panel */}
      {open && (
        <aside
          id="preyt-report-chat-panel"
          aria-label="Ask PreYT report chat"
          className="fixed right-4 bottom-20 sm:right-6 sm:bottom-22 z-40 w-[min(390px,calc(100vw-2rem))] max-h-[min(66vh,560px)] flex flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-muted/30 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold leading-tight truncate">
                  Ask PreYT
                </div>
                <div className="text-[11px] text-muted-foreground truncate">
                  Gemini · grounded in this report only
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 text-sm">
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
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : m.error
                      ? "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/30 rounded-bl-sm"
                      : "bg-muted/60 text-foreground border border-border rounded-bl-sm"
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
                          className="p-2 rounded-xl bg-background border border-border flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground leading-snug">
                              {t}
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {t.length} chars
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {onApplyTitle && (
                              <button
                                type="button"
                                onClick={() => onApplyTitle(t)}
                                className="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                              >
                                Apply
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => copyText(t, `${m.id}-t-${i}`)}
                              aria-label="Copy title"
                              className="p-1 rounded-lg border border-border text-muted-foreground hover:text-foreground cursor-pointer"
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
                          className="px-2 py-1 rounded-lg bg-background border border-border text-[11px] font-bold text-foreground hover:border-indigo-500 cursor-pointer inline-flex items-center gap-1"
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
                    <div className="mt-1.5 text-[10px] text-muted-foreground">
                      {m.sourceLine}
                    </div>
                  )}

                  {m.error && m.retryPrompt && (
                    <button
                      type="button"
                      onClick={() => void sendMessage(m.retryPrompt!)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-red-700 dark:text-red-300 underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground px-2 py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>Checking your report with Gemini…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 pb-2 flex flex-wrap gap-1.5 shrink-0">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(chip)}
                className="px-2.5 py-1 rounded-full border border-border bg-background hover:bg-muted text-[11px] font-medium text-foreground transition-colors disabled:opacity-50 cursor-pointer"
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
            className="flex items-center gap-2 p-2.5 border-t border-border bg-background shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={600}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your report…"
              aria-label="Ask about your report"
              className="flex-1 h-9 px-3 rounded-xl border border-border bg-muted/40 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="h-9 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>
      )}
    </>
  )
}
