// lib/plans.ts - ONLY place plan facts live. Verified against lib/billing/razorpay-plans.ts.
import { TIER_ENTITLEMENTS } from "@/lib/credit-costs"
import type { PricingRegion } from "@/lib/pricing-region"

export const FREE = {
  noLoginChecks: 3, // anonymous title/thumbnail checks before signup
  accountCreditsPerMonth: TIER_ENTITLEMENTS.free.monthlyCredits, // 150 monthly credits with a free account
} as const

export const PLANS = [
  {
    id: "free",
    name: "Free",
    priceInr: 0,
    yearlyInr: 0,
    priceUsd: 0,
    yearlyUsd: 0,
    period: "forever",
    monthlyCredits: TIER_ENTITLEMENTS.free.monthlyCredits,
    maxChannels: TIER_ENTITLEMENTS.free.maxChannels,
    maxCompetitors: TIER_ENTITLEMENTS.free.maxCompetitors,
    historyDays: TIER_ENTITLEMENTS.free.historyDays,
    features: [
      `${FREE.noLoginChecks} checks without an account`,
      `${FREE.accountCreditsPerMonth} credits/month with a free account`,
      "1 connected channel · 2 competitors",
      "7-day audit history",
      "Title mobile cutoff & safe-zone checks",
    ],
    cta: "Check my title free",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    priceInr: 1299,
    yearlyInr: 12990,
    priceUsd: 29,
    yearlyUsd: 290,
    period: "month",
    monthlyCredits: TIER_ENTITLEMENTS.pro.monthlyCredits,
    maxChannels: TIER_ENTITLEMENTS.pro.maxChannels,
    maxCompetitors: TIER_ENTITLEMENTS.pro.maxCompetitors,
    historyDays: TIER_ENTITLEMENTS.pro.historyDays,
    features: [
      "2,000 credits/month",
      "3 channels",
      "10 competitors",
      "90-day history",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "pro_max",
    name: "Pro Max",
    priceInr: 2499,
    yearlyInr: 24990,
    priceUsd: 59,
    yearlyUsd: 590,
    period: "month",
    monthlyCredits: TIER_ENTITLEMENTS.pro_max.monthlyCredits,
    maxChannels: TIER_ENTITLEMENTS.pro_max.maxChannels,
    maxCompetitors: TIER_ENTITLEMENTS.pro_max.maxCompetitors,
    historyDays: TIER_ENTITLEMENTS.pro_max.historyDays,
    features: [
      "5,000 credits/month",
      "10 channels",
      "30 competitors",
      "Unlimited history",
    ],
    cta: "Upgrade to Pro Max",
    popular: false,
  },
] as const

export function formatPlanAmount(
  plan: (typeof PLANS)[number],
  interval: "month" | "year",
  region: PricingRegion
): string {
  if (region === "IN") {
    const val = interval === "year" ? plan.yearlyInr : plan.priceInr
    return `₹${val.toLocaleString("en-IN")}`
  }
  const val = interval === "year" ? plan.yearlyUsd : plan.priceUsd
  return `$${val.toLocaleString("en-US")}`
}
