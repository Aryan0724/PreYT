"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Mail } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"

type SignupState = "idle" | "submitting" | "success" | "error"

/**
 * The blog newsletter block.
 *
 * It is deliberately one field and one promise: the 12-point checklist now,
 * plus new packaging guides when they publish. The list is stored server-side
 * (see /api/capture-email) and the admin gets a copy of every signup, so the
 * promise is backed by a real list rather than a decorative form.
 *
 * `id="newsletter"` is the anchor the intent offer links to, so a reader who
 * says "just email me the checklist" always lands on a working input.
 */
export function NewsletterSignup({
  source,
  heading,
  description,
  variant = "section",
}: {
  source: string
  heading?: string
  description?: string
  variant?: "section" | "compact"
}) {
  const [email, setEmail] = useState("")
  const [state, setState] = useState<SignupState>("idle")
  const [message, setMessage] = useState("")

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim()) return
    setState("submitting")
    setMessage("")
    trackFunnelEvent("newsletter_signup_started", { source })

    try {
      const res = await fetch("/api/capture-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, kind: "newsletter" }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || "Signup failed. Please try again.")
      }
      trackFunnelEvent("newsletter_signup_completed", { source })
      setState("success")
    } catch (err: unknown) {
      trackFunnelEvent("newsletter_signup_failed", { source })
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.")
      setState("error")
    }
  }

  const copy = {
    heading: heading ?? "Get the checklist, then the next guide",
    description:
      description ??
      "The 12-point pre-upload checklist lands immediately. After that, new packaging guides when they publish — no daily drip, no upsell sequence.",
  }

  if (state === "success") {
    return (
      <section
        id="newsletter"
        aria-label="Newsletter signup"
        className={`scroll-mt-24 rounded-2xl border border-emerald-200 bg-emerald-50 ${
          variant === "compact" ? "p-5" : "p-6 sm:p-8"
        }`}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-emerald-900">You&apos;re on the list.</h3>
            <p className="text-xs leading-relaxed text-emerald-800/80">
              The checklist is on its way to {email}. If it is not there in a minute, check spam.
            </p>
            <Link
              href="/youtube-thumbnail-analyzer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
            >
              Check a thumbnail while you wait
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      id="newsletter"
      aria-label="Newsletter signup"
      className={`scroll-mt-24 rounded-2xl border border-neutral-800 bg-neutral-950 text-white ${
        variant === "compact" ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-red-500">
        <Mail className="h-3.5 w-3.5" />
        <span>Free checklist + new guides</span>
      </div>

      <h3 className={`mt-3 font-bold tracking-tight ${variant === "compact" ? "text-base" : "text-xl"}`}>
        {copy.heading}
      </h3>
      <p className="mt-2 max-w-xl text-xs leading-relaxed text-neutral-400 sm:text-sm">
        {copy.description}
      </p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`newsletter-email-${source}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-email-${source}`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@domain.com"
          className="flex-1 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
        />
        <button
          type="submit"
          disabled={state === "submitting"}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-red-500 disabled:opacity-60"
        >
          {state === "submitting" ? "Sending…" : "Send the checklist"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {state === "error" && <p className="mt-2 text-xs font-medium text-red-400">{message}</p>}

      <p className="mt-3 text-[11px] text-neutral-500">
        One email now, then only when a new guide ships. Unsubscribe any time by replying.{" "}
        <Link href="/legal/privacy" className="underline underline-offset-2 hover:text-neutral-300">
          Privacy
        </Link>
      </p>
    </section>
  )
}
