import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { findRegisteredUser, hashPassword, recordUserSignup } from "@/lib/server/user-store"
import { getCreditSnapshot } from "@/lib/server/credits"
import { signJwt } from "@/lib/server/token-crypto"
import { getClientIpAddress, parseJsonBody, safeCookieOptions } from "@/lib/server/validation"

const registerSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  full_name: z.string().trim().max(120).optional(),
})

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, registerSchema)
  if (!parsed.ok) return parsed.response

  const { email, password, full_name } = parsed.data
  const cleanEmail = email.toLowerCase().trim()
  const clientIp = getClientIpAddress(req)
  const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

  // 1. Try to register with the Python FastAPI backend
  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 1200)

    let response: Response
    try {
      response = await fetch(`${backendUrl}/auth/register`, {
        method: "POST",
        headers: getBackendHeaders({
          "Content-Type": "application/json",
          "User-Agent": req.headers.get("user-agent") || "preyt-frontend",
          "X-Forwarded-For": clientIp,
        }),
        body: JSON.stringify({ email: cleanEmail, password, full_name }),
        signal: controller.signal,
      })
    } finally {
      clearTimeout(timeoutId)
    }

    if (response.ok) {
      const data = await response.json()
      const saved = await recordUserSignup({
        id: data.user?.id,
        email: cleanEmail,
        full_name: full_name || data.user?.full_name,
        ip_address: clientIp,
        country,
        auth_provider: "credentials",
      }).catch((err) => {
        console.warn("[PreYT Auth] User register sync warning:", err instanceof Error ? err.message : err)
        return null
      })
      if (saved) {
        data.workspace = {
          ...(data.workspace || {}),
          plan_tier: saved.plan_tier || "free",
        }
        data.credits = getCreditSnapshot(saved)
      }
      const resolvedUserId = saved?.id || data?.user?.id || `usr_${Buffer.from(cleanEmail).toString("hex").slice(0, 12)}`
      const nextAccessToken = signJwt({ sub: resolvedUserId, email: cleanEmail })
      if (data?.access_token) {
        data.backend_access_token = data.access_token
      }
      data.access_token = nextAccessToken
      data.refresh_token = signJwt({ sub: resolvedUserId, email: cleanEmail, type: "refresh" }, 30 * 86400)

      const res = NextResponse.json(data, { status: 201 })
      res.cookies.set("preyt_token", nextAccessToken, {
        ...safeCookieOptions(30 * 86400),
        httpOnly: true,
        sameSite: "lax",
      })
      res.cookies.set("preyt_user_id", resolvedUserId, {
        ...safeCookieOptions(30 * 86400),
        httpOnly: true,
        sameSite: "lax",
      })
      return res
    }

    if (response.status === 400 || response.status === 409 || response.status === 429) {
      const data = await response.json().catch(() => ({}))
      return NextResponse.json(
        { detail: data.detail || "Registration could not be completed." },
        { status: response.status }
      )
    }
  } catch (err: unknown) {
    console.warn("[PreYT Auth] Backend unreachable during register, activating cloud session fallback:", err instanceof Error ? err.message : err)
  }

  // 2. Resilient Standalone Registration Fallback (hash password with scrypt; reject duplicate emails)
  const existingUser = findRegisteredUser(cleanEmail)
  if (existingUser) {
    return NextResponse.json(
      { detail: "An account with this email already exists. Please sign in instead." },
      { status: 409 }
    )
  }

  const userId = `usr_${Buffer.from(cleanEmail).toString("hex").slice(0, 12)}`
  const displayName = full_name || cleanEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
  const passwordHash = hashPassword(password)

  const saved = await recordUserSignup({
    id: userId,
    email: cleanEmail,
    full_name: displayName,
    ip_address: clientIp,
    country,
    auth_provider: "credentials",
    password_hash: passwordHash,
  }).catch(() => null)

  const resolvedUserId = saved?.id || userId
  const resolvedTier = saved?.plan_tier || "free"
  const credits = saved ? getCreditSnapshot(saved) : undefined
  const accessToken = signJwt({ sub: resolvedUserId, email: cleanEmail })

  const fallbackSession = {
    access_token: accessToken,
    refresh_token: signJwt({ sub: resolvedUserId, email: cleanEmail, type: "refresh" }, 30 * 86400),
    token_type: "bearer",
    expires_in: 86400,
    user: {
      id: resolvedUserId,
      email: cleanEmail,
      full_name: displayName,
      is_verified: true,
    },
    workspace: {
      id: `ws_${resolvedUserId}`,
      name: `${displayName}'s Workspace`,
      slug: `${displayName.toLowerCase().replace(/\s+/g, "-")}-workspace`,
      plan_tier: resolvedTier,
      role: "owner",
    },
    credits,
  }

  const res = NextResponse.json(fallbackSession, { status: 201 })
  res.cookies.set("preyt_token", accessToken, {
    ...safeCookieOptions(30 * 86400),
    httpOnly: true,
    sameSite: "lax",
  })
  res.cookies.set("preyt_user_id", resolvedUserId, {
    ...safeCookieOptions(30 * 86400),
    httpOnly: true,
    sameSite: "lax",
  })
  return res
}
