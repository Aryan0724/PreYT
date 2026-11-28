"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, Check, Loader2, Search, Sparkles, X } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import {
  getOfferTool,
  getSearchQueryFromReferrer,
  matchToolFromPath,
  matchToolFromQuery,
  type OfferTool,
} from "@/lib/conversion/offer-tools"

type IntentOfferProps = {
  /** Which tool answers this page's problem. Used when no search query is visible. */
  toolId?: string | null
  /** Slug of the article, for attribution. Optional so feature pages can use the panel. */
  postSlug?: string
  /** The reader's problem, in their words. */
  intent?: string
  /** Per-page copy overrides. */
  eyebrow?: string
  headline?: string
  body?: string
  button?: string
  href?: string
  /** Dwell before the panel appears. Five seconds by default. */
  delayMs?: number
}

type SubmitState = "idle" | "sending" | "sent" | "error"

/**
 * Large intent panel shown after five seconds of reading.
 *
 * Personalisation, in priority order:
 *  1. A search query carried by the referrer (Bing, DuckDuckGo, Yahoo, etc.).
 *     Google strips the query from referrers, so this is best-effort, not guaranteed.
 *  2. The article's own topic (toolId/intent), which is what the reader searched
 *     for in practice on a topic-specific page.
 *  3. The page path, so the panel also works on standalone feature pages.
 *
 * It is deliberately NOT a blocking interstitial: Google treats overlays that
 * cover the article as intrusive on mobile. The panel sits beside the text on
 * desktop and becomes a short bottom sheet on mobile, with a clear close control.
 */
