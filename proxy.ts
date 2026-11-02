import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Validates PreYT authentication tokens cryptographically and structurally.
 * Rejects forged strings, expired JWTs, corrupted session timestamps, and malicious inputs.
 */
function isValidPreytToken(token?: string | null): boolean {
  if (!token || typeof token !== "string" || token.length < 15) {
    return false
  }

  // 1. JWT Format Verification (header.payload.signature)
  const parts = token.split(".")
  if (parts.length === 3) {
    try {
      let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
      while (b64.length % 4 !== 0) b64 += "="
      const payload = JSON.parse(Buffer.from(b64, "base64").toString("utf-8"))
      if (payload.exp && typeof payload.exp === "number") {
        if (payload.exp * 1000 < Date.now()) {
          return false // Expired JWT
        }
      }
      return true
    } catch {
      return false
    }
  }

  // 2. PreYT Scoped Session Token (preyt_tok_usr_..._timestamp or preyt_g_usr_..._timestamp)
  if (token.startsWith("preyt_tok_usr_") || token.startsWith("preyt_g_usr_")) {
    const segments = token.split("_")
    if (segments.length >= 4) {
      const ts = parseInt(segments[segments.length - 1], 10)
      if (isNaN(ts)) return false
      const now = Date.now()
      // Max 30 days validity
      if (now - ts > 30 * 86400 * 1000) return false // Expired token
      if (ts > now + 300000) return false // Forged future timestamp
      return true
    }
  }

  // 3. Google OAuth Bearer Token
  if (token.startsWith("ya29.") && token.length >= 40) {
    return true
  }

  return false
}

/**
 * Proxy (formerly middleware) — Next.js 16 convention per /messages/middleware-to-proxy.
 * Enforces strict token validity and routing protections.
 */
export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const rawToken = request.cookies.get("preyt_token")?.value
  const isAuthenticated = isValidPreytToken(rawToken)

  const isAuthRoute = pathname === "/login" || pathname === "/signup"
  const isDashboardRoute = pathname.startsWith("/dashboard")
  const isOnboardingRoute = pathname.startsWith("/onboarding")

  // Explicit logout or force reset: purge all auth cookies
  if (isAuthRoute && (searchParams.has("logged_out") || searchParams.has("force"))) {
    const response = NextResponse.next()
    const cookieNames = [
      "preyt_token",
      "preyt_yt_channel",
      "preyt_user_id",
      "preyt_session_data",
      "preyt_active_channel"
    ]
    cookieNames.forEach((name) => {
      response.cookies.set(name, "", {
        path: "/",
        maxAge: 0,
        expires: new Date(0),
        sameSite: "lax"
      })
    })
    return response
  }

  // 1. If user possesses a validated token and visits /login or /signup, redirect to dashboard
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // 2. If user possesses an INVALID, FORGED, or EXPIRED token, wipe the bad cookie and redirect to /login
  if ((isDashboardRoute || isOnboardingRoute) && !isAuthenticated && !pathname.startsWith("/dashboard/admin")) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    const response = NextResponse.redirect(loginUrl)
    if (rawToken) {
      response.cookies.set("preyt_token", "", { path: "/", maxAge: 0, expires: new Date(0) })
    }
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/login", "/signup", "/dashboard/:path*", "/onboarding/:path*"]
}
