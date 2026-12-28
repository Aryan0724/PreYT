"use client"

import React, { useEffect, useState } from "react"
import { Globe, Coins } from "lucide-react"
import { CREDIT_COST_ITEMS } from "@/lib/credit-costs"
import {
  PRICING_REGION_EVENT,
  PricingRegion,
  getStoredPricingRegion,
  guessInitialPricingRegion,
  setStoredPricingRegion,
} from "@/lib/pricing-region"

export function usePricingRegion(): [PricingRegion, (next: PricingRegion) => void] {
  const [region] = useState<PricingRegion>("US")
  const updateRegion = (_next: PricingRegion) => {
    setStoredPricingRegion("US")
  }
  return [region, updateRegion]
}

export function PricingRegionToggle(_props: {
  region: PricingRegion
  onChange: (next: PricingRegion) => void
}) {
  return null
}

export function CreditCostSchedule({ compact = false }: { compact?: boolean }) {
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white shadow-xs p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-blue-600 font-bold mb-1">
            <Coins className="w-3.5 h-3.5" />
            Credit Cost Per Action
          </div>
          <h3 className="text-xl font-black text-neutral-950 tracking-tight">
            What every feature costs in PreYT Credits (PC)
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Every tier draws from the same transparent cost schedule — monthly plan credits are used first, then top-ups.
          </p>
        </div>
      </div>

      <div className={`grid gap-3 ${compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {CREDIT_COST_ITEMS.map((item) => (
          <div
            key={item.action}
            className="rounded-2xl border border-neutral-200/80 bg-[#FAF9F6] px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-neutral-900">{item.label}</p>
              <p className="text-[11px] text-neutral-500 mt-0.5 leading-snug">{item.description}</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-xs font-black font-mono text-red-600 shrink-0 tabular-nums">
              {item.cost} PC
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
