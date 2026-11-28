"use client"

import React from "react"
import Link from "next/link"
import { CheckCircle2, ArrowRight, Sparkles, ShieldCheck, HelpCircle } from "lucide-react"

export function PricingSection() {
  return (
    <section className="py-20 md:py-28 bg-neutral-50/70 border-b border-neutral-200" id="pricing">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TRANSPARENT CREATOR PRICING</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-neutral-950 leading-[1.12]">
            One plan right now: <span className="text-red-600">100% Free.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 font-normal leading-relaxed">
            PreYT is completely free while the engine is in early access. No credit card required, no artificial seat limits, and zero hidden paywalls.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto">
          
          {/* Active Early Access Plan (7 cols) */}
          <div className="md:col-span-7 rounded-3xl bg-white border-2 border-red-600 shadow-xl p-8 sm:p-10 flex flex-col justify-between space-y-8 relative">
            <div className="absolute top-0 right-8 -translate-y-1/2 px-3.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-mono font-bold uppercase tracking-wider shadow-sm">
              CURRENT ACTIVE TIER
            </div>

            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider block">
                    PUBLIC ACCESS
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-neutral-950">
                    Early Access Plan
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-4xl font-black text-neutral-950 font-mono">$0</span>
                  <span className="text-xs text-neutral-500 font-mono block">forever during beta</span>
                </div>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed font-normal">
                Everything you need to audit, test, and improve YouTube titles and thumbnails before you publish:
              </p>

              <div className="space-y-3 pt-2">
                {[
                  "Full pre-upload packaging diagnostics (Title, Thumbnail & Synergy)",
                  "Mobile feed 54-char boundary & dark theme contrast checker",
                  "YouTube duration timestamp safe-zone obstruction check",
                  "Niche Outlier video radar and emerging content gap explorer",
                  "Idea Sandbox demand validation before filming",
                  "Zero YouTube OAuth required — 100% privacy-first"
                ].map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-neutral-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 space-y-3">
              <Link
                href="/signup?intent=pricing_free"
                className="w-full py-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-98 text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-600/20 cursor-pointer"
              >
                <span>Get Started Free — No Card Needed</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="flex items-center justify-center gap-2 text-[11px] font-mono text-neutral-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Instant access · No card required · Cancel anytime</span>
              </div>
            </div>
          </div>

          {/* Transparent Future Plans Hedge (5 cols) */}
          <div className="md:col-span-5 rounded-3xl bg-neutral-100/80 border border-neutral-200 p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-wider block">
                FUTURE TIERS (COMING LATER)
              </span>
              <h3 className="text-xl font-bold text-neutral-950">
                Creator Pro &amp; Studio
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                PreYT&apos;s terms of service describe future paid tiers so our business model is completely transparent in writing. No charges apply during early access.
              </p>

              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 space-y-1">
                  <h4 className="text-xs font-bold text-neutral-900">Creator Pro (Upcoming)</h4>
                  <p className="text-[11px] text-neutral-600 leading-relaxed">
                    For active weekly creators: persistent audit archives, channel packaging history, and multi-team editor seats.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-neutral-200/80 space-y-1">
                  <h4 className="text-xs font-bold text-neutral-900">Studio &amp; Agency (Upcoming)</h4>
                  <p className="text-[11px] text-neutral-600 leading-relaxed">
                    For media studios managing 5+ client channels: automated batch packaging scans and custom niche models.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-[11px] font-mono text-neutral-500 pt-2 border-t border-neutral-200">
              When paid plans launch, existing early-access users will receive generous advance notice.
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
