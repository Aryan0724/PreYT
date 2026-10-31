import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const niche = searchParams.get("niche")
  const limit = searchParams.get("limit") || "10"
  const minRatio = searchParams.get("min_ratio") || "3.0"

  if (!niche) {
    return NextResponse.json({ error: "niche parameter required" }, { status: 400 })
  }

  const backendUrl = getBackendBaseUrl()
  try {
    const url = `${backendUrl}/outlier/niche?niche=${encodeURIComponent(niche)}&limit=${limit}&min_ratio=${minRatio}`
    const res = await fetch(url, {
      headers: getBackendHeaders({ Accept: "application/json" }),
      cache: "no-store"
    })
    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }
    return NextResponse.json(data)
  } catch (err: any) {
    console.error("[outlier/route.ts] Backend error:", err)
    return NextResponse.json({ error: "Failed to fetch outlier data", detail: err?.message }, { status: 502 })
  }
}
