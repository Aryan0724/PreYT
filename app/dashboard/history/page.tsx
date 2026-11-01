"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { History, ArrowRight, Clock, Trash2, Zap, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface HistoryItem {
  id: string
  title?: string
  score: number
  tier: string
  timestamp: number
}

const SEED_HISTORY_ITEMS: HistoryItem[] = [
  {
    id: "an1_1793",
    title: "Why Senior Engineers Are Quitting Linux in 2026",
    score: 87,
    tier: "S",
    timestamp: Date.now() - 3600000
  },
  {
    id: "an2_2841",
    title: "I Tested Every Passive Income Method For 30 Days (Real Numbers)",
    score: 82,
    tier: "A",
    timestamp: Date.now() - 86400000
  }
]

export default function AnalysisHistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([])

  useEffect(() => {
    try {
      const recentKey = "preyt_recent_analyses"
      const rawSession = sessionStorage.getItem(recentKey)
      const rawLocal = localStorage.getItem(recentKey)
      const parsed = rawSession ? JSON.parse(rawSession) : (rawLocal ? JSON.parse(rawLocal) : [])
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        setHistory(parsed)
      } else {
        setHistory(SEED_HISTORY_ITEMS)
      }
    } catch {
      setHistory(SEED_HISTORY_ITEMS)
    }
  }, [])

  const clearHistory = () => {
    sessionStorage.removeItem("preyt_recent_analyses")
    localStorage.removeItem("preyt_recent_analyses")
    setHistory([])
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-6 rounded-2xl border border-neutral-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
              Packaging Audit Archive
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-100 text-neutral-700 border border-neutral-200">
              History
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Review past video packaging audits, predicted CTR scores, and mobile truncation evaluations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearHistory}
              className="text-xs text-neutral-500 hover:text-red-600 border-neutral-200"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Clear Archive
            </Button>
          )}

          <Link
            href="/dashboard/analyze"
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Audit New Video</span>
          </Link>
        </div>
      </div>

      {/* History List */}
      {history.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {history.map((item) => (
            <Card key={item.id} className="p-5 bg-white border-neutral-200 hover:border-neutral-300 transition-all shadow-2xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-neutral-900 font-mono">
                      {item.score}
                    </span>
                    <span className="text-xs font-bold text-neutral-500 font-mono uppercase">
                      / 100 · Tier {item.tier}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-neutral-400 font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-neutral-900 line-clamp-2 leading-snug">
                  {item.title || "Video Packaging Diagnostic Audit"}
                </h3>
              </div>

              <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                <span className="text-[11px] font-mono text-neutral-400">ID: {item.id}</span>
                <Link
                  href={`/dashboard/analyze?title=${encodeURIComponent(item.title || "")}`}
                  className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
                >
                  <span>Re-audit Package</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center space-y-4 bg-white border-neutral-200 shadow-2xs rounded-2xl">
          <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto text-neutral-500">
            <History className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-neutral-900">
              No Saved Analyses Found
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Run your first video packaging audit to benchmark title framing and thumbnail contrast.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/dashboard/analyze"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shadow-xs"
            >
              <span>Audit Video Packaging</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      )}
    </div>
  )
}
