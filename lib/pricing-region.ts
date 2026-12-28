// lib/pricing-region.ts - USD-only global pricing configuration.

export type PricingRegion = "US"
export type PricingCurrency = "USD"

const STORAGE_KEY = "preyt_pricing_region"
const EVENT_NAME = "preyt_pricing_region_changed"

export function currencyForRegion(_region?: PricingRegion): PricingCurrency {
  return "USD"
}

export function detectPricingRegionFromCountry(_countryCode?: string | null): PricingRegion {
  return "US"
}

export function detectPricingRegionFromHeaders(_headers: Headers): PricingRegion {
  return "US"
}

export function getStoredPricingRegion(): PricingRegion | null {
  return "US"
}

export function setStoredPricingRegion(_region: PricingRegion): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, "US")
    document.cookie = `${STORAGE_KEY}=US; path=/; max-age=31536000; SameSite=Lax`
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: "US" }))
  } catch {}
}

export function guessInitialPricingRegion(): PricingRegion {
  return "US"
}

export const PRICING_REGION_EVENT = EVENT_NAME
