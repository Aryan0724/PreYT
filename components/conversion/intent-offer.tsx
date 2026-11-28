"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, X } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { getOfferTool } from "@/lib/conversion/offer-tools"

type IntentOfferProps = {
  /** Which tool answers this page's problem. */
  toolId?: string | null
  /** Slug of the article, for attribution. */
  postSlug: string
  /** The reader's problem, in their words. */
  intent: string
  /** Per-article copy overrides, so the offer repeats this article's problem. */
  eyebrow?: string
  headline?: string
  body?: string
  button?: string
  href?: string
  /** Dwell before the offer appears. 3s by default. */
  delayMs?: number
}

/**
 * A non-blocking, intent-matched tool offer.
 *
 * Deliberately NOT a full-screen interstitial: Google's guidance treats overlays
 * that cover the content as intrusive, and the conversion data agrees — popups
 * shown before any engagement raise bounce instead of lowering it. So this is a
 * corner card (bottom sheet on mobile) that never blocks the article, appears
 * once per session, and can be dismissed with the X or Escape.
 *
 * Triggers, whichever comes first:
 *  - 3 seconds of dwell on desktop, 8 seconds on mobile
 *  - 40% scroll depth
 *  - exit intent (pointer leaving through the top of the viewport)
 */
export function IntentOffer({
  toolId,
  postSlug,
  intent,
  eyebrow,
  headline,
  body,
  button,
  href,
  delayMs,
}: IntentOfferProps) {
  const tool = getOfferTool(toolId)
  const offer = {
    eyebrow: eyebrow ?? "Free tool for this problem",
    headline: headline ?? tool.headline,
    body: body ?? tool.body,
    button: button ?? tool.button,
    href: href ?? tool.href,
  }
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const shown = useRef(false)

  const show = useCallback(
    (trigger: string) => {
      if (shown.current) return
      if (typeof window === "undefined") return
      try {
        if (sessionStorage.getItem("preyt_offer_shown")) return
        if (sessionStorage.getItem("preyt_tool_clicked")) return
        sessionStorage.setItem("preyt_offer_shown", "1")
      } catch {
        // Private mode or storage disabled: still show once per page view.
      }
      shown.current = true
      setOpen(true)
      trackFunnelEvent("intent_offer_shown", {
        post: postSlug,
        tool: tool.id,
        trigger,
        intent,
      })
    },
    [postSlug, tool.id, intent]
  )

  useEffect(() => {
    if (typeof window === "undefined") return

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches
    const dwell = delayMs ?? (isDesktop ? 3000 : 3000)

    const timer = window.setTimeout(() => show("dwell"), dwell)

    const onScroll = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      if (max <= 0) return
      if (window.scrollY / max >= 0.4) show("scroll")
    }

    const onExit = (event: MouseEvent) => {
      if (event.clientY > 0) return
      if (event.relatedTarget) return
      show("exit")
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    if (isDesktop) document.addEventListener("mouseout", onExit)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("mouseout", onExit)
    }
  }, [delayMs, show])

  const close = useCallback(
    (reason: "dismiss" | "escape") => {
      setClosing(true)
      trackFunnelEvent("intent_offer_dismissed", { post: postSlug, tool: tool.id, reason })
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

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`Suggested tool: ${tool.name}`}
      className={`fixed z-40 left-3 right-3 bottom-3 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[380px] transition-all duration-200 ${
        closing ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
      }`}
    >
      <div className="relative rounded-2xl border border-neutral-200 bg-white shadow-xl overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-orange-400" />
        <button
          type="button"
          onClick={() => close("dismiss")}
          aria-label="Dismiss suggestion"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 pr-12 space-y-3">
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-red-600">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{offer.eyebrow}</span>
          </div>

          <h3 className="text-base font-bold text-neutral-950 leading-snug">{offer.headline}</h3>
          <p className="text-xs text-neutral-600 leading-relaxed">{offer.body}</p>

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
                href: offer.href,
              })
            }}
            className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            {offer.button}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <a
              href="#newsletter"
              onClick={() =>
                trackFunnelEvent("intent_offer_newsletter_clicked", { post: postSlug, tool: tool.id })
              }
              className="text-neutral-500 underline underline-offset-2 hover:text-neutral-900"
            >
              Or email me the checklist
            </a>
            <span className="font-mono text-neutral-400">Free · no card</span>
          </div>
        </div>
      </div>
    </div>
  )
}
