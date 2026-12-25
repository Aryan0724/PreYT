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
  const [region, setRegionState] = useState<PricingRegion>("IN")

  useEffect(() => {
    const stored = getStoredPricingRegion()
    if (stored) {
      setRegionState(stored)
    } else {
      setRegionState(guessInitialPricingRegion())
      fetch("/api/pricing/region", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!getStoredPricingRegion() && (data?.region === "IN" || data?.region === "US")) {
            setRegionState(data.region)
          }
        })
        .catch(() => {})
    }

    const onChange = (e: Event) => {
      const next = (e as CustomEvent<PricingRegion>).detail
      if (next === "IN" || next === "US") {
        setRegionState(next)
      }
    }
    window.addEventListener(PRICING_REGION_EVENT, onChange)
    return () => window.removeEventListener(PRICING_REGION_EVENT, onChange)
  }, [])

  const updateRegion = (next: PricingRegion) => {
    setRegionState(next)
    setStoredPricingRegion(next)
  }

  return [region, updateRegion]
}

export function PricingRegionToggle({
  region,
  onChange,
}: {
  region: PricingRegion
  onChange: (next: PricingRegion) => void
}) {
  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
      <span className="pl-2.5 pr-1 text-neutral-400 hidden sm:inline-flex items-center">
        <Globe className="w-3.5 h-3.5" />
      </span>
      <button
        type="button"
        onClick={() => onChange("IN")}
        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
          region === "IN"
            ? "bg-neutral-950 text-white shadow-xs"
            : "text-neutral-600 hover:text-neutral-950"
        }`}
      >
        India (INR ₹)
      </button>
      <button
        type="button"
        onClick={() => onChange("US")}
        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
          region === "US"
            ? "bg-neutral-950 text-white shadow-xs"
            : "text-neutral-600 hover:text-neutral-950"
        }`}
      >
        US / Global (USD $)
      </button>
    </div>
  )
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
