import { NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { getCreditSnapshot, resolveRequestUser } from "@/lib/server/credits"

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization")
    const localUser = await resolveRequestUser(req)

    if (!authHeader && !localUser) {
      return NextResponse.json({ error: "Missing Authorization header" }, { status: 401 })
    }

    try {
      const backendUrl = getBackendBaseUrl()
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 3000)
      const response = await fetch(`${backendUrl}/auth/me`, {
        method: "GET",
        headers: getBackendHeaders({
          ...(authHeader ? { Authorization: authHeader } : {}),
          "User-Agent": req.headers.get("user-agent") || "preyt-frontend",
        }),
        signal: controller.signal,
      })
      clearTimeout(timer)

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json({
          success: true,
          profile: {
            ...data,
            connected_channel: data.connected_channel || localUser?.connected_channel || null,
            ...(localUser ? { plan_tier: localUser.plan_tier || "free", credits: getCreditSnapshot(localUser) } : {}),
          },
        })
      }
    } catch (err) {
      console.warn("[Creator Profile] Backend sync fallback:", err instanceof Error ? err.message : err)
    }

    if (localUser) {
      return NextResponse.json({
        success: true,
        profile: {
          id: localUser.id,
          email: localUser.email,
          full_name: localUser.full_name,
          avatar_url: localUser.avatar_url || "",
          plan_tier: localUser.plan_tier || "free",
          connected_channel: localUser.connected_channel || null,
          credits: getCreditSnapshot(localUser),
        },
      })
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  } catch (err: any) {
    console.error("Creator Profile Fetch Error:", err)
    return NextResponse.json({ error: "Failed to fetch creator session profile." }, { status: 500 })
  }
}
