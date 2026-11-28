"use client"

import React from "react"
import Link from "next/link"
import {
  Smartphone,
  Eye,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from "lucide-react"

export function NotionFeatures() {
  const features = [
    {
      icon: <Smartphone className="w-5 h-5 text-[#EE1122]" />,
      badge: "Mobile Shield",
      title: "The 54-Character Mobile Cutoff Rule",
      description:
        "Over 75% of YouTube watch time happens on mobile. When titles exceed 54 characters, YouTube ruthlessly adds ellipses (...), cutting off your hook. PreYT guarantees your core curiosity keyword is always visible before the fold.",
      visual: (
        <div className="mt-4 p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] font-mono text-xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[#787774]">
            <span>iPhone 15 Feed Cutoff</span>
            <span className="text-[#9B1C1C] font-semibold">54 Max</span>
          </div>
          <div className="text-[#191919] font-medium leading-relaxed">
            <span>Why 90% of Local AI Deployments Fail in Production</span>
            <span className="bg-[#FDE8E8] text-[#9B1C1C] px-1 py-0.5 rounded ml-1 line-through">
              ...and What To Do Instead
            </span>
          </div>
        </div>
      )
    },
    {
      icon: <Eye className="w-5 h-5 text-[#0070F3]" />,
      badge: "Contrast Engine",
      title: "YouTube Dark Mode Feed Contrast",
      description:
        "85%+ of YouTube app sessions use Dark Mode. Muddy, low-contrast thumbnails that look fine on your brightly lit Photoshop canvas blend into the pitch-black YouTube feed. PreYT measures true luminance delta against #0F0F0F.",
      visual: (
        <div className="mt-4 p-3 rounded-xl bg-[#0F0F0F] border border-neutral-800 text-white font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-neutral-800 border border-neutral-700 flex items-center justify-center text-[10px] text-neutral-400">
              88%
            </div>
            <div>
              <div className="text-[11px] font-bold text-emerald-400">High Feed Separation</div>
              <div className="text-[10px] text-neutral-400">Optimal edge pop</div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] border border-emerald-800">
            Pass
          </span>
        </div>
      )
    },
    {
      icon: <Clock className="w-5 h-5 text-[#FF8800]" />,
      badge: "Collision Detector",
      title: "Timestamp Safe Zone Margins",
      description:
        "YouTube's video duration badge (e.g., '14:28') is permanently rendered over the bottom-right 20% of your thumbnail. Never let crucial facial expressions, numbers, or key visual hooks get covered by the time badge.",
      visual: (
        <div className="mt-4 p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] font-mono text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#107C41]" />
            <span className="text-[11px] font-medium text-[#191919]">Bottom-Right 180×60px Zone</span>
          </div>
          <span className="text-[10px] font-semibold text-[#03543F] bg-[#DEF7EC] px-2 py-0.5 rounded">
            Zero Text Collision
          </span>
        </div>
      )
    },
    {
      icon: <Sparkles className="w-5 h-5 text-[#8A2BE2]" />,
      badge: "Semantic Synergy",
      title: "Curiosity Without Redundancy",
      description:
        "Amateur packaging repeats the title in the thumbnail text. Elite creators use the thumbnail to introduce visual tension, and the title to pose the unresolved question. PreYT scores your packaging synergy in real time.",
      visual: (
        <div className="mt-4 p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] text-xs space-y-2">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#787774]">Visual Question:</span>
            <span className="font-semibold text-[#191919]">High Emotion</span>
          </div>
          <div className="flex justify-between text-[11px]">
            <span className="text-[#787774]">Title Resolution:</span>
            <span className="font-semibold text-[#107C41]">Complementary Hook</span>
          </div>
        </div>
      )
    }
  ]

  return (
    <section className="py-20 bg-[#FAF9F6] border-t border-b border-[#E8E7E4] text-[#191919]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header (Notion Style) */}
        <div className="max-w-2xl text-left mb-14">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-3">
            <span>Essential Diagnostics</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            Every packaging decision, side by side.
          </h2>
          <p className="mt-3 text-base text-[#5A5A5A] leading-relaxed">
            Stop guessing why your videos don't get clicked. PreYT exposes the four silent packaging flaws that kill YouTube impressions before your video even has a chance.
          </p>
        </div>

        {/* 4 Modular Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E5E5E0] shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-[#D0D0CD] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] flex items-center justify-center shrink-0">
                    {f.icon}
                  </div>
                  <span className="text-xs font-mono font-medium text-[#787774] bg-[#F1F1EF] px-2.5 py-0.5 rounded">
                    {f.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#111111] mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-[#5A5A5A] leading-relaxed">
                  {f.description}
                </p>
              </div>

              {f.visual}
            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-white border border-[#E5E5E0] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#DEF7EC] text-[#03543F] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#191919]">YouTube Data API Compliant</h4>
              <p className="text-xs text-[#787774]">PreYT operates strictly with public metadata. We never ask for edit or delete channel permissions.</p>
            </div>
          </div>
          <Link
            href="/tools/youtube-feed-preview"
            className="px-4 py-2 rounded-lg bg-[#F1F1EF] hover:bg-[#191919] hover:text-white text-xs font-semibold text-[#191919] transition-all flex items-center gap-1.5 shrink-0"
          >
            <span>Open Feed Previewer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>
    </section>
  )
}
