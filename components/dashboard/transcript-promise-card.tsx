"use client"

import React from "react"
import { ShieldCheck, AlertTriangle, Sparkles, CheckCircle2, Flame, ArrowRight } from "lucide-react"
import { Card } from "@/components/ui/card"

export interface TranscriptPromiseAudit {
  score: number
  bounce_risk: "Low" | "Medium" | "High"
  verdict: string
  matched_keywords?: string[]
  hook_advice: string
  word_count?: number
  estimated_delivery_time_sec?: number
}

export function TranscriptPromiseCard({ audit }: { audit: TranscriptPromiseAudit }) {
  if (!audit) return null

  const isLowRisk = audit.bounce_risk === "Low"
  const isMedRisk = audit.bounce_risk === "Medium"

  return (
    <Card className="p-6 md:p-8 space-y-6 border-red-600/30 bg-gradient-to-br from-background via-red-950/5 to-background">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/10 border border-red-600/20 flex items-center justify-center text-red-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-foreground">
                Thumbnail-to-Transcript Promise Audit
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-600 text-white uppercase tracking-wider">
                Retention Defense
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Evaluates whether your opening 30 seconds immediately validates the thumbnail promise.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="text-right">
            <span className="text-2xl font-black text-foreground">{audit.score}</span>
            <span className="text-xs text-muted-foreground font-medium">/100</span>
            <div className="text-[10px] font-semibold text-muted-foreground">Delivery Score</div>
          </div>
          <div className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
            isLowRisk
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
              : isMedRisk
              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
              : "bg-red-500/10 text-red-500 border-red-500/20"
          }`}>
            {isLowRisk ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            <span>{audit.bounce_risk} Bounce Risk</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Verdict & Delivery timing */}
        <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span>Hook Alignment Verdict</span>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {audit.verdict}
          </p>
          {audit.word_count && (
            <p className="text-xs text-muted-foreground">
              Analyzed {audit.word_count} spoken words (~{audit.estimated_delivery_time_sec}s speaking duration).
            </p>
          )}
          {audit.matched_keywords && audit.matched_keywords.length > 0 && (
            <div className="pt-2">
              <span className="text-[11px] font-medium text-muted-foreground block mb-1.5">
                Validated Promise Keywords:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {audit.matched_keywords.map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                    "{kw}"
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Actionable Retention Tip */}
        <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>30-Second Drop-off Defense</span>
          </div>
          <p className="text-xs text-foreground leading-relaxed">
            {audit.hook_advice}
          </p>
          <div className="pt-2 text-[11px] text-muted-foreground flex items-center gap-1.5">
            <ArrowRight className="w-3 h-3 text-primary shrink-0" />
            <span>Delivering on the thumbnail in the first 15 seconds boosts early completion velocity by up to 24%.</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
