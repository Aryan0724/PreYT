import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verifyAnyPreytToken } from "@/lib/server/token-crypto"

/**
 * Proxy (formerly middleware) — Next.js 16 convention per /messages/middleware-to-proxy.
 * Enforces strict cryptographic token validity and routing protections.
 */
export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const rawToken =
    request.cookies.get("preyt_token")?.value ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/, "") ||
    searchParams.get("token")
  const isAuthenticated = verifyAnyPreytToken(rawToken)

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

  const response = NextResponse.next()
  if (isAuthenticated && searchParams.has("token") && rawToken) {
    response.cookies.set("preyt_token", rawToken, { path: "/", maxAge: 2592000, sameSite: "lax" })
  }
  return response
}

export const config = {
  matcher: ["/login", "/signup", "/dashboard/:path*", "/onboarding/:path*"]
}
