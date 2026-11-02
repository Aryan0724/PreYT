"use client"

import React from "react"
import Link from "next/link"
import { Flame, Radar, Lightbulb, Dna, ArrowRight, TrendingUp, Sparkles, Compass } from "lucide-react"

const DISCOVERY_TOOLS = [
  {
    id: "outliers",
    title: "Niche Outliers",
    icon: Flame,
    badge: "5x - 50x Multipliers",
    tagline: "Outperforming Videos",
    description:
      "Find smaller channels getting 50,000 to 500,000 views on a video despite having only 2,000 subscribers. PreYT isolates pure packaging anomalies—identifying the exact title-thumbnail formula that caused YouTube to push it.",
    outcome: "Identify proven packaging angles before your competitors do."
  },
  {
    id: "radar",
    title: "Creator Radar",
    icon: Radar,
    badge: "Live Topic Velocity",
    tagline: "Emerging Content Gaps",
    description:
      "Track rising topics and unserved questions across your category. We mine viewer comments to uncover exactly what your audience is asking for that existing videos failed to deliver.",
    outcome: "Stop guessing what to film next. Create videos viewers are already demanding."
  },
  {
    id: "sandbox",
    title: "Idea Sandbox",
    icon: Lightbulb,
    badge: "Demand Validation",
    tagline: "Concept Testing",
    description:
      "Brainstorm and test video ideas in a dedicated workspace. Score concepts against current niche demand and draft 3 packaging variants before you spend 30 hours shooting.",
    outcome: "Eliminate video concepts with low interest before you invest production budget."
  },
  {
    id: "dna",
    title: "Channel DNA",
    icon: Dna,
    badge: "Historic Patterns",
    tagline: "Channel Identity",
    description:
      "Understand what formats, topics, and thumbnail compositions have historically succeeded on your channel. PreYT analyzes your library using public statistics to isolate your winning formula.",
    outcome: "Double down on what works for your specific audience without losing your creative voice."
  }
]

export function DiscoveryCapabilities() {
  return (
    <section className="py-20 md:py-28 bg-neutral-900 text-white relative border-b border-neutral-800" id="discovery">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 text-red-400 text-xs font-mono font-bold uppercase tracking-wider border border-red-500/20">
            <Compass className="w-3.5 h-3.5 text-red-500" />
            <span>DISCOVERY &amp; TOPIC INTELLIGENCE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-[1.12]">
            Know what to create next, <br />
            <span className="text-[#EE1122]">not just how to package it.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-400 font-normal leading-relaxed">
            Great packaging cannot save a video no one wants. PreYT combines packaging diagnostics with four discovery tools to ensure you film topics with validated demand:
          </p>
        </div>

        {/* 4 Cards Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {DISCOVERY_TOOLS.map((tool) => {
            const ToolIcon = tool.icon
            return (
              <div
                key={tool.id}
                className="p-8 rounded-3xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 transition-colors flex flex-col justify-between space-y-6 shadow-md group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-red-500 group-hover:scale-105 transition-transform">
                      <ToolIcon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-md bg-neutral-900 text-neutral-300 border border-neutral-800">
                      {tool.badge}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider block">
                      {tool.tagline}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">
                      {tool.title}
                    </h3>
                  </div>

                  <p className="text-sm text-neutral-400 leading-relaxed font-normal">
                    {tool.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-800/80 text-xs text-neutral-300 font-medium flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{tool.outcome}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Discover Hub Direct Link */}
        <div className="p-6 rounded-2xl bg-neutral-950/80 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="text-sm font-bold text-white">Looking for breakout video concepts right now?</h4>
            <p className="text-xs text-neutral-400">Explore curated breakthrough opportunities in the Discover Hub.</p>
          </div>
          <Link
            href="/dashboard/discover"
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-2 shrink-0 shadow-sm"
          >
            <span>Explore Discover Hub</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  )
}
