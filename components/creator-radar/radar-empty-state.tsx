"use client"

import { Sparkles, RefreshCw, Compass } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function RadarEmptyState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="py-16 text-center border border-neutral-200 bg-white rounded-2xl max-w-2xl mx-auto p-8 space-y-4 shadow-2xs">
      <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
        <Compass className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-neutral-900">
          Syncing Creator Radar Topics
        </h3>
        <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto">
          We are analyzing global YouTube search momentum and creator demand.
        </p>
      </div>

      <div className="pt-2 flex items-center justify-center gap-3">
        <Button
          onClick={() => {
            if (onRetry) onRetry()
            else window.location.reload()
          }}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Radar Feed</span>
        </Button>

        <Link
          href="/dashboard/niche"
          className="text-xs font-semibold px-4 py-2 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          Explore Niche Outliers
        </Link>
      </div>
    </div>
  )
}
