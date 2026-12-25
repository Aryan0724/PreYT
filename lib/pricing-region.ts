// lib/pricing-region.ts - Geo detection & client region persistence for India (INR) vs US/International (USD).

export type PricingRegion = "IN" | "US"
export type PricingCurrency = "INR" | "USD"

const STORAGE_KEY = "preyt_pricing_region"
const EVENT_NAME = "preyt_pricing_region_changed"

export function currencyForRegion(region: PricingRegion): PricingCurrency {
  return region === "IN" ? "INR" : "USD"
}

export function detectPricingRegionFromCountry(countryCode?: string | null): PricingRegion {
  const code = (countryCode || "").trim().toUpperCase()
  if (code === "IN") return "IN"
  if (code && /^[A-Z]{2}$/.test(code)) return "US"
  return "IN"
}

export function detectPricingRegionFromHeaders(headers: Headers): PricingRegion {
  const country =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    ""
  return detectPricingRegionFromCountry(country)
}

export function getStoredPricingRegion(): PricingRegion | null {
  if (typeof window === "undefined") return null
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    if (val === "IN" || val === "US") return val
  } catch {}
  return null
}

export function setStoredPricingRegion(region: PricingRegion): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, region)
    document.cookie = `${STORAGE_KEY}=${region}; path=/; max-age=31536000; SameSite=Lax`
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: region }))
  } catch {}
}

export function guessInitialPricingRegion(): PricingRegion {
  const stored = getStoredPricingRegion()
  if (stored) return stored
  if (typeof Intl !== "undefined") {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""
      if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") {
        return "IN"
      }
      if (tz) {
        return "US"
      }
    } catch {}
  }
  return "IN"
}

export const PRICING_REGION_EVENT = EVENT_NAME
