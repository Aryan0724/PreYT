"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  Type,
  Image as ImageIcon,
  Layers,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Eye,
  Sliders,
  Sparkles
} from "lucide-react"

const CORE_CAPABILITIES = [
  {
    id: "title",
    title: "Title Intelligence",
    tagline: "Mobile Truncation & Linguistic Tension",
    icon: Type,
    badge: "54-Char Mobile Limit",
    headline: "Front-load your outcome before mobile feeds cut you off.",
    description:
      "Over 70% of YouTube views happen on mobile devices where titles truncate after ~54 characters. PreYT analyzes linguistic curiosity tension, measures cognitive reading friction, and ensures your key hook is visible in the viewer's immediate eye-path.",
    bullets: [
      "Exact 54-character mobile viewport cutoff detection",
      "Curiosity tension & cognitive friction scoring",
      "Power-word placement & click-worthiness analysis",
      "Elimination of generic, corporate-sounding title fluff"
    ],
    sampleBefore: "My Honest Long-Term Review of the M4 MacBook Pro After 3 Weeks",
    sampleAfter: "M4 MacBook Pro: Stop Buying the Base Model"
  },
  {
    id: "thumbnail",
    title: "Thumbnail Intelligence",
    tagline: "Dark Theme Contrast & Safe Zones",
    icon: ImageIcon,
    badge: "Computer Vision Engine",
    headline: "Luminance separation against YouTube's dark mode (#0F0F0F).",
    description:
      "A thumbnail that looks great on an edit canvas can vanish when placed on YouTube's dark feed. PreYT tests subject rim lighting, runs an automatic 120px squint-clarity test, and flags when YouTube's bottom-right duration badge covers key text or faces.",
    bullets: [
      "Dark mode (#0F0F0F) & light mode contrast benchmark",
      "Bottom-right timestamp badge collision detector",
      "120px mobile squint-test composition clarity",
      "Visual focal-point & subject isolation measurement"
    ],
    sampleBefore: "Text placed in bottom-right corner covered by '12:45' duration badge",
    sampleAfter: "Subject isolated on left third, high rim light, safe zone 100% clear"
  },
  {
    id: "compatibility",
    title: "Packaging Compatibility",
    tagline: "Title + Thumbnail Synergy Check",
    icon: Layers,
    badge: "Synergy Heuristics",
    headline: "Ensure your title and thumbnail complement without repeating.",
    description:
      "The biggest packaging mistake is repeating the exact same words on the thumbnail that appear in the title. PreYT measures semantic synergy—ensuring the thumbnail creates curiosity that the title answers, maximizing click tension.",
    bullets: [
      "Title-to-thumbnail redundancy & text collision check",
      "Semantic tension & visual promise alignment",
      "Promise delivery verification (reducing bounce drop-off)",
      "Multi-variant compatibility testing before upload"
    ],
    sampleBefore: "Title: 'How to Save Money' · Thumbnail text: 'HOW TO SAVE MONEY'",
    sampleAfter: "Title: 'Why 99% Fail at Budgeting' · Thumbnail text: '$0 IN 30 DAYS'"
  },
  {
    id: "niche",
    title: "Niche Intelligence",
    tagline: "Category-Calibrated Benchmarks",
    icon: BarChart3,
    badge: "Empirical Baselines",
    headline: "Evaluated against what actually wins in your category.",
    description:
      "A tech documentary packaging style will fail on a gaming channel. PreYT benchmarks your drafts against winning patterns across specific YouTube niches, giving you category-specific recommendations rather than one-size-fits-all advice.",
    bullets: [
      "Calibrated across Tech, Finance, Documentary, Gaming & Education",
      "Real-time saturation checks against viral template fatigue",
      "Outlier formula benchmarks from top channels in your niche",
      "Custom advice tailored to your target audience's expectations"
    ],
    sampleBefore: "Generic ChatGPT prompt: 'The Ultimate Guide to Coding in 2026'",
    sampleAfter: "Niche-calibrated hook: 'I Rebuilt an OS from Scratch in 48 Hours'"
  }
]

export function PackagingCapabilities() {
  const [activeTab, setActiveTab] = useState(CORE_CAPABILITIES[0].id)

  const active = CORE_CAPABILITIES.find((c) => c.id === activeTab) || CORE_CAPABILITIES[0]
  const Icon = active.icon

  return (
    <section id="capabilities" className="py-20 md:py-28 bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200/60">
            <Sparkles className="w-3.5 h-3.5 text-red-600" />
            <span>CORE PACKAGING INTELLIGENCE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-neutral-950 leading-[1.12]">
            Four diagnostic pillars <br />
            <span className="text-[#EE1122]">behind every audit.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 font-normal leading-relaxed">
            PreYT doesn&apos;t generate vague SEO tags. We evaluate the four physical components that determine whether a viewer clicks or scrolls past:
          </p>

          {/* Interactive Capability Selector Tabs */}
          <div className="pt-4 flex flex-wrap items-center gap-2">
            {CORE_CAPABILITIES.map((cap) => {
              const CapIcon = cap.icon
              const isSelected = cap.id === activeTab
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setActiveTab(cap.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-neutral-950 text-white shadow-sm"
                      : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                  }`}
                >
                  <CapIcon className={`w-4 h-4 ${isSelected ? "text-red-500" : "text-neutral-500"}`} />
                  <span>{cap.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Detailed Pillar Card */}
        <div className="p-8 sm:p-12 rounded-3xl bg-neutral-50 border border-neutral-200 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Details (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-red-600 text-white">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <span className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider block">
                  {active.tagline}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-neutral-950">
                  {active.title}
                </h3>
              </div>
            </div>

            <p className="text-base sm:text-lg text-neutral-800 font-medium leading-snug">
              {active.headline}
            </p>

            <p className="text-sm text-neutral-600 leading-relaxed font-normal">
              {active.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {active.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-neutral-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Concrete Before / After Demonstration Card (5 cols) */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-neutral-200 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-widest">
                CRITIQUE BREAKDOWN
              </span>
              <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 font-mono text-[11px] font-bold">
                {active.badge}
              </span>
            </div>

            {/* Before */}
            <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200/70 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-red-700 uppercase">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>COMMON MISTAKE (BEFORE)</span>
              </div>
              <p className="text-xs text-neutral-800 font-medium">
                {active.sampleBefore}
              </p>
            </div>

            {/* After */}
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-800 uppercase">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>PREYT FIX (AFTER)</span>
              </div>
              <p className="text-xs text-neutral-900 font-bold">
                {active.sampleAfter}
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/signup?intent=capabilities"
                className="w-full py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-2xs"
              >
                <span>Audit Your Video In This Mode</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
