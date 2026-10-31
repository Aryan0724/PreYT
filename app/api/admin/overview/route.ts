import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET(req: NextRequest) {
  // Enforce Admin Security
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json(
      { error: "Unauthorized: Admin authentication required" },
      { status: 401 }
    )
  }

  const backendUrl = getBackendBaseUrl()
  try {
    const res = await fetch(`${backendUrl}/admin/overview`, {
      headers: getBackendHeaders({ Accept: "application/json" }),
      cache: "no-store"
    })

    if (!res.ok) {
      return NextResponse.json({
        error: "Failed to fetch overview from backend",
        status: res.status,
        attemptedUrl: `${backendUrl}/admin/overview`
      }, { status: res.status })
    }

    const data = await res.json()
    return NextResponse.json({ ...data, source: backendUrl }, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"
      }
    })
  } catch (err: any) {
    return NextResponse.json({
      error: "Backend unreachable",
      detail: err?.message || String(err),
      attemptedUrl: `${backendUrl}/admin/overview`
    }, { status: 502 })
  }
}
