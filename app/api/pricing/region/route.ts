import { NextResponse } from "next/server"
import { currencyForRegion, detectPricingRegionFromHeaders } from "@/lib/pricing-region"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const country =
    (
      req.headers.get("x-vercel-ip-country") ||
      req.headers.get("cf-ipcountry") ||
      req.headers.get("x-country-code") ||
      ""
    )
      .trim()
      .toUpperCase() || null

  const region = detectPricingRegionFromHeaders(req.headers)
  const currency = currencyForRegion(region)

  return NextResponse.json(
    {
      region,
      currency,
      country,
      label: region === "IN" ? "India (INR)" : "US & International (USD)",
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  )
}
