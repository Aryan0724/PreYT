"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  Cpu,
  Layers,
  Code2,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check
} from "lucide-react"

export function NotionEngineeringSections() {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="bg-white text-[#191919]" id="architecture">
      
      {/* ==================================================================== */}
      {/* 1. ENGINEERING METRICS STRIP                                         */}
      {/* ==================================================================== */}
      <section className="py-12 bg-[#FAF9F6] border-t border-b border-[#E8E7E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-left">
            
            <div className="border-l-2 border-[#111111] pl-4">
              <span className="text-3xl sm:text-4xl font-black font-mono text-[#111111] block">
                2.4M+
              </span>
              <span className="text-xs text-[#787774] mt-1 block font-medium">
                Title strings parsed through heuristic syntax pipeline
              </span>
            </div>

            <div className="border-l-2 border-[#111111] pl-4">
              <span className="text-3xl sm:text-4xl font-black font-mono text-[#111111] block">
                &lt; 80ms
              </span>
              <span className="text-xs text-[#787774] mt-1 block font-medium">
                End-to-end tokenization and contrast execution latency
              </span>
            </div>

            <div className="border-l-2 border-[#111111] pl-4">
              <span className="text-3xl sm:text-4xl font-black font-mono text-[#111111] block">
                0 Auth
              </span>
              <span className="text-xs text-[#787774] mt-1 block font-medium">
                Channel permissions or Google OAuth tokens required
              </span>
            </div>

            <div className="border-l-2 border-[#111111] pl-4">
              <span className="text-3xl sm:text-4xl font-black font-mono text-[#111111] block">
                3.4x
              </span>
              <span className="text-xs text-[#787774] mt-1 block font-medium">
                Average browse CTR multiplier for validated outlier packages
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 2. TITLE FORENSICS & SYNTAX INTELLIGENCE                             */}
      {/* ==================================================================== */}
      <section className="py-24 border-b border-[#E8E7E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-14 items-center">
            
            {/* Text Column (Left) */}
            <div className="md:col-span-5 space-y-5 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-mono font-medium text-[#4D4D4D]">
                <span>MODULE 01 · SYNTAX FORENSICS</span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#111111] leading-tight">
                Lexical tension. Without clickbait penalty.
              </h2>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                Modern YouTube algorithms penalize deceptive clickbait while aggressively promoting curiosity loops that withholding the payoff until the viewer watches.
              </p>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                PreYT's forensic engine tokenizes candidate titles into semantic classes: extracting tension coefficients, penalizing generic filler nouns, and validating mobile character thresholds.
              </p>

              <div className="pt-2 space-y-2 font-mono text-xs text-[#37352F]">
                <div className="flex items-center justify-between p-2 rounded bg-[#FAF9F6] border border-[#E8E7E4]">
                  <span>Power Words Weight Matrix</span>
                  <span className="text-emerald-700 font-bold">EXPOSED (+0.18) · SECRET (+0.15)</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-[#FAF9F6] border border-[#E8E7E4]">
                  <span>Generic Noun Penalty</span>
                  <span className="text-red-700 font-bold">TUTORIAL (-0.05) · VLOG (-0.05)</span>
                </div>
              </div>
            </div>

            {/* Visual Column (Right): Architecture Card */}
            <div className="md:col-span-7">
              <div className="p-6 sm:p-7 rounded-2xl border border-[#E5E5E0] bg-[#FAF9F6] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E7E4] text-xs font-mono text-[#787774]">
                  <span>forensics_analyzer.py · AST Breakdown</span>
                  <span className="text-emerald-700 font-bold">Status: Parsed</span>
                </div>

                {/* Structured JSON / Code readout */}
                <div className="rounded-xl bg-white border border-[#E8E7E4] p-4 font-mono text-xs space-y-2 text-[#191919] overflow-x-auto">
                  <div className="text-[#787774]">// Heuristic Syntax Output</div>
                  <div>{"{"}</div>
                  <div className="pl-4">
                    <span className="text-purple-700">"pattern"</span>: <span className="text-emerald-700">"Contrarian Warning"</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-purple-700">"mobile_cutoff_chars"</span>: <span className="text-blue-700">48</span>, <span className="text-[#787774]">// Safe threshold: 54</span>
                  </div>
                  <div className="pl-4">
                    <span className="text-purple-700">"reveals_payoff"</span>: <span className="text-blue-700">false</span>, <span className="text-[#787774]">// Curiosity loop maintained</span>
                  </div>
                  <div className="pl-4">
                    <span className="text-purple-700">"total_word_impact"</span>: <span className="text-blue-700">+0.67</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-purple-700">"recommendation"</span>: <span className="text-emerald-700">"OPTIMAL: Tension front-loaded in first 3 words."</span>
                  </div>
                  <div>{"}"}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[#E8E7E4] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#787774]">Mobile Truncation Probability:</span>
                  <span className="font-bold text-emerald-700">0.00% (48 &lt; 54 Chars)</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. DANGER ZONE GEOMETRY & LUMINANCE DELTA                            */}
      {/* ==================================================================== */}
      <section className="py-24 border-b border-[#E8E7E4] bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-14 items-center">
            
            {/* Visual Column (Left): Coordinate Grid */}
            <div className="md:col-span-7 order-2 md:order-1">
              <div className="p-6 sm:p-7 rounded-2xl border border-[#E5E5E0] bg-white shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E7E4] text-xs font-mono text-[#787774]">
                  <span>ui_clash_engine.py · Coordinate Matrix</span>
                  <span className="text-emerald-700 font-bold">1280 × 720 px</span>
                </div>

                {/* Vector Geometry Canvas */}
                <div className="relative aspect-video rounded-xl bg-[#0F0F0F] border border-neutral-800 p-4 flex flex-col justify-between overflow-hidden">
                  
                  {/* Grid overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#262626_1px,transparent_1px),linear-gradient(to_bottom,#262626_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 pointer-events-none" />

                  {/* Top Safe Area */}
                  <div className="relative z-10 flex justify-between items-start text-[10px] font-mono text-neutral-400">
                    <span className="bg-neutral-900/90 px-2 py-0.5 rounded border border-neutral-700">
                      Primary Saliency Zone [0.0, 0.0, 0.75, 0.75]
                    </span>
                    <span className="text-emerald-400 font-bold">
                      Luminance Δ: +88%
                    </span>
                  </div>

                  {/* Bottom Right UI Danger Zone */}
                  <div className="relative z-10 self-end w-36 h-14 rounded border-2 border-dashed border-red-500 bg-red-500/20 flex flex-col items-center justify-center text-center p-1">
                    <span className="text-[10px] font-mono font-bold text-red-300 uppercase">
                      YouTube Timestamp Zone
                    </span>
                    <span className="text-[9px] font-mono text-neutral-300">
                      [0.75, 0.75, 1.0, 1.0]
                    </span>
                  </div>

                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E8E7E4]">
                    <span className="text-[10px] text-[#787774] block">Bounding Box Collision</span>
                    <strong className="text-emerald-700 block mt-0.5">0.00% Intersection (SAFE)</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E8E7E4]">
                    <span className="text-[10px] text-[#787774] block">Dark Mode Contrast ΔL</span>
                    <strong className="text-emerald-700 block mt-0.5">+88% vs #0F0F0F Background</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Text Column (Right) */}
            <div className="md:col-span-5 order-1 md:order-2 space-y-5 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-mono font-medium text-[#4D4D4D]">
                <span>MODULE 02 · GEOMETRIC DANGER ZONES</span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#111111] leading-tight">
                The math of where YouTube renders over your art.
              </h2>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                YouTube’s UI overlays (timestamps, playlist badges, watch-later icons) are permanently rendered over the bottom-right and top-right coordinates of your video thumbnail.
              </p>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                PreYT maps the exact bounding box danger zone <code className="font-mono text-xs bg-[#EFEFEF] px-1 py-0.5 rounded">[0.75, 0.75, 1.0, 1.0]</code> to verify that facial expressions, critical numbers, and visual hooks never get blocked.
              </p>

              <div className="pt-2 text-xs font-mono text-[#37352F] space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                  <span>Calculates intersection over union (IoU) with subject coordinates</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                  <span>Calculates peripheral luminance delta against #0F0F0F canvas</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. STATISTICAL OUTLIER DETECTION                                     */}
      {/* ==================================================================== */}
      <section className="py-24 border-b border-[#E8E7E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-14 items-center">
            
            {/* Text Column (Left) */}
            <div className="md:col-span-5 space-y-5 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-mono font-medium text-[#4D4D4D]">
                <span>MODULE 03 · OUTLIER RATIO MATHEMATICS</span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#111111] leading-tight">
                Statistical outlier isolation. Not competitor stalking.
              </h2>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                Raw view counts are deceptive. A 500K view video on a 10M subscriber channel is an underperforming failure; on a 25K channel, it is a 20x viral breakout.
              </p>

              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
                PreYT computes the authentic asymmetric multiplier:
              </p>

              <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E8E7E4] font-mono text-xs text-[#111111]">
                Outlier_Ratio = Video_Views / Channel_Baseline_Mean
              </div>

              <p className="text-xs text-[#787774] leading-relaxed">
                Videos above 3.0x are flagged as significant outliers; above 5.0x as major breakouts; above 10.0x as viral anomalies.
              </p>
            </div>

            {/* Visual Column (Right): Notion Database Table View */}
            <div className="md:col-span-7">
              <div className="rounded-xl border border-[#E8E7E4] bg-white shadow-sm overflow-hidden text-xs">
                <div className="px-4 py-3 bg-[#FAF9F6] border-b border-[#E8E7E4] flex items-center justify-between text-[#787774] font-mono">
                  <span className="font-bold text-[#111111]">outlier_detector.py · Niche Anomaly Stream</span>
                  <span>min_ratio &ge; 3.0x</span>
                </div>

                <div className="divide-y divide-[#EFEFEF]">
                  {[
                    {
                      id: "o1",
                      title: "I Replaced My Entire Engineering Team With 4 Local AI Models",
                      ratio: "7.4x",
                      views: "642K",
                      baseline: "86K",
                      pattern: "Extreme Contrast + Exact Number"
                    },
                    {
                      id: "o2",
                      title: "The Silent Death of Open Source Software (2026)",
                      ratio: "5.2x",
                      views: "410K",
                      baseline: "78K",
                      pattern: "Contrarian Doom Framing"
                    },
                    {
                      id: "o3",
                      title: "Stop Running Local LLMs Like This (Production Mistake)",
                      ratio: "4.8x",
                      views: "385K",
                      baseline: "80K",
                      pattern: "Direct Urgency Intervention"
                    }
                  ].map((row) => (
                    <div key={row.id} className="p-3.5 hover:bg-[#FAF9F6] transition-colors flex items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-semibold text-[#111111] text-xs">{row.title}</p>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#787774]">
                          <span className="px-1.5 py-0.2 rounded bg-[#DEF7EC] text-[#03543F] font-bold">
                            {row.ratio} Outlier
                          </span>
                          <span>•</span>
                          <span>Views: {row.views} (Baseline: {row.baseline})</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleCopy(row.title, row.id)}
                        className="px-2.5 py-1 rounded bg-[#F1F1EF] hover:bg-[#191919] hover:text-white text-[11px] font-mono transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                      >
                        {copiedId === row.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === row.id ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  )
}
