"use client"

import React from "react"
import Link from "next/link"
import { CheckCircle2, ArrowRight, Sparkles, ShieldCheck } from "lucide-react"
import { FREE, PLANS, formatPlanAmount } from "@/lib/plans"
import { PricingRegionToggle, usePricingRegion } from "@/components/pricing/region-toggle"

export function PricingSection() {
  const [region, setRegion] = usePricingRegion()

  return (
    <section className="py-20 md:py-28 bg-neutral-50/70 border-b border-neutral-200" id="pricing">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PRICING</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-neutral-950 leading-[1.12]">
            Start with {FREE.noLoginChecks} checks without an account.
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 font-normal leading-relaxed">
            Free account includes {FREE.accountCreditsPerMonth} credits/month. Upgrade to Pro or Pro Max when you need more volume.
          </p>

          <div className="pt-2 flex flex-col items-center gap-2">
            <PricingRegionToggle region={region} onChange={setRegion} />
            <span className="text-xs font-mono text-neutral-500">
              {region === "IN"
                ? "India pricing (INR ₹)"
                : "US & International pricing (USD $)"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch max-w-5xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl bg-white p-8 flex flex-col justify-between space-y-6 ${
                plan.popular ? "border-2 border-red-600 shadow-xl" : "border border-neutral-200 shadow-xs"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-2xl font-black text-neutral-950">{plan.name}</h3>
                  <div className="text-right">
                    <span className="text-3xl font-black text-neutral-950 font-mono">
                      {formatPlanAmount(plan, "month", region)}
                    </span>
                    <span className="text-xs text-neutral-500 font-mono block">
                      {plan.priceInr === 0 ? plan.period : `/ ${plan.period}`}
                    </span>
                  </div>
                </div>
                <div className="space-y-2.5 pt-2">
                  {plan.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2.5 text-sm text-neutral-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 space-y-2">
                <Link
                  href={plan.id === "free" ? "/tools/packaging-audit" : "/pricing"}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                >
                  <span>{plan.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {plan.id === "free" && (
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-neutral-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{FREE.accountCreditsPerMonth} credits/month with a free account</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
