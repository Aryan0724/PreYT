"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Mail } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"

export interface CaptureResults {
  overallScore: number
  glanceability: string
  luminance: number
  contrastRatio: number
  dangerZoneRisk: string
  recommendations: string[]
}

type CaptureState = "idle" | "submitting" | "success" | "error"

export function EmailCaptureForm({
  source,
  results,
  imageUrl,
  imageTitle,
  kind = "thumbnail",
  heading,
  description,
  nextHref,
  nextLabel,
}: {
  source: string
  results?: Record<string, unknown>
  imageUrl?: string
  imageTitle?: string
  /** Which tool produced the analysis, so the email matches what was run. */
  kind?: "thumbnail" | "title" | "checklist"
  heading?: string
  description?: string
  /** Optional next step shown after the email is sent, so the success state is not a dead end. */
  nextHref?: string
  nextLabel?: string
}) {
  const [email, setEmail] = useState("")
  const [state, setState] = useState<CaptureState>("idle")
  const [message, setMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setState("submitting")
    setMessage("")
    trackFunnelEvent("email_capture_started", { source, kind })
    try {
      const res = await fetch("/api/capture-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, results, imageUrl, imageTitle, kind }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || "Email delivery failed. Please try again.")
      }
      trackFunnelEvent("email_capture_completed", { source, kind })
      trackFunnelEvent("email_capture_submit", { slug: source, source, kind })
      setState("success")
    } catch (err: unknown) {
      trackFunnelEvent("email_capture_failed", { source, kind })
      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      )
      setState("error")
    }
  }

  const successDetail =
    kind === "title"
      ? "It has your score, the mobile cutoff, and the alternative angles to test."
      : kind === "checklist"
        ? "It has all 12 checks, each mapped to the free tool that tests it."
        : "It has your score, contrast, safe-zone status, and the fix list."

  if (state === "success") {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-emerald-900 text-sm">
              Sent to {email}
            </h4>
            <p className="text-emerald-800/80 text-xs mt-1">
              Check your inbox. {successDetail} If it&apos;s not there in a minute,
              check spam.
            </p>
          </div>
        </div>
        {nextHref && (
          <Link
            href={nextHref}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
          >
            {nextLabel ?? "Run the check now"}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Mail className="w-4 h-4 text-red-600" />
        <h4 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
          {heading ?? "Save Your Results"}
        </h4>
      </div>
      <p className="text-xs text-neutral-600">
        {description ??
          "We'll email you this analysis — your score, contrast and safe-zone status, and the fix list."}
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          id="capture-email-input"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
          className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
        />
        <button
          type="submit"
          disabled={state === "submitting"}
          className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-bold transition-colors whitespace-nowrap"
        >
          {state === "submitting" ? "Sending…" : "Email Me the Report"}
        </button>
      </form>
      {state === "error" && (
        <p className="text-xs text-red-600 font-medium">{message}</p>
      )}
      <p className="text-[11px] text-neutral-400">
        No signup. No spam. Just this email.{" "}
        <Link
          href="/legal/privacy"
          className="underline underline-offset-2 hover:text-neutral-600"
        >
          Privacy
        </Link>
      </p>
    </div>
  )
}
