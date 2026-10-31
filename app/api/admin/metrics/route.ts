import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json(
      { error: "Unauthorized: Admin authentication required" },
      { status: 401 }
    )
  }

  try {
    const backendUrl = getBackendBaseUrl()
    const res = await fetch(`${backendUrl}/admin/calibration-metrics`, {
      headers: getBackendHeaders({ Accept: "application/json" }),
      cache: "no-store"
    })
    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch metrics from backend" }, { status: res.status })
    }
    const data = await res.json()
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: "Backend unreachable", detail: err.message }, { status: 502 })
  }
}
