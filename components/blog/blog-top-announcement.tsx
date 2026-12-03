"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, X } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { FREE } from "@/lib/plans"

const DISMISS_KEY = "preyt_blog_top_bar_dismissed"

export function BlogTopAnnouncement({ source = "blog" }: { source?: string }) {
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") {
        setDismissed(true)
      }
    } catch {}
  }, [])

  if (dismissed) return null

  return (
    <div className="bg-[#141414] text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1 justify-center sm:justify-start">
          <Sparkles className="w-3.5 h-3.5 text-[#ff734a] shrink-0" />
          <p className="truncate font-medium text-neutral-200">
            <span className="font-bold text-white">Pre-Upload Packaging Studio:</span>{" "}
            Check mobile title cutoffs, contrast &amp; safe zones — {FREE.accountCreditsPerMonth} free monthly credits
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/tools/packaging-audit"
            onClick={() =>
              trackFunnelEvent("blog_top_banner_clicked", {
                source,
                href: "/tools/packaging-audit",
              })
            }
            className="inline-flex items-center gap-1 rounded-full bg-white text-[#141414] hover:bg-neutral-200 px-3 py-1 text-[11px] font-bold transition-colors"
          >
            <span>Try free</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => {
              setDismissed(true)
              try {
                sessionStorage.setItem(DISMISS_KEY, "1")
              } catch {}
            }}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
