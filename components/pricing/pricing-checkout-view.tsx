"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, ArrowRight, Sparkles, ShieldCheck, Zap, Coins } from "lucide-react"
import { getStoredSession } from "@/lib/api/auth"
import { FREE } from "@/lib/plans"
import {
  RAZORPAY_CATALOG,
  RazorpayPlanItemId,
  getRegionalCatalogPricing,
} from "@/lib/billing/razorpay-plans"
import {
  RazorpayCheckoutButton,
  VerifiedPaymentResult,
} from "@/components/billing/razorpay-checkout-button"
import {
  CreditCostSchedule,
  PricingRegionToggle,
  usePricingRegion,
} from "@/components/pricing/region-toggle"

const TOPUP_IDS: RazorpayPlanItemId[] = [
  "topup_starter",
  "topup_growth",
  "topup_power",
  "topup_ultimate",
]

export function PricingCheckoutView() {
  const [interval, setInterval] = useState<"month" | "year">("month")
  const [region, setRegion] = usePricingRegion()
  const [userEmail, setUserEmail] = useState<string>("")
  const [userName, setUserName] = useState<string>("")
  const [lastReceipt, setLastReceipt] = useState<VerifiedPaymentResult | null>(null)

  useEffect(() => {
    const session = getStoredSession()
    if (session?.user) {
      setUserEmail(session.user.email || "")
      setUserName(session.user.full_name || "")
    }
  }, [])

  const proItem = interval === "month" ? RAZORPAY_CATALOG.pro_monthly : RAZORPAY_CATALOG.pro_annual
  const proMaxItem =
    interval === "month" ? RAZORPAY_CATALOG.pro_max_monthly : RAZORPAY_CATALOG.pro_max_annual
  const proPrice = getRegionalCatalogPricing(proItem, region)
  const proMaxPrice = getRegionalCatalogPricing(proMaxItem, region)

  return (
    <div className="space-y-14">
      {lastReceipt && (
        <div className="max-w-3xl mx-auto rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold">
                Payment Verified — {lastReceipt.item?.name || "PreYT Plan"}
              </p>
              <p className="text-xs text-emerald-800 font-mono mt-0.5">
                Order: {lastReceipt.order_id} · Payment: {lastReceipt.payment_id}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0"
          >
            Open Dashboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Billing Interval + Regional Currency Switch */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center p-1 rounded-full bg-white border border-neutral-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setInterval("month")}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                interval === "month"
                  ? "bg-neutral-950 text-white shadow-xs"
                  : "text-neutral-600 hover:text-neutral-950"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval("year")}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                interval === "year"
                  ? "bg-neutral-950 text-white shadow-xs"
                  : "text-neutral-600 hover:text-neutral-950"
              }`}
            >
              <span>Annual</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 text-[10px] font-mono">
                2 Months Free
              </span>
            </button>
          </div>
          <PricingRegionToggle region={region} onChange={setRegion} />
        </div>
        <p className="text-xs text-neutral-500 font-mono">
          {region === "IN"
            ? "India PPP pricing (INR ₹) with instant UPI, Cards & Netbanking via Razorpay"
            : "US & International pricing (USD $) with global card checkout via Razorpay"}
        </p>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* FREE */}
        <article className="rounded-3xl border border-neutral-200 bg-white shadow-xs p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-bold">
                Starter
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 text-[11px] font-semibold">
                {FREE.accountCreditsPerMonth} PC / month
              </span>
            </div>
            <h2 className="text-2xl font-black text-neutral-950">Free</h2>
            <p className="text-sm text-neutral-600 mt-1">
              {FREE.noLoginChecks} checks without an account, then {FREE.accountCreditsPerMonth} credits/month with a free account.
            </p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-4xl font-black text-neutral-950">{region === "IN" ? "₹0" : "$0"}</span>
              <span className="text-xs text-neutral-500 font-mono">forever</span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">Free account</p>

            <ul className="mt-6 space-y-2.5 text-sm text-neutral-700">
              {[
                `${FREE.noLoginChecks} checks without an account`,
                `${FREE.accountCreditsPerMonth} credits/month with a free account`,
                "1 connected channel · 2 competitors",
                "7-day analysis history",
                "Title mobile cutoff & thumbnail checks",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Link
              href="/signup"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-neutral-300 hover:border-neutral-950 text-neutral-950 font-bold text-sm transition-colors"
            >
              Start Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </article>

        {/* PRO */}
        <article className="rounded-3xl border-2 border-red-600 bg-white shadow-md p-7 flex flex-col justify-between relative">
          <span className="absolute -top-3 left-6 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider">
            Most Popular
          </span>

          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-red-600 font-bold">
                Individual Creators
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-[11px] font-semibold">
                2,000 PC / month
              </span>
            </div>
            <h2 className="text-2xl font-black text-neutral-950">Pro</h2>
            <p className="text-sm text-neutral-600 mt-1">
              Everything you need to make smarter YouTube publishing decisions regularly.
            </p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-4xl font-black text-neutral-950">{proPrice.display}</span>
              <span className="text-xs text-neutral-500 font-mono">
                / {interval === "month" ? "mo" : "yr"} ({proPrice.currency})
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              {interval === "month"
                ? "Billed monthly · Cancel anytime"
                : region === "IN"
                ? "Billed annually · Save ₹2,598/yr"
                : "Billed annually · Save $58/yr"}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-neutral-700">
              {[
                "2,000 PreYT Credits every month",
                "3 connected channels · 10 competitors",
                "90-day analysis history & comparisons",
                "Full script & 30s hook intelligence",
                "Advanced Channel DNA & Niche reports",
                "Exportable CSV / PDF reports",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <RazorpayCheckoutButton
              itemId={proItem.id}
              amountPaise={proPrice.amountMinor}
              currency={proPrice.currency}
              region={region}
              title={proItem.name}
              description={proItem.description}
              buttonLabel={`Pay ${proPrice.display} · Upgrade to Pro`}
              userEmail={userEmail}
              userName={userName}
              onSuccess={(res) => setLastReceipt(res)}
              className="w-full px-5 py-3 bg-red-600 hover:bg-red-700 text-white shadow-xs"
            />
          </div>
        </article>

        {/* PRO MAX */}
        <article className="rounded-3xl border border-neutral-900 bg-neutral-950 text-white shadow-md p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Power Operators
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[11px] font-semibold">
                5,000 PC / month
              </span>
            </div>
            <h2 className="text-2xl font-black text-white">Pro Max</h2>
            <p className="text-sm text-neutral-300 mt-1">
              Advanced YouTube intelligence for full-time creators and multi-channel operators.
            </p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">{proMaxPrice.display}</span>
              <span className="text-xs text-neutral-400 font-mono">
                / {interval === "month" ? "mo" : "yr"} ({proMaxPrice.currency})
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              {interval === "month"
                ? "Billed monthly · Cancel anytime"
                : region === "IN"
                ? "Billed annually · Save ₹4,998/yr"
                : "Billed annually · Save $118/yr"}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-neutral-200">
              {[
                "5,000 PreYT Credits every month",
                "10 connected channels · 30 competitors",
                "Unlimited analysis history",
                "Deep competitor comparisons & niche radar",
                "Priority processing lane & priority support",
                "Early access to experimental diagnostics",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <RazorpayCheckoutButton
              itemId={proMaxItem.id}
              amountPaise={proMaxPrice.amountMinor}
              currency={proMaxPrice.currency}
              region={region}
              title={proMaxItem.name}
              description={proMaxItem.description}
              buttonLabel={`Pay ${proMaxPrice.display} · Upgrade to Pro Max`}
              userEmail={userEmail}
              userName={userName}
              onSuccess={(res) => setLastReceipt(res)}
              className="w-full px-5 py-3 bg-white hover:bg-neutral-100 text-neutral-950"
            />
          </div>
        </article>
      </div>

      {/* Credit Top-up Packages */}
      <section className="rounded-3xl border border-neutral-200 bg-white shadow-xs p-7 sm:p-9 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-red-600 font-bold mb-1">
              <Coins className="w-3.5 h-3.5" />
              Credit Top-Ups · Valid 12 Months
            </div>
            <h2 className="text-2xl font-black text-neutral-950 tracking-tight">
              Need extra PreYT Credits without changing plans?
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              Monthly subscription credits are always used first. Purchased top-up credits remain valid for 12 months.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOPUP_IDS.map((id) => {
            const pack = RAZORPAY_CATALOG[id]
            const packPrice = getRegionalCatalogPricing(pack, region)
            return (
              <div
                key={pack.id}
                className="rounded-2xl border border-neutral-200 bg-[#FAF9F6] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-bold">
                    {pack.name.split(" ")[0]}
                  </div>
                  <div className="text-2xl font-black text-neutral-950 mt-1">
                    {pack.credits.toLocaleString()} PC
                  </div>
                  <div className="text-sm font-bold text-red-600 mt-0.5">
                    {packPrice.display}{" "}
                    <span className="text-xs font-mono text-neutral-500">({packPrice.currency})</span>
                  </div>
                </div>

                <RazorpayCheckoutButton
                  itemId={pack.id}
                  amountPaise={packPrice.amountMinor}
                  currency={packPrice.currency}
                  region={region}
                  title={pack.name}
                  description={pack.description}
                  buttonLabel={`Buy ${packPrice.display}`}
                  userEmail={userEmail}
                  userName={userName}
                  onSuccess={(res) => setLastReceipt(res)}
                  className="w-full px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs"
                />
              </div>
            )
          })}
        </div>

        <div className="pt-2 border-t border-neutral-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Secured by Razorpay · UPI, Cards &amp; Netbanking supported · Applicable taxes shown at checkout
          </span>
          <Link href="/legal/refund" className="text-red-600 font-semibold underline underline-offset-2">
            Cancellation &amp; Refund Policy
          </Link>
        </div>
      </section>

      <CreditCostSchedule />
    </div>
  )
}
