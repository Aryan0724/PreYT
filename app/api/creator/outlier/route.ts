import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { getResilientNicheOutliers } from "@/lib/niche-outliers"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const niche = searchParams.get("niche")
  const limit = parseInt(searchParams.get("limit") || "10", 10)
  const minRatio = searchParams.get("min_ratio") || "3.0"

  if (!niche || !niche.trim()) {
    return NextResponse.json({ error: "niche parameter required" }, { status: 400 })
  }

  const cleanNiche = niche.trim()

  // 1. Attempt to fetch from local PC Python engine via tunnel
  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3500)

    const url = `${backendUrl}/outlier/niche?niche=${encodeURIComponent(cleanNiche)}&limit=${limit}&min_ratio=${minRatio}`
    const res = await fetch(url, {
      headers: getBackendHeaders({ Accept: "application/json" }),
      cache: "no-store",
      signal: controller.signal
    })
    clearTimeout(timer)

    if (res.ok) {
      const data = await res.json()
      if (data?.data && Array.isArray(data.data.outliers) && data.data.outliers.length > 0) {
        return NextResponse.json(data)
      }
    }
  } catch (err: any) {
    console.warn(`[outlier/route.ts] Backend bridge unavailable for "${cleanNiche}", serving resilient outlier benchmarks:`, err?.message)
  }

  // 2. Resilient Fallback: Return rich curated viral outlier benchmark intelligence
  const benchmarkData = getResilientNicheOutliers(cleanNiche, limit)
  return NextResponse.json({
    status: "success",
    data: benchmarkData,
    source: "preyt_resilient_benchmark_engine"
  })
}
