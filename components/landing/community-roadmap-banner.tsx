"use client"

import React from "react"
import Link from "next/link"
import { Sparkles, ThumbsUp, ArrowRight, Lightbulb, MessageSquarePlus } from "lucide-react"

export function CommunityRoadmapBanner() {
  return (
    <section className="w-full py-16 px-4 sm:px-6 lg:px-8 border-t border-b border-neutral-800 bg-neutral-950/60 relative overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
        <div className="space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-red-600/10 text-red-500 border border-red-600/20">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>COMMUNITY-DRIVEN ROADMAP</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Tell Us What to Build Next. Vote &amp; Submit Suggestions.
          </h2>
          <p className="text-sm text-neutral-400 max-w-xl leading-relaxed">
            Every feature on PreYT — from our Thumbnail-to-Transcript Promise Audit to our UI Danger Zone Simulator — was voted by creators. Submit your idea or upvote existing community requests.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <Link
            href="/roadmap"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/20 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Submit a Suggestion</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
          <Link
            href="/roadmap"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-neutral-700 hover:border-neutral-500 text-neutral-300 hover:text-white font-semibold text-sm transition-all"
          >
            <ThumbsUp className="w-4 h-4 text-emerald-500" />
            <span>Vote on Features</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
