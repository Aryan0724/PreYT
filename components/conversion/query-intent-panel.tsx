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
  PAGE_OFFER_OVERRIDES,
  type OfferTool,
} from "@/lib/conversion/offer-tools"

type Props = {
  postSlug: string
  toolId?: string
  delayMs?: number
}

type SubmitState = "idle" | "sending" | "sent" | "error"

/**
 * Five-second intent panel for blog readers. Lives in its own component so it
 * can be enabled independently of the inline/sidebar CTAs and of any other
 * floating-offer experiment in the codebase.
 *
 * No dimming and no blocking overlay: a side panel on desktop, a short bottom
 * sheet on mobile. Closes with X, Escape, or "Not now".
 */
export function QueryIntentPanel({ postSlug, toolId, delayMs }: Props) {
  const override = PAGE_OFFER_OVERRIDES[postSlug]
  const [tool, setTool] = useState<OfferTool>(() => getOfferTool(override?.toolId ?? toolId))
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [email, setEmail] = useState("")
  const [submitState, setSubmitState] = useState<SubmitState>("idle")
  const [submitError, setSubmitError] = useState("")
  const shown = useRef(false)

  const offer = {
    eyebrow: override?.eyebrow ?? "Free check for this problem",
    headline: override?.headline ?? tool.headline,
    body: override?.body ?? tool.body,
    button: override?.button ?? tool.button,
    href: override?.href ?? tool.href,
  }
  const matchedLine = override?.headline ?? tool.headline

  useEffect(() => {
    const referrerQuery = getSearchQueryFromReferrer(document.referrer)
    setQuery(referrerQuery)
    if (override) {
      setTool(getOfferTool(override.toolId))
      return
    }
    const fromQuery = referrerQuery ? matchToolFromQuery(referrerQuery) : null
    const fromPage = toolId ? getOfferTool(toolId) : matchToolFromPath(window.location.pathname)
    if (fromQuery) setTool(fromQuery)
    else if (fromPage) setTool(fromPage)
  }, [override, toolId])

  const show = useCallback(
    (trigger: string) => {
      if (shown.current || typeof window === "undefined") return
      if (document.visibilityState !== "visible") return
      try {
        if (sessionStorage.getItem("preyt_query_panel_v1_shown")) return
        if (sessionStorage.getItem("preyt_tool_clicked")) return
        sessionStorage.setItem("preyt_query_panel_v1_shown", "1")
      } catch {}
      shown.current = true
      setOpen(true)
      trackFunnelEvent("signup_modal_open", {
        post: postSlug,
        tool: tool.id,
        trigger,
        query: query || "",
        source: query ? "search_query" : "page_intent",
      })
    },
    [postSlug, tool.id, query]
  )

  // Auto-open after a short reading dwell (default 5s). One per session via
  // sessionStorage; dismissible with X / Escape / "Not now — keep reading";
  // never shows after a tool click. Respects visibilityState.
  const timerSet = useRef(false);
  useEffect(() => {
    if (timerSet.current || typeof window === "undefined") return;
    timerSet.current = true;
    const timer = window.setTimeout(() => show("auto_open"), delayMs ?? 5000);
    return () => window.clearTimeout(timer);
  }, []);

  const close = useCallback(
    (reason: "dismiss" | "escape" | "not_now") => {
      setClosing(true)
      trackFunnelEvent("signup_modal_dismiss", {
        post: postSlug,
        tool: tool.id,
        trigger: "query_intent_panel",
        reason,
      })
      window.setTimeout(() => setOpen(false), 180)
    },
    [postSlug, tool.id]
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
        surface: "query_intent_panel",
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
            source: `query-panel:${postSlug}:${tool.id}`,
          }),
        })
        const data = await response.json()
        if (!response.ok || !data.success) throw new Error(data?.error || "Could not sign you up.")
        setSubmitState("sent")
        trackFunnelEvent("newsletter_signup_completed", {
          post: postSlug,
          tool: tool.id,
          surface: "query_intent_panel",
        })
      } catch (error) {
        setSubmitState("error")
        setSubmitError(error instanceof Error ? error.message : "Could not sign you up.")
        trackFunnelEvent("newsletter_signup_failed", {
          post: postSlug,
          tool: tool.id,
          surface: "query_intent_panel",
        })
      }
    },
    [email, postSlug, tool.id, submitState]
  )

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="preyt-query-panel-title"
      className={`fixed z-[60] inset-x-3 bottom-3 sm:inset-x-auto sm:right-5 sm:top-5 sm:bottom-5 sm:w-[440px] transition-all duration-200 ${
        closing ? "opacity-0 translate-y-2 sm:translate-x-2 sm:translate-y-0" : "opacity-100 translate-y-0"
      }`}
    >
      <div className="relative flex h-full max-h-[62vh] sm:max-h-none flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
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
          <h3 id="preyt-query-panel-title" className="text-xl sm:text-2xl font-bold text-neutral-950 leading-snug">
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
          {!query ? <p className="text-[11px] text-neutral-400">Matched to this article: {matchedLine.slice(0, 110)}</p> : null}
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
              <label htmlFor="preyt-query-email" className="block text-[11px] text-neutral-500">
                Want the checklist first? No card, no daily emails.
              </label>
              <div className="flex gap-2">
                <input
                  id="preyt-query-email"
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
