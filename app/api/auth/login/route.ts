import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  getBackendBaseUrl,
  getBackendHeaders,
  isBackendCircuitOpen,
  markBackendUnreachable,
  resetBackendCircuit,
} from "@/lib/backend-config"
import { signJwt } from "@/lib/server/token-crypto"
import { findRegisteredUser, recordUserSignup, verifyPasswordHash } from "@/lib/server/user-store"
import { getCreditSnapshot } from "@/lib/server/credits"
import {
  checkRateLimit,
  getClientIpAddress,
  rejectUntrustedWebhookSignature,
  resetRateLimit,
  safeCookieOptions,
} from "@/lib/server/validation"

const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
})

export async function POST(req: NextRequest) {
  const sigRejection = rejectUntrustedWebhookSignature(req)
  if (sigRejection) return sigRejection

  let rawBody: unknown
  try {
    rawBody = await req.json()
  } catch (err) {
    console.warn("[Login] Malformed JSON payload:", err instanceof Error ? err.message : err)
    return NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 })
  }

  const bodySigRejection = rejectUntrustedWebhookSignature(req, rawBody)
  if (bodySigRejection) return bodySigRejection

  const parsed = loginSchema.safeParse(rawBody)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request payload" },
      { status: 400 }
    )
  }

  const { email, password } = parsed.data
  const cleanEmail = email.toLowerCase().trim()
  const clientIp = getClientIpAddress(req)
  const lockoutKey = `login:${clientIp}:${cleanEmail}`

  const limit = checkRateLimit(lockoutKey, 5, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Locked out for ${limit.retryAfterSec}s.`,
        detail: `Too many failed login attempts. Try again in ${limit.retryAfterSec}s.`,
      },
      { status: 429 }
    )
  }

  const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

  // 1. Try to authenticate with the Python FastAPI backend (short-circuit if tunnel/backend is down)
  if (!isBackendCircuitOpen()) {
    try {
      const backendUrl = getBackendBaseUrl()
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 800)

      let response: Response
      try {
        response = await fetch(`${backendUrl}/auth/login`, {
          method: "POST",
          headers: getBackendHeaders({
            "Content-Type": "application/json",
            "User-Agent": req.headers.get("user-agent") || "preyt-frontend",
            "X-Forwarded-For": clientIp,
          }),
          body: JSON.stringify({ email: cleanEmail, password }),
          signal: controller.signal,
        })
      } finally {
        clearTimeout(timeoutId)
      }

      if (response.ok) {
        resetBackendCircuit()
        resetRateLimit(lockoutKey)
        const data = await response.json()
        const saved = await recordUserSignup({
          id: data?.user?.id,
          email: cleanEmail,
          full_name: data?.user?.full_name,
          ip_address: clientIp,
          country,
          auth_provider: "credentials",
        }).catch((err) => {
          console.warn("[PreYT Auth] User sync warning:", err instanceof Error ? err.message : err)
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

        const res = NextResponse.json(data, { status: 200 })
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

      // If backend explicitly rejected credentials (401/403/422), forward the rejection
      if (response.status === 401 || response.status === 403) {
        resetBackendCircuit()
        const data = await response.json().catch(() => ({}))
        return NextResponse.json(
          { detail: data.detail || "Invalid email or password." },
          { status: 401 }
        )
      }

      if (response.status >= 500) {
        markBackendUnreachable()
      }
    } catch (err: unknown) {
      markBackendUnreachable()
      console.warn("[PreYT Auth] Backend unreachable, verifying against local scrypt credentials:", err instanceof Error ? err.message : err)
    }
  }

  // 2. Fail-closed local credential check when Python backend is unreachable:
  //    Only allow sign-in when a matching user exists with a verified scrypt password_hash.
  try {
    const existing = findRegisteredUser(cleanEmail)
    if (!existing || !existing.password_hash || !verifyPasswordHash(password, existing.password_hash)) {
      return NextResponse.json(
        { detail: "Invalid email or password." },
        { status: 401 }
      )
    }

    resetRateLimit(lockoutKey)
    const saved = await recordUserSignup({
      id: existing.id,
      email: cleanEmail,
      full_name: existing.full_name,
      ip_address: clientIp,
      country,
      auth_provider: existing.auth_provider || "credentials",
    }).catch((err) => {
      console.warn("[PreYT Auth] Local login timestamp sync warning:", err instanceof Error ? err.message : err)
      return existing
    })

    const resolvedUserId = saved?.id || existing.id
    const resolvedTier = saved?.plan_tier || existing.plan_tier || "free"
    const displayName = saved?.full_name || existing.full_name || "Creator"
    const credits = saved ? getCreditSnapshot(saved) : undefined
    const accessToken = signJwt({ sub: resolvedUserId, email: cleanEmail })

    const localSession = {
      access_token: accessToken,
      refresh_token: signJwt({ sub: resolvedUserId, email: cleanEmail, type: "refresh" }, 30 * 86400),
      token_type: "bearer",
      expires_in: 86400,
      user: {
        id: resolvedUserId,
        email: cleanEmail,
        full_name: displayName,
        is_verified: Boolean(saved?.is_verified ?? existing.is_verified ?? true),
      },
      workspace: {
        id: `ws_${resolvedUserId}`,
        name: `${displayName}'s Workspace`,
        slug: `${displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-workspace`,
        plan_tier: resolvedTier,
        role: "owner",
      },
      credits,
    }

    const res = NextResponse.json(localSession, { status: 200 })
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
  } catch (fallbackErr: unknown) {
    console.error("[PreYT Auth] Unexpected login fallback error:", fallbackErr)
    return NextResponse.json(
      { error: "Unable to process login request right now." },
      { status: 503 }
    )
  }
}
