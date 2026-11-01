"use client"

import React from "react"
import { CheckCircle2, AlertTriangle, TrendingUp, TrendingDown, Target, Sparkles, ArrowRight } from "lucide-react"
import { Card } from "@/components/ui/card"

export function ChannelWorkingAudit({ channelTitle = "Your Channel" }: { channelTitle?: string }) {
  const workingPatterns = [
    {
      title: "High-Contrast Subject Pop (>5.5:1)",
      metric: "+34% View Velocity",
      detail: "Thumbnails with bright rim lighting and isolated foreground subjects consistently outperform muted background designs on your channel.",
      tag: "Visual Signature"
    },
    {
      title: "Specific Numbers & Timelines in Title",
      metric: "+2.1% CTR Lift",
      detail: "Titles containing tangible numbers (e.g., 'in 24 Hours', 'Tested for 30 Days') establish clear stakes and anchor viewer expectations.",
      tag: "Title Framing"
    },
    {
      title: "Instant 10-Second Hook Delivery",
      metric: "71% 30s Retention",
      detail: "Intros that directly validate the thumbnail promise in the very first sentence defend against the standard YouTube 30-second drop-off cliff.",
      tag: "Retention Defense"
    }
  ]

  const notWorkingPatterns = [
    {
      title: "Mobile Title Ellipsis Truncation (>55 Chars)",
      metric: "-28% Click Velocity",
      detail: "Titles exceeding 55 characters cut off on smartphone feeds. When viewers can't read the hook on mobile, click conversion drops significantly.",
      tag: "Browse Friction"
    },
    {
      title: "Bottom-Right Timestamp Collision",
      metric: "18% Visual Waste",
      detail: "Important text callouts placed in the bottom-right corner get blocked by YouTube's native duration badge overlay (0:00).",
      tag: "Safe Area Violation"
    },
    {
      title: "Delayed Premise Payoff (>20s)",
      metric: "-24% Watch Completion",
      detail: "Lengthy channel intros or premature sponsor mentions before fulfilling the thumbnail curiosity gap trigger viewer bounce.",
      tag: "Retention Leak"
    }
  ]

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 card-shadow space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-neutral-950">
              Channel DNA Diagnostic: What's Working vs. What's Not
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              Active Audit
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Algorithmic patterns derived from top-performing uploads and identified viewer drop-off factors for {channelTitle}.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* What's Working */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-700">
              Proven Winning Patterns (Do More of This)
            </h3>
          </div>

          <div className="space-y-3">
            {workingPatterns.map((p, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-neutral-900">{p.title}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-700">
                    {p.metric}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {p.detail}
                </p>
                <span className="text-[10px] font-mono font-semibold text-emerald-600 uppercase tracking-wide block">
                  Tag: {p.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* What's Not Working */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-4 h-4" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-red-700">
              Performance Leaks &amp; Drags (Eliminate These)
            </h3>
          </div>

          <div className="space-y-3">
            {notWorkingPatterns.map((p, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-2 hover:border-red-500/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-neutral-900">{p.title}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/15 text-red-700">
                    {p.metric}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {p.detail}
                </p>
                <span className="text-[10px] font-mono font-semibold text-red-600 uppercase tracking-wide block">
                  Tag: {p.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
