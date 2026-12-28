"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, Sliders, Smartphone, CheckCircle2 } from "lucide-react"

const STEPS = [
  {
    num: "01",
    tag: "ANALYSE",
    title: "Input Title & Thumbnail Draft",
    description:
      "Enter your working title and upload your thumbnail draft before you record — or connect your channel via read-only Google OAuth for calibrated baselines.",
    detail: "Evaluates mobile 54-char boundary, safe zones, and file formats (PNG, JPG, WebP)."
  },
  {
    num: "02",
    tag: "UNDERSTAND",
    title: "Diagnose Feed Performance Heuristics",
    description:
      "Our computer-vision engine checks dark-mode feed contrast (#0F0F0F), tests squint clarity, and flags duration timestamp collisions.",
    detail: "Identifies whether your hook cuts off on iPhone and Android mobile feeds."
  },
  {
    num: "03",
    tag: "IMPROVE",
    title: "Apply Plain-English Actionable Fixes",
    description:
      "Receive plain-English adjustments: 'Move the primary payoff to the first 4 words' or 'Increase subject rim lighting to pop against dark mode'.",
    detail: "Fix critical packaging bottlenecks before spending 40 hours shooting and editing."
  }
]

export function HowItWorks() {
  return (
    <section className="py-20 md:py-24 bg-white border-b border-neutral-200" id="how-it-works">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold tracking-wider uppercase border border-red-200/60">
            <span>[ THE 3-STEP WORKFLOW ]</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-neutral-950 leading-[1.12]">
            How creators audit packaging <br />
            <span className="text-red-600">in under 60 seconds.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 font-normal leading-relaxed">
            A fast, repeatable pre-upload checkpoint between finishing your script and hitting record:
          </p>
        </div>

        {/* 3 Step Flow Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {STEPS.map((step, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-neutral-50 border border-neutral-200 space-y-5 flex flex-col justify-between hover:border-neutral-300 transition-colors shadow-2xs"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-950 text-white font-mono font-black text-base flex items-center justify-center shadow-xs">
                    {step.num}
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-md bg-red-100/70 text-red-700 tracking-wider">
                    {step.tag}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-neutral-950 leading-snug">
                  {step.title}
                </h3>

                <p className="text-sm text-neutral-600 leading-relaxed font-normal">
                  {step.description}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-200 text-xs font-mono text-neutral-500">
                {step.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Post-steps Quick Action Callout */}
        <div className="p-6 rounded-2xl bg-neutral-100/70 border border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-neutral-900">Want to see the diagnostic report format?</h4>
            <p className="text-xs text-neutral-600">Test any title or thumbnail in the live interactive sandbox above.</p>
          </div>
          <a
            href="#demo"
            className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0 shadow-xs cursor-pointer"
          >
            Try Live Demo
          </a>
        </div>

      </div>
    </section>
  )
}
