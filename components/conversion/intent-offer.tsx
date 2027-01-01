"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, Check, CheckCircle2, Loader2, Mail, Search, Sparkles, X } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import {
  getOfferTool,
  getSearchQueryFromReferrer,
  matchToolFromPath,
  matchToolFromQuery,
  type OfferTool,
} from "@/lib/conversion/offer-tools"
import { PreytBrand } from "@/components/ui/preyt-brand"
import { FREE } from "@/lib/plans"

export type IntentOfferProps = {
  toolId?: string | null
  postSlug?: string
  intent?: string
  eyebrow?: string
  headline?: string
  body?: string
  button?: string
  href?: string
  delayMs?: number
}

type SubmitState = "idle" | "sending" | "sent" | "error"

/**
 * Compact, PreYT-styled blog & guide contextual popup shown cleanly in the
 * bottom-right corner on desktop (bottom sheet on mobile) after reading dwell.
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
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [email, setEmail] = useState("")
  const [submitState, setSubmitState] = useState<SubmitState>("idle")
  const [submitError, setSubmitError] = useState("")
  const shown = useRef(false)

  const offer = {
    eyebrow: eyebrow ?? `${FREE.noLoginChecks} free checks · ${FREE.accountCreditsPerMonth} free credits/mo`,
    headline: headline ?? tool.headline,
    body: body ?? tool.body,
    button: button ?? tool.button,
    href: href ?? tool.href,
  }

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
        if (sessionStorage.getItem("preyt_intent_panel_v3_shown")) return
        if (sessionStorage.getItem("preyt_tool_clicked")) return
        sessionStorage.setItem("preyt_intent_panel_v3_shown", "1")
      } catch {}
      shown.current = true
      setOpen(true)
      trackFunnelEvent("signup_modal_open", {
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

  // Auto-open after a short reading dwell (default 5s) on desktop only.
  // On phones the bottom sheet covered ~42% of the viewport (measured Jan 1,
  // 390x844), so mobile auto-open is reverted and the panel stays desktop-only.
  // One per session via sessionStorage; dismissible with X / Escape / "Keep
  // reading"; never shows after a tool click. Respects visibilityState so
  // background tabs don't fire.
  const timerSet = useRef(false);
  useEffect(() => {
    if (timerSet.current || typeof window === "undefined") return;
    timerSet.current = true;
    if (typeof window.matchMedia === "function" && !window.matchMedia("(min-width: 640px)").matches) {
      return;
    }
    const timer = window.setTimeout(() => show("auto_open"), delayMs ?? 5000);
    return () => window.clearTimeout(timer);
  }, []);

  const close = useCallback(
    (reason: "dismiss" | "escape" | "not_now") => {
      setClosing(true)
      trackFunnelEvent("signup_modal_dismiss", {
        post: postSlug,
        tool: tool.id,
        trigger: "intent_offer",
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
      if (!email.trim()) return
      setSubmitState("sending")
      setSubmitError("")
      try {
        const res = await fetch("/api/capture-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            source: `intent_offer:${postSlug}:${tool.id}`,
            kind: "checklist",
          }),
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || "Failed to send checklist.")
        }
        setSubmitState("sent")
        trackFunnelEvent("email_capture_completed", {
          post: postSlug,
          tool: tool.id,
          surface: "intent_offer",
        })
      } catch (err: any) {
        setSubmitState("error")
        setSubmitError(err?.message || "Could not send right now.")
      }
    },
    [email, postSlug, tool.id]
  )

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-labelledby="preyt-intent-offer-title"
      className={`fixed z-40 inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[390px] transition-all duration-200 ${
        closing
          ? "opacity-0 translate-y-2 sm:translate-x-2 sm:translate-y-0"
          : "opacity-100 translate-y-0"
      }`}
    >
      <div className="overflow-hidden rounded-3xl border border-[#e6e0d4] bg-white shadow-[0_24px_64px_rgba(20,20,20,0.2)]">
        {/* Compact Charcoal Header Strip matching PreYT Floating Pill UI */}
        <div className="bg-[#141414] px-5 py-3 flex items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <PreytBrand variant="dark" size="sm" />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/75 truncate">
              {query ? (
                <>
                  <Search className="w-3 h-3 text-[#ff734a] shrink-0" />
                  <span className="truncate">Matched: &ldquo;{query}&rdquo;</span>
                </>
              ) : (
                <>
                  <span className="text-white/30">·</span>
                  <span className="truncate">{offer.eyebrow}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 py-0.5 rounded-full bg-[#e5381b] text-white text-[10px] font-bold tracking-wide">
              {FREE.noLoginChecks} FREE
            </span>
            <button
              type="button"
              onClick={() => close("dismiss")}
              aria-label="Close suggestion"
              className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Warm Content Body */}
        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <h3
              id="preyt-intent-offer-title"
              className="text-[17px] font-bold text-[#141414] leading-snug tracking-tight"
            >
              {offer.headline}
            </h3>
            <p className="text-[13px] text-[#5b564e] leading-relaxed">
              {offer.body}
            </p>
          </div>

          <ul className="space-y-1.5 rounded-2xl bg-[#FAF8F4] border border-[#eee9de] p-3.5">
            {tool.points.slice(0, 3).map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-xs text-[#2a2722] leading-snug"
              >
                <CheckCircle2 className="mt-0.5 w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {/* Primary Action */}
          <div className="space-y-2.5 pt-0.5">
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
              className="inline-flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#141414] hover:bg-[#e5381b] text-white text-xs sm:text-[13px] font-bold transition-colors shadow-xs"
            >
              <span>{offer.button}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {submitState === "sent" ? (
              <p role="status" className="flex items-center justify-center gap-1.5 text-xs text-emerald-700 font-semibold py-1">
                <Check className="w-3.5 h-3.5" />
                <span>Checklist sent to your inbox.</span>
              </p>
            ) : showEmailForm ? (
              <form onSubmit={submitEmail} className="space-y-1.5 pt-1">
                <div className="flex gap-2">
                  <input
                    id="preyt-intent-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="min-w-0 flex-1 rounded-xl border border-[#e6e0d4] bg-[#FAF8F4] px-3 py-2 text-xs text-[#141414] outline-none focus:border-[#141414]"
                  />
                  <button
                    type="submit"
                    disabled={submitState === "sending"}
                    className="shrink-0 rounded-xl bg-[#141414] hover:bg-neutral-800 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-60 cursor-pointer"
                  >
                    {submitState === "sending" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      "Send"
                    )}
                  </button>
                </div>
                {submitError && (
                  <p role="alert" className="text-[11px] text-red-600">{submitError}</p>
                )}
              </form>
            ) : (
              <div className="flex items-center justify-between text-[11px] text-[#767067] pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="inline-flex items-center gap-1 font-medium hover:text-[#141414] transition-colors cursor-pointer"
                >
                  <Mail className="w-3 h-3" />
                  <span>Email checklist instead</span>
                </button>
                <button
                  type="button"
                  onClick={() => close("not_now")}
                  className="font-medium hover:text-[#141414] transition-colors cursor-pointer"
                >
                  Keep reading
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
