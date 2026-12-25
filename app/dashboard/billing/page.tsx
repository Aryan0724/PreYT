"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Coins, CreditCard, ShieldCheck, Sparkles, Zap } from "lucide-react"
import { getAuthHeaders, getStoredSession, storeSession } from "@/lib/api/auth"
import { notifyCreditsUpdated } from "@/lib/api/credits-client"
import { FREE } from "@/lib/plans"
import { RAZORPAY_CATALOG, RazorpayPlanItemId, getRegionalCatalogPricing } from "@/lib/billing/razorpay-plans"
import {
  RazorpayCheckoutButton,
  VerifiedPaymentResult,
} from "@/components/billing/razorpay-checkout-button"
import {
  CreditCostSchedule,
  PricingRegionToggle,
  usePricingRegion,
} from "@/components/pricing/region-toggle"

const SUB_PLANS: RazorpayPlanItemId[] = [
  "pro_monthly",
  "pro_annual",
  "pro_max_monthly",
  "pro_max_annual",
]

const TOPUPS: RazorpayPlanItemId[] = [
  "topup_starter",
  "topup_growth",
  "topup_power",
  "topup_ultimate",
]

export default function DashboardBillingPage() {
  const [region, setRegion] = usePricingRegion()
  const [userEmail, setUserEmail] = useState("")
  const [userName, setUserName] = useState("")
  const [currentTier, setCurrentTier] = useState("free")
  const [subCredits, setSubCredits] = useState<number>(FREE.accountCreditsPerMonth)
  const [purchasedCredits, setPurchasedCredits] = useState(0)
  const [verifiedPayments, setVerifiedPayments] = useState<VerifiedPaymentResult[]>([])

  useEffect(() => {
    const session = getStoredSession()
    if (session?.user) {
      setUserEmail(session.user.email || "")
      setUserName(session.user.full_name || "")
    }
    if (session?.workspace?.plan_tier) {
      setCurrentTier(session.workspace.plan_tier)
      if (session.workspace.plan_tier === "pro") setSubCredits(2000)
      if (session.workspace.plan_tier === "agency" || session.workspace.plan_tier === "pro_max") {
        setSubCredits(5000)
      }
    }

    fetch("/api/creator/credits", { cache: "no-store", credentials: "include", headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const b = data?.credits
        if (!b) return
        setCurrentTier(b.plan_tier || "free")
        setSubCredits(typeof b.sub_credits === "number" ? b.sub_credits : FREE.accountCreditsPerMonth)
        setPurchasedCredits(typeof b.purchased_credits === "number" ? b.purchased_credits : 0)
        notifyCreditsUpdated(b)
      })
      .catch(() => {})
  }, [])

  const handlePaymentSuccess = (result: VerifiedPaymentResult) => {
    setVerifiedPayments((prev) => [result, ...prev])
    const session = getStoredSession()
    if (result.item?.id?.startsWith("topup_")) {
      const nextPurchased = purchasedCredits + (result.item?.credits || 0)
      setPurchasedCredits(nextPurchased)
      notifyCreditsUpdated({
        plan_tier: currentTier,
        sub_credits: subCredits,
        purchased_credits: nextPurchased,
        total_credits: subCredits + nextPurchased,
      })
    } else if (result.item?.planTier) {
      const nextSub = result.item.credits || 2000
      setCurrentTier(result.item.planTier)
      setSubCredits(nextSub)
      if (session) {
        storeSession({
          ...session,
          workspace: {
            ...session.workspace,
            plan_tier: result.item.planTier,
          },
        })
      }
      notifyCreditsUpdated({
        plan_tier: result.item.planTier,
        plan_name: result.item.planTier === "agency" ? "Pro Max" : "Pro",
        sub_credits: nextSub,
        purchased_credits: purchasedCredits,
        total_credits: nextSub + purchasedCredits,
        monthly_allowance: nextSub,
      })
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 lg:p-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight">
            Billing &amp; PreYT Credits
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your subscription tier, PreYT Credit balance, and top-up packs via Razorpay.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PricingRegionToggle region={region} onChange={setRegion} />
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700">
            <CreditCard className="w-3.5 h-3.5 text-red-600" />
            <span>Active Plan:</span>
            <span className="uppercase font-mono text-red-600">
              {currentTier === "agency" ? "Pro Max" : currentTier}
            </span>
          </div>
        </div>
      </div>

      {/* Credit Balance Summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#EAEFF4] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Subscription Credits
          </p>
          <p className="text-3xl font-black text-slate-950 mt-2 tabular-nums">
            {subCredits.toLocaleString()} <span className="text-sm font-semibold text-slate-400">PC</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Used first each cycle · Resets monthly</p>
        </div>

        <div className="rounded-2xl border border-[#EAEFF4] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Purchased Credits
          </p>
          <p className="text-3xl font-black text-slate-950 mt-2 tabular-nums">
            {purchasedCredits.toLocaleString()}{" "}
            <span className="text-sm font-semibold text-slate-400">PC</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Top-up credits · Valid for 12 months</p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-[#EFF4FF] p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2557E5]">
            Total Available
          </p>
          <p className="text-3xl font-black text-slate-950 mt-2 tabular-nums">
            {(subCredits + purchasedCredits).toLocaleString()}{" "}
            <span className="text-sm font-semibold text-[#2557E5]">PC</span>
          </p>
          <p className="text-xs text-slate-600 mt-1">Ready for audits, hooks &amp; radar</p>
        </div>
      </div>

      {/* Verified Receipts */}
      {verifiedPayments.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Verified Razorpay Payments (This Session)</span>
          </div>
          {verifiedPayments.map((p) => (
            <div
              key={p.payment_id}
              className="text-xs text-emerald-800 font-mono flex flex-wrap gap-3"
            >
              <span>{p.item?.name || "PreYT Order"}</span>
              <span>Order: {p.order_id}</span>
              <span>Payment: {p.payment_id}</span>
            </div>
          ))}
        </div>
      )}

      {/* Upgrade Plans */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-red-600" />
          <h2 className="text-lg font-extrabold text-slate-950">Upgrade Subscription Plan</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {SUB_PLANS.map((id) => {
            const plan = RAZORPAY_CATALOG[id]
            const price = getRegionalCatalogPricing(plan, region)
            return (
              <div
                key={plan.id}
                className="rounded-2xl border border-[#EAEFF4] bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-950">{plan.name}</h3>
                    <span className="text-lg font-black text-red-600">{price.display}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{plan.description}</p>
                </div>

                <RazorpayCheckoutButton
                  itemId={plan.id}
                  amountPaise={price.amountMinor}
                  currency={price.currency}
                  region={region}
                  title={plan.name}
                  description={plan.description}
                  buttonLabel={`Pay ${price.display} (${price.currency})`}
                  userEmail={userEmail}
                  userName={userName}
                  onSuccess={handlePaymentSuccess}
                  className="w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs"
                />
              </div>
            )
          })}
        </div>
      </section>

      {/* Top-up Packages */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-600" />
          <h2 className="text-lg font-extrabold text-slate-950">Buy More Credits (Top-Up)</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOPUPS.map((id) => {
            const pack = RAZORPAY_CATALOG[id]
            const price = getRegionalCatalogPricing(pack, region)
            return (
              <div
                key={pack.id}
                className="rounded-2xl border border-[#EAEFF4] bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                    {pack.name.split(" ")[0]}
                  </span>
                  <div className="text-xl font-black text-slate-950 mt-1">
                    {pack.credits.toLocaleString()} PC
                  </div>
                  <div className="text-sm font-bold text-slate-700 mt-0.5">
                    {price.display}{" "}
                    <span className="text-[11px] font-mono text-slate-400">({price.currency})</span>
                  </div>
                </div>

                <RazorpayCheckoutButton
                  itemId={pack.id}
                  amountPaise={price.amountMinor}
                  currency={price.currency}
                  region={region}
                  title={pack.name}
                  description={pack.description}
                  buttonLabel={`Buy ${price.display}`}
                  userEmail={userEmail}
                  userName={userName}
                  onSuccess={handlePaymentSuccess}
                  className="w-full px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-xs"
                />
              </div>
            )
          })}
        </div>
      </section>

      <CreditCostSchedule compact />

      <div className="rounded-2xl border border-[#EAEFF4] bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Payments verified server-side with HMAC-SHA256 signature validation.
        </span>
        <Link href="/legal/refund" className="text-red-600 font-semibold underline">
          Cancellation &amp; Refund Policy
        </Link>
      </div>
    </div>
  )
}
