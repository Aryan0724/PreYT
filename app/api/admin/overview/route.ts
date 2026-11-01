import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"
import { getAllRegisteredUsers } from "@/lib/server/user-store"
import { getVisitorTelemetrySummary } from "@/lib/server/visitor-store"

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

  const registeredUsers = getAllRegisteredUsers()
  const backendUrl = getBackendBaseUrl()

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    const res = await fetch(`${backendUrl}/admin/overview`, {
      headers: getBackendHeaders({ Accept: "application/json" }),
      cache: "no-store",
      signal: controller.signal
    })
    clearTimeout(timer)

    if (res.ok) {
      const data = await res.json()
      
      // Merge users from SQLite and persistent file store
      const dbUsers = data.users?.list || data.users?.registered_users || []
      const mergedUserMap = new Map<string, any>()

      // First add file users
      for (const u of registeredUsers) {
        mergedUserMap.set(u.email.toLowerCase(), {
          id: u.id,
          email: u.email,
          full_name: u.full_name,
          is_verified: true,
          created_at: u.created_at,
          connected_channel: u.connected_channel
        })
      }

      // Then layer DB users over
      for (const u of dbUsers) {
        const existing = mergedUserMap.get(u.email.toLowerCase())
        mergedUserMap.set(u.email.toLowerCase(), {
          ...existing,
          ...u,
          connected_channel: u.connected_channel || existing?.connected_channel
        })
      }

      const mergedUsersList = Array.from(mergedUserMap.values()).sort(
        (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      )

      data.users = {
        total_registered: mergedUsersList.length,
        total_connected_channels: mergedUsersList.filter((u: any) => u.connected_channel).length,
        registered_users: mergedUsersList,
        list: mergedUsersList
      }

      return NextResponse.json({ ...data, source: backendUrl }, {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"
        }
      })
    }
  } catch (err: any) {
    console.warn("[Admin Overview] Backend unreachable, serving resilient overview:", err?.message)
  }

  // Resilient fallback overview when Python backend is offline or restarting
  const localTelemetry = getVisitorTelemetrySummary()
  const fallbackOverview = {
    status: "success",
    storage_location: "Resilient Persistent Storage (storage/registered_users.json)",
    source: "resilient_edge_fallback",
    telemetry: localTelemetry,
    users: {
      total_registered: registeredUsers.length,
      total_connected_channels: registeredUsers.filter((u: any) => u.connected_channel).length,
      registered_users: registeredUsers,
      list: registeredUsers
    }
  }

  return NextResponse.json(fallbackOverview, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"
    }
  })
}