export function IntentOffer({
  toolId,
  postSlug = "site",
  intent = "",
  eyebrow,
  headline,
  body,
  button,
  href,
  delayMs,
}: IntentOfferProps) {
  const [tool, setTool] = useState<OfferTool>(() => getOfferTool(toolId))
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [email, setEmail] = useState("")
  const [submitState, setSubmitState] = useState<SubmitState>("idle")
  const [submitError, setSubmitError] = useState("")
  const shown = useRef(false)

  const offer = {
    eyebrow: eyebrow ?? "Free check for this problem",
    headline: headline ?? tool.headline,
    body: body ?? tool.body,
    button: button ?? tool.button,
    href: href ?? tool.href,
  }

  // Resolve the search signal once, on mount. The referrer is only available
  // client-side, and Google normally omits the query, so page intent is the
  // dependable fallback.
  useEffect(() => {
    const referrerQuery = getSearchQueryFromReferrer(document.referrer)
    const fromQuery = referrerQuery ? matchToolFromQuery(referrerQuery) : null
    const fromPage = toolId ? getOfferTool(toolId) : matchToolFromPath(window.location.pathname)
    setQuery(referrerQuery)
    if (fromQuery) setTool(fromQuery)
    else if (fromPage) setTool(fromPage)
  }, [toolId])

  const show = useCallback(
    (trigger: string) => {
      if (shown.current || typeof window === "undefined") return
      if (document.visibilityState !== "visible") return
      try {
        if (sessionStorage.getItem("preyt_intent_panel_v2_shown")) return
        if (sessionStorage.getItem("preyt_tool_clicked")) return
        sessionStorage.setItem("preyt_intent_panel_v2_shown", "1")
      } catch {
        // Storage disabled: still show once for this page view.
      }
      shown.current = true
      setOpen(true)
      trackFunnelEvent("intent_offer_shown", {
        post: postSlug,
        tool: tool.id,
        trigger,
        intent,
        query: query || "",
        source: query ? "search_query" : "page_intent",
      })
    },
    [postSlug, tool.id, intent, query]
  )

  useEffect(() => {
    if (typeof window === "undefined") return
    const timer = window.setTimeout(() => show("dwell_5s"), delayMs ?? 5000)
    return () => window.clearTimeout(timer)
  }, [delayMs, show])

  const close = useCallback(
    (reason: "dismiss" | "escape" | "not_now") => {
      setClosing(true)
      trackFunnelEvent("intent_offer_dismissed", {
        post: postSlug,
        tool: tool.id,
        reason,
        query: query || "",
      })
      window.setTimeout(() => setOpen(false), 180)
    },
    [postSlug, tool.id, query]
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close("escape")
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, close])

  const submitEmail = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!email || submitState === "sending") return
      trackFunnelEvent("newsletter_signup_started", {
        post: postSlug,
        tool: tool.id,
        surface: "intent_offer",
        query: query || "",
      })
      setSubmitState("sending")
      setSubmitError("")
      try {
        const response = await fetch("/api/capture-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            kind: "newsletter",
            source: `intent-offer:${postSlug}:${tool.id}`,
          }),
        })
        const data = await response.json()
        if (!response.ok || !data.success) {
          throw new Error(data?.error || "Could not sign you up. Please try again.")
        }
        setSubmitState("sent")
        trackFunnelEvent("newsletter_signup_completed", {
          post: postSlug,
          tool: tool.id,
          surface: "intent_offer",
        })
      } catch (error) {
        setSubmitState("error")
        setSubmitError(error instanceof Error ? error.message : "Could not sign you up.")
        trackFunnelEvent("newsletter_signup_failed", {
          post: postSlug,
          tool: tool.id,
          surface: "intent_offer",
        })
      }
    },
    [email, postSlug, tool.id, query, submitState]
  )

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="preyt-intent-offer-title"
      className={`fixed z-40 inset-x-3 bottom-3 sm:inset-x-auto sm:right-5 sm:top-5 sm:bottom-5 sm:w-[440px] transition-all duration-200 ${
        closing
          ? "opacity-0 translate-y-2 sm:translate-x-2 sm:translate-y-0"
          : "opacity-100 translate-y-0"
      }`}
    >
      <div className="relative flex max-h-[62vh] sm:max-h-none h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-red-600 via-red-500 to-orange-400" />

        <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-3">
          <div className="flex items-start gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-red-600">
            {query ? <Search className="mt-0.5 w-3.5 h-3.5 shrink-0" /> : <Sparkles className="mt-0.5 w-3.5 h-3.5 shrink-0" />}
            <span>{query ? `Based on your search: “${query}”` : offer.eyebrow}</span>
          </div>
          <button
            type="button"
            onClick={() => close("dismiss")}
            aria-label="Dismiss suggestion"
            className="shrink-0 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 space-y-4">
          <h3 id="preyt-intent-offer-title" className="text-xl sm:text-2xl font-bold text-neutral-950 leading-snug">
            {offer.headline}
          </h3>
          <p className="text-sm text-neutral-600 leading-relaxed">{offer.body}</p>

          <ul className="space-y-2 border-y border-neutral-100 py-4">
            {tool.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-xs text-neutral-700 leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {!query && intent ? (
            <p className="text-[11px] text-neutral-400">Matched to this article: {intent.slice(0, 110)}</p>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-neutral-100 bg-neutral-50 px-6 py-5 space-y-3">
          <Link
            href={offer.href}
            onClick={() => {
              try {
                sessionStorage.setItem("preyt_tool_clicked", "1")
              } catch {}
              trackFunnelEvent("intent_offer_clicked", {
                post: postSlug,
                tool: tool.id,
                intent,
                query: query || "",
                href: offer.href,
              })
            }}
            className="inline-flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            {offer.button}
            <ArrowRight className="w-4 h-4" />
          </Link>

          {submitState === "sent" ? (
            <p role="status" className="flex items-center gap-2 text-xs text-green-700 font-medium">
              <Check className="w-4 h-4" /> Check your inbox — the checklist is on its way.
            </p>
          ) : (
            <form onSubmit={submitEmail} className="space-y-2">
              <label htmlFor="preyt-intent-email" className="block text-[11px] text-neutral-500">
                Want the checklist first? No card, no daily emails.
              </label>
              <div className="flex gap-2">
                <input
                  id="preyt-intent-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
                <button
                  type="submit"
                  disabled={submitState === "sending"}
                  className="shrink-0 rounded-lg border border-neutral-900 bg-neutral-900 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-neutral-800 disabled:opacity-60"
                >
                  {submitState === "sending" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Email me"}
                </button>
              </div>
              {submitState === "error" ? (
                <p role="alert" className="text-[11px] text-red-600">{submitError}</p>
              ) : null}
            </form>
          )}

          <button
            type="button"
            onClick={() => close("not_now")}
            className="w-full text-center text-[11px] text-neutral-400 hover:text-neutral-700"
          >
            Not now — keep reading
          </button>
        </div>
      </div>
    </div>
  )
}
