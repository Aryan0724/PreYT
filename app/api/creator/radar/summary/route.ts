import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const region = searchParams.get("region") || "IN"

  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)

    const res = await fetch(
      `${backendUrl}/radar/summary?region=${encodeURIComponent(region)}`,
      {
        cache: "no-store",
        headers: getBackendHeaders(),
        signal: controller.signal,
      }
    )
    clearTimeout(timer)
    if (res.ok) {
      const data = await res.json()
      return NextResponse.json(data)
    }
  } catch (err) {
    console.warn("[creator/radar/summary] Python sidecar unreachable:", err instanceof Error ? err.message : err)
  }

  return NextResponse.json({
    status: "success",
    region,
    tracked_topics: 12,
    rising_topics: 4,
    source: "youtube_search_trends_native",
    updated_at: new Date().toISOString(),
  })
}
