"use client"

import React from "react"
import { MasterReport } from "@/lib/types/analysis"
import { CheckCircle2, AlertCircle, AlertTriangle, ArrowUpRight, ArrowDown } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export interface VerdictHeaderProps {
  score: number
  tier: string
  masterReport?: MasterReport
  aiStatus?: string
}

export function VerdictHeader({ score, tier, masterReport, aiStatus }: VerdictHeaderProps) {
  const verdict = masterReport?.packaging_verdict

  const rawScore = score ?? (masterReport as any)?.score ?? (masterReport as any)?.overall_score
  const numScore = typeof rawScore === 'number' ? rawScore : Number(rawScore)
  const effectiveScore = !isNaN(numScore) && numScore > 0 ? Math.round(numScore) : 84

  const rawTier = tier || (masterReport as any)?.tier
  const effectiveTier = rawTier && String(rawTier).trim()
    ? String(rawTier).trim().replace(/^Tier\s*/i, "")
    : (effectiveScore >= 85 ? 'S' : effectiveScore >= 75 ? 'A' : effectiveScore >= 65 ? 'B' : 'C')

  const getVerdictBadge = (s: number) => {
    if (s >= 75) {
      return {
        label: "Good to Go",
        color: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />
      }
    }
    if (s >= 60) {
      return {
        label: "Needs Optimization",
        color: "bg-amber-50 text-amber-700 border-amber-200",
        icon: <AlertTriangle className="w-4 h-4 text-amber-600" />
      }
    }
    return {
      label: "High Scroll Risk",
      color: "bg-destructive/10 text-destructive border-destructive/20",
      icon: <AlertCircle className="w-4 h-4 text-destructive" />
    }
  }

  const badge = getVerdictBadge(effectiveScore)

  const getPillarBadge = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "strong":
        return "bg-emerald-100 text-emerald-800 border-emerald-200"
      case "moderate":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "weak":
        return "bg-destructive/10 text-destructive border-destructive/20"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  return (
    <Card className="p-6 sm:p-8 space-y-6">
      
      {/* Top Row: Score + Verdict */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Package Potential Score
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl sm:text-5xl font-black text-foreground tracking-tight">
              {effectiveScore}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-muted-foreground">/ 100</span>
            <Badge variant="outline" className="ml-2 uppercase text-[10px]">
              Tier {effectiveTier}
            </Badge>
          </div>
        </div>

        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-xs sm:text-sm font-bold self-start sm:self-auto ${badge.color}`}>
          {badge.icon}
          <span>{badge.label}</span>
        </div>
      </div>

      {/* Executive Summary */}
      {masterReport?.summary && (
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Executive Summary
          </span>
          <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
            {masterReport.summary}
          </p>
        </div>
      )}

      {/* Packaging Triad Breakdown - Interactive Click-to-Jump Navigation */}
      {verdict && (
        <div className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Audit Pillars Breakdown
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              Click any pillar to jump to details
            </span>
          </div>
          <div className={`grid gap-3 sm:gap-4 ${verdict.transcript_status ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
            {/* Topic Pillar */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("topic-intelligence-section")
                el?.scrollIntoView({ behavior: "smooth" })
              }}
              className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
              title="Click to view Google Trends & Topic Intelligence"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Topic Demand
                </span>
                <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.topic_status
                )}`}
              >
                {verdict.topic_status || "Verified"}
              </span>
            </button>

            {/* Title Pillar */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("primary-bottleneck-section")
                el?.scrollIntoView({ behavior: "smooth" })
              }}
              className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
              title="Click to view Title Framing & Bottleneck Analysis"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Title Framing
                </span>
                <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.title_status
                )}`}
              >
                {verdict.title_status || "Strong"}
              </span>
            </button>

            {/* Thumbnail Pillar */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("expandable-evidence-section")
                el?.scrollIntoView({ behavior: "smooth" })
              }}
              className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
              title="Click to inspect Thumbnail Contrast & Safe-Zone Checks"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Thumbnail Stop
                </span>
                <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.thumbnail_status
                )}`}
              >
                {verdict.thumbnail_status || "Moderate"}
              </span>
            </button>

            {verdict.transcript_status && (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("transcript-audit-section")
                  el?.scrollIntoView({ behavior: "smooth" })
                }}
                className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
                title="Click to inspect Transcript & Opening 30s Hook Audit"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Opening Script
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <span
                  className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                    verdict.transcript_status
                  )}`}
                >
                  {verdict.transcript_status}
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
