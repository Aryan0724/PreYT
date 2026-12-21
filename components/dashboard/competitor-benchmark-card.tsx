"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, ExternalLink, TrendingUp, Users } from "lucide-react"
import { Card } from "@/components/ui/card"
import type { TopicCompetitorMap } from "@/lib/types/analysis"

function formatCompact(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return String(num)
}

export function CompetitorBenchmarkCard({
  competitorMap,
  draftTitle,
}: {
  competitorMap?: TopicCompetitorMap
  draftTitle: string
}) {
  if (!competitorMap || !competitorMap.competitors || competitorMap.competitors.length === 0) {
    return null
  }

  const draftLen = draftTitle.trim().length

  return (
    <Card className="p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-foreground">
                Competing YouTube Videos on This Topic
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold uppercase">
                Live Comparison
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mapped against real YouTube uploads matching &ldquo;{competitorMap.query_used}&rdquo; in {competitorMap.category}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <span className="px-2.5 py-1 rounded-lg bg-muted/60 border text-[11px] font-mono font-semibold text-foreground">
            Your title: {draftLen}ch
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-muted/60 border text-[11px] font-mono font-semibold text-foreground">
            Competitor avg: {competitorMap.avg_title_length}ch
          </span>
        </div>
      </div>

      {/* Key Benchmark Summary */}
      <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-foreground">
          <span className="inline-flex items-center gap-1 text-blue-600">
            <TrendingUp className="w-3.5 h-3.5" />
            Topic Comparison Summary
          </span>
          <span className="text-muted-foreground font-mono text-[11px]">
            {competitorMap.pct_with_numbers}% use numbers · {competitorMap.pct_with_questions}% use questions
          </span>
        </div>
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          {competitorMap.takeaway}
        </p>
      </div>

      {/* Live Competitor Video Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {competitorMap.competitors.slice(0, 6).map((comp) => (
          <div
            key={comp.video_id}
            className="rounded-xl border border-border bg-muted/20 overflow-hidden flex flex-col justify-between hover:border-blue-300 transition-colors"
          >
            <div>
              <div className="aspect-video relative bg-slate-900 overflow-hidden">
                <img
                  src={comp.thumbnail_url}
                  alt={comp.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/85 text-white text-[10px] font-bold">
                  {comp.outlier_ratio.toFixed(1)}× avg
                </span>
              </div>
              <div className="p-3.5 space-y-2">
                <p className="text-xs font-bold text-foreground line-clamp-2 leading-snug">
                  {comp.title}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {comp.channel_name} · {formatCompact(comp.video_views)} views
                </p>
                {comp.packaging_signals && comp.packaging_signals.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {comp.packaging_signals.map((sig) => (
                      <span
                        key={sig}
                        className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px] font-medium text-muted-foreground"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-3.5 pb-3 pt-1 border-t border-border/60 flex items-center justify-between text-[11px]">
              <Link
                href={`/dashboard/analyze?title=${encodeURIComponent(comp.title)}`}
                className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                <span>Test angle</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
              <a
                href={comp.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
              >
                <span>Watch</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
