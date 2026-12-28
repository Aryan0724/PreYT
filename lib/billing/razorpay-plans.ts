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
  amountCentsUsd: number
  displayUsd: string
  currency: "USD"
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
    amountCentsUsd: 2900,
    displayUsd: "$29",
    currency: "USD",
    credits: 2000,
    billingInterval: "month",
    planTier: "pro",
  },
  pro_annual: {
    id: "pro_annual",
    kind: "subscription",
    name: "PreYT Pro (Annual)",
    description: "2,000 PreYT Credits/month billed annually (2 months free)",
    amountCentsUsd: 29000,
    displayUsd: "$290",
    currency: "USD",
    credits: 2000,
    billingInterval: "year",
    planTier: "pro",
  },
  pro_max_monthly: {
    id: "pro_max_monthly",
    kind: "subscription",
    name: "PreYT Pro Max (Monthly)",
    description: "5,000 PreYT Credits/month · 10 channels · 30 competitors · Unlimited history",
    amountCentsUsd: 5900,
    displayUsd: "$59",
    currency: "USD",
    credits: 5000,
    billingInterval: "month",
    planTier: "agency",
  },
  pro_max_annual: {
    id: "pro_max_annual",
    kind: "subscription",
    name: "PreYT Pro Max (Annual)",
    description: "5,000 PreYT Credits/month billed annually (2 months free)",
    amountCentsUsd: 59000,
    displayUsd: "$590",
    currency: "USD",
    credits: 5000,
    billingInterval: "year",
    planTier: "agency",
  },
  topup_starter: {
    id: "topup_starter",
    kind: "topup",
    name: "Starter Top-Up (500 PC)",
    description: "500 PreYT Credits · Valid for 12 months",
    amountCentsUsd: 900,
    displayUsd: "$9",
    currency: "USD",
    credits: 500,
  },
  topup_growth: {
    id: "topup_growth",
    kind: "topup",
    name: "Growth Top-Up (1,200 PC)",
    description: "1,200 PreYT Credits · Valid for 12 months",
    amountCentsUsd: 1900,
    displayUsd: "$19",
    currency: "USD",
    credits: 1200,
  },
  topup_power: {
    id: "topup_power",
    kind: "topup",
    name: "Power Top-Up (2,700 PC)",
    description: "2,700 PreYT Credits · Valid for 12 months",
    amountCentsUsd: 3900,
    displayUsd: "$39",
    currency: "USD",
    credits: 2700,
  },
  topup_ultimate: {
    id: "topup_ultimate",
    kind: "topup",
    name: "Ultimate Top-Up (6,000 PC)",
    description: "6,000 PreYT Credits · Valid for 12 months",
    amountCentsUsd: 7900,
    displayUsd: "$79",
    currency: "USD",
    credits: 6000,
  },
}

export function getCatalogItem(itemId?: string | null): RazorpayCatalogItem | null {
  if (!itemId) return null
  return RAZORPAY_CATALOG[itemId as RazorpayPlanItemId] || null
}

export function getRegionalCatalogPricing(
  item: RazorpayCatalogItem,
  _region?: PricingRegion
): {
  region: PricingRegion
  currency: PricingCurrency
  amountMinor: number
  display: string
} {
  return {
    region: "US",
    currency: "USD",
    amountMinor: item.amountCentsUsd,
    display: item.displayUsd,
  }
}
