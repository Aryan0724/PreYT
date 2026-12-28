"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, Copy, Sparkles, Wrench } from "lucide-react"
import type { ChannelCalibrationRescueItem } from "@/components/dashboard/channel-calibration-card"

interface RescueQueueCardProps {
  items: ChannelCalibrationRescueItem[]
  aiPowered: boolean
}

export function RescueQueueCard({ items, aiPowered }: RescueQueueCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (!items || items.length === 0) return null

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(id)
    window.setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <section className="rounded-2xl border border-amber-200/80 bg-white p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-600" />
            <span>Back-Catalog Rescue Queue</span>
            {aiPowered && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-bold text-blue-700">
                <Sparkles className="w-2.5 h-2.5" />
                <span>Gemini Diagnosed</span>
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-500">
            Your lowest-ratio recent uploads with specific root-cause diagnosis and repackaged titles tailored to your winners.
          </p>
        </div>
        <Link
          href="/dashboard/channel"
          className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
        >
          <span>Full Channel Breakdown</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {items.map((v) => (
          <div
            key={v.videoId}
            className="rounded-xl border border-amber-200/70 bg-amber-50/25 p-3.5 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <img
                  src={v.thumbnailUrl}
                  alt={v.title}
                  referrerPolicy="no-referrer"
                  className="w-24 aspect-video rounded-md object-cover border border-amber-200 shrink-0"
                />
                <div className="min-w-0">
                  <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-mono font-bold text-[10px]">
                    {v.performanceRatio.toFixed(2)}× median · {v.viewCountFormatted}
                  </span>
                  <p className="text-[11px] font-semibold text-slate-700 line-clamp-2 mt-1 leading-snug">
                    {v.title}
                  </p>
                </div>
              </div>

              {v.whyItMissed ? (
                <p className="text-[11px] text-amber-950 bg-amber-100/60 border border-amber-200/70 rounded-lg p-2 leading-relaxed">
                  <strong>Why it missed:</strong> {v.whyItMissed}
                </p>
              ) : (
                <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-2">
                  Click <strong>Re-calibrate</strong> above to run Gemini diagnosis on this upload.
                </p>
              )}

              {v.rewrittenTitle && (
                <div className="p-2.5 rounded-lg bg-white border border-emerald-200 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold uppercase text-emerald-700">Repackaged Title</span>
                    <span className="font-mono font-bold text-slate-500">{v.rewrittenTitle.length}c</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-snug">{v.rewrittenTitle}</p>
                  {v.thumbText && (
                    <span className="inline-block px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[9px] font-bold">
                      THUMB: {v.thumbText}
                    </span>
                  )}
                  {v.expectedLiftNote && (
                    <p className="text-[10px] text-slate-500 leading-snug">{v.expectedLiftNote}</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-amber-200/60">
              {v.rewrittenTitle ? (
                <button
                  type="button"
                  onClick={() => handleCopy(v.videoId, v.rewrittenTitle!)}
                  className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {copiedId === v.videoId ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedId === v.videoId ? "Copied" : "Copy Title"}</span>
                </button>
              ) : (
                <span />
              )}
              <Link
                href={`/dashboard/analyze?title=${encodeURIComponent(v.rewrittenTitle || v.title)}`}
                className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
              >
                <span>Test Fix</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
