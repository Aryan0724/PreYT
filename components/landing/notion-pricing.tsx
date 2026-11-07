"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Check, ArrowRight, Sparkles } from "lucide-react"

export function NotionPricing() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("yearly")

  const tiers = [
    {
      name: "Free Starter",
      price: "$0",
      period: "forever",
      description: "Everything you need to audit your packaging before you publish.",
      features: [
        "Interactive Title Character Diagnostic",
        "Mobile 54-Char Cutoff Marker",
        "YouTube Dark Mode Contrast Scorer",
        "Timestamp Margin Collision Check",
        "3 Comprehensive Audits / Day",
        "Community Roadmap Access"
      ],
      cta: "Try Instantly (No Login)",
      href: "/dashboard/analyze",
      popular: false
    },
    {
      name: "Creator Pro",
      price: billingPeriod === "yearly" ? "$12" : "$16",
      period: "/ month",
      billed: billingPeriod === "yearly" ? "Billed annually ($144/yr)" : "Billed monthly",
      description: "For serious creators who publish weekly and want maximum CTR.",
      features: [
        "Unlimited Packaging Audits",
        "Full iPhone & Desktop Feed Simulator",
        "Outlier Database (Full Niche Access)",
        "PreYT AI: 10 High-CTR Title Hooks per Audit",
        "Title vs Thumbnail Synergy Radar",
        "Historical Packaging Trend Tracking",
        "Priority Engine Processing"
      ],
      cta: "Start 7-Day Free Trial",
      href: "/signup?intent=pro_tier",
      popular: true
    },
    {
      name: "Studio & Agency",
      price: billingPeriod === "yearly" ? "$39" : "$49",
      period: "/ month",
      billed: billingPeriod === "yearly" ? "Billed annually ($468/yr)" : "Billed monthly",
      description: "For production teams, agency thumbnail designers, and multi-channel networks.",
      features: [
        "Everything in Creator Pro",
        "Up to 5 Team Members",
        "Multi-Channel Workspaces",
        "Exportable PDF Client Packaging Reports",
        "Channel DNA Packaging Presets",
        "Dedicated Packaging Specialist Support"
      ],
      cta: "Contact Studio Team",
      href: "/contact?intent=studio_inquiry",
      popular: false
    }
  ]

  return (
    <section id="pricing" className="py-20 bg-[#FAF9F6] border-t border-b border-[#E8E7E4] text-[#191919]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-3">
            <span>Simple Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            One winning title pays for a year of PreYT.
          </h2>
          <p className="mt-3 text-base text-[#5A5A5A] leading-relaxed">
            Start completely free. Upgrade when you want unlimited audits, niche outlier trends, and AI title generations.
          </p>

          {/* Billing Switcher (Notion Style) */}
          <div className="mt-6 inline-flex items-center gap-2 p-1 bg-[#F1F1EF] rounded-xl border border-[#E8E7E4]">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                billingPeriod === "monthly"
                  ? "bg-white text-[#191919] shadow-xs font-semibold"
                  : "text-[#787774] hover:text-[#191919]"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                billingPeriod === "yearly"
                  ? "bg-white text-[#191919] shadow-xs font-semibold"
                  : "text-[#787774] hover:text-[#191919]"
              }`}
            >
              <span>Yearly</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#DEF7EC] text-[#03543F] font-bold">
                Save 25%
              </span>
            </button>
          </div>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {tiers.map((t, idx) => (
            <div
              key={idx}
              className={`p-6 sm:p-7 rounded-2xl bg-white border transition-all flex flex-col justify-between ${
                t.popular
                  ? "border-[#191919] shadow-[0_4px_20px_rgba(0,0,0,0.08)] relative"
                  : "border-[#E5E5E0] shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              }`}
            >
              <div>
                {t.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#191919] text-white text-[10px] font-semibold tracking-wider uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Most Popular</span>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-base font-bold text-[#111111]">{t.name}</h3>
                  <p className="text-xs text-[#787774] mt-1 min-h-[32px]">{t.description}</p>
                </div>

                <div className="mb-6 pb-6 border-b border-[#EFEFEF]">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#111111] font-mono">{t.price}</span>
                    <span className="text-xs text-[#787774]">{t.period}</span>
                  </div>
                  {t.billed && (
                    <div className="text-[11px] text-[#787774] mt-1">{t.billed}</div>
                  )}
                </div>

                {/* Features List */}
                <div className="space-y-2.5 mb-8">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#787774] block">
                    Included:
                  </span>
                  {t.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#37352F]">
                      <Check className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card CTA */}
              <Link
                href={t.href}
                className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  t.popular
                    ? "bg-[#050505] hover:bg-[#262626] text-white shadow-xs"
                    : "bg-[#F1F1EF] hover:bg-[#E8E7E4] text-[#191919]"
                }`}
              >
                <span>{t.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
