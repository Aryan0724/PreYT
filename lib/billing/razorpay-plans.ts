import type { PricingCurrency, PricingRegion } from "@/lib/pricing-region"

export type RazorpayPlanItemId =
  | "pro_monthly"
  | "pro_annual"
  | "pro_max_monthly"
  | "pro_max_annual"
  | "topup_starter"
  | "topup_growth"
  | "topup_power"
  | "topup_ultimate"

export interface RazorpayCatalogItem {
  id: RazorpayPlanItemId
  kind: "subscription" | "topup"
  name: string
  description: string
  amountPaise: number
  amountCentsUsd: number
  displayInr: string
  displayUsd: string
  currency: "INR"
  credits: number
  billingInterval?: "month" | "year"
  planTier?: "pro" | "agency"
}

export const RAZORPAY_CATALOG: Record<RazorpayPlanItemId, RazorpayCatalogItem> = {
  pro_monthly: {
    id: "pro_monthly",
    kind: "subscription",
    name: "PreYT Pro (Monthly)",
    description: "2,000 PreYT Credits/month · 3 channels · 10 competitors · 90-day history",
    amountPaise: 129900,
    amountCentsUsd: 2900,
    displayInr: "₹1,299",
    displayUsd: "$29",
    currency: "INR",
    credits: 2000,
    billingInterval: "month",
    planTier: "pro",
  },
  pro_annual: {
    id: "pro_annual",
    kind: "subscription",
    name: "PreYT Pro (Annual)",
    description: "2,000 PreYT Credits/month billed annually (2 months free)",
    amountPaise: 1299000,
    amountCentsUsd: 29000,
    displayInr: "₹12,990",
    displayUsd: "$290",
    currency: "INR",
    credits: 2000,
    billingInterval: "year",
    planTier: "pro",
  },
  pro_max_monthly: {
    id: "pro_max_monthly",
    kind: "subscription",
    name: "PreYT Pro Max (Monthly)",
    description: "5,000 PreYT Credits/month · 10 channels · 30 competitors · Unlimited history",
    amountPaise: 249900,
    amountCentsUsd: 5900,
    displayInr: "₹2,499",
    displayUsd: "$59",
    currency: "INR",
    credits: 5000,
    billingInterval: "month",
    planTier: "agency",
  },
  pro_max_annual: {
    id: "pro_max_annual",
    kind: "subscription",
    name: "PreYT Pro Max (Annual)",
    description: "5,000 PreYT Credits/month billed annually (2 months free)",
    amountPaise: 2499000,
    amountCentsUsd: 59000,
    displayInr: "₹24,990",
    displayUsd: "$590",
    currency: "INR",
    credits: 5000,
    billingInterval: "year",
    planTier: "agency",
  },
  topup_starter: {
    id: "topup_starter",
    kind: "topup",
    name: "Starter Top-Up (500 PC)",
    description: "500 PreYT Credits · Valid for 12 months",
    amountPaise: 44900,
    amountCentsUsd: 900,
    displayInr: "₹449",
    displayUsd: "$9",
    currency: "INR",
    credits: 500,
  },
  topup_growth: {
    id: "topup_growth",
    kind: "topup",
    name: "Growth Top-Up (1,200 PC)",
    description: "1,200 PreYT Credits · Valid for 12 months",
    amountPaise: 89900,
    amountCentsUsd: 1900,
    displayInr: "₹899",
    displayUsd: "$19",
    currency: "INR",
    credits: 1200,
  },
  topup_power: {
    id: "topup_power",
    kind: "topup",
    name: "Power Top-Up (2,700 PC)",
    description: "2,700 PreYT Credits · Valid for 12 months",
    amountPaise: 179900,
    amountCentsUsd: 3900,
    displayInr: "₹1,799",
    displayUsd: "$39",
    currency: "INR",
    credits: 2700,
  },
  topup_ultimate: {
    id: "topup_ultimate",
    kind: "topup",
    name: "Ultimate Top-Up (6,000 PC)",
    description: "6,000 PreYT Credits · Valid for 12 months",
    amountPaise: 349900,
    amountCentsUsd: 7900,
    displayInr: "₹3,499",
    displayUsd: "$79",
    currency: "INR",
    credits: 6000,
  },
}

export function getCatalogItem(itemId?: string | null): RazorpayCatalogItem | null {
  if (!itemId) return null
  return RAZORPAY_CATALOG[itemId as RazorpayPlanItemId] || null
}

export function getRegionalCatalogPricing(
  item: RazorpayCatalogItem,
  region: PricingRegion
): {
  region: PricingRegion
  currency: PricingCurrency
  amountMinor: number
  display: string
} {
  if (region === "IN") {
    return {
      region: "IN",
      currency: "INR",
      amountMinor: item.amountPaise,
      display: item.displayInr,
    }
  }
  return {
    region: "US",
    currency: "USD",
    amountMinor: item.amountCentsUsd,
    display: item.displayUsd,
  }
}
