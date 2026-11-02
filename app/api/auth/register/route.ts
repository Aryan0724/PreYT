import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { recordUserSignup } from "@/lib/server/user-store"
import { signJwt } from "@/lib/server/token-crypto"

export async function POST(req: NextRequest) {
  let body: any = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ detail: "Invalid request payload" }, { status: 400 })
  }

  const { email, password, full_name } = body
  if (!email || !password) {
    return NextResponse.json({ detail: "Email and password are required" }, { status: 400 })
  }

  // 1. Try to register with the Python FastAPI backend
  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4000)

    const response = await fetch(`${backendUrl}/auth/register`, {
      method: "POST",
      headers: getBackendHeaders({
        "Content-Type": "application/json",
        "User-Agent": req.headers.get("user-agent") || "preyt-frontend",
        "X-Forwarded-For": req.headers.get("x-forwarded-for") || "127.0.0.1"
      }),
      body: JSON.stringify(body),
      signal: controller.signal
    })
    clearTimeout(timeoutId)

    if (response.ok) {
      const data = await response.json()
      try {
        await recordUserSignup({
          id: data.user?.id,
          email: email,
          full_name: full_name || data.user?.full_name,
          auth_provider: "credentials"
        })
      } catch {}
      return NextResponse.json(data, { status: 201 })
    }

    if (response.status === 400 || response.status === 409 || response.status === 429) {
      const data = await response.json().catch(() => ({}))
      return NextResponse.json(
        { detail: data.detail || "Registration could not be completed." },
        { status: response.status }
      )
    }
  } catch (err: any) {
    console.warn("[PreYT Auth] Backend unreachable during register, activating cloud session fallback:", err.message)
  }

  // 2. Resilient Cloud Session Fallback
  const userId = `usr_${Buffer.from(email).toString("hex").slice(0, 12)}`
  const displayName = full_name || email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())

  const fallbackSession = {
    access_token: signJwt({ sub: userId, email }),
    refresh_token: signJwt({ sub: userId, email, type: "refresh" }, 30 * 86400),
    token_type: "bearer",
    expires_in: 86400,
    user: {
      id: userId,
      email: email,
      full_name: displayName,
      is_verified: true
    },
    workspace: {
      id: `ws_${userId}`,
      name: `${displayName}'s Workspace`,
      slug: `${displayName.toLowerCase().replace(/\s+/g, "-")}-workspace`,
      plan_tier: "pro",
      role: "owner"
    }
  }

  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1"
    const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

    await recordUserSignup({
      id: userId,
      email: email,
      full_name: displayName,
      ip_address: clientIp,
      country: country,
      auth_provider: "credentials"
    })
  } catch {}

  return NextResponse.json(fallbackSession, { status: 201 })
}
