import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { extractBearerOrCookieToken, revokeSessionToken } from "@/lib/server/token-crypto"
import { safeCookieOptions } from "@/lib/server/validation"

export const runtime = "nodejs"

const logoutSchema = z.object({
  refresh_token: z.string().optional(),
})

function clearAllAuthCookies(response: NextResponse): void {
  const cookieNames = [
    "preyt_token",
    "preyt_yt_channel",
    "preyt_user_id",
    "preyt_session_data",
    "preyt_active_channel",
  ]

  cookieNames.forEach((name) => {
    response.cookies.set(name, "", {
      ...safeCookieOptions(0),
      httpOnly: true,
      sameSite: "lax",
      expires: new Date(0),
    })
  })
}

export async function POST(req: NextRequest) {
  try {
    const rawText = await req.text()
    let body: z.infer<typeof logoutSchema> = {}
    if (rawText.trim()) {
      let json: unknown
      try {
        json = JSON.parse(rawText)
      } catch {
        return NextResponse.json({ error: "Malformed JSON payload" }, { status: 400 })
      }
      const parsed = logoutSchema.safeParse(json)
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid logout payload" }, { status: 400 })
      }
      body = parsed.data
    }

    const token = extractBearerOrCookieToken(req)
    if (token) revokeSessionToken(token)
    if (body.refresh_token) revokeSessionToken(body.refresh_token)

    const backendUrl = getBackendBaseUrl()
    try {
      if (body.refresh_token) {
        await fetch(`${backendUrl}/auth/logout`, {
          method: "POST",
          headers: getBackendHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(3000),
        })
      }
    } catch (err) {
      console.warn("[auth/logout] Backend revocation skipped:", err instanceof Error ? err.message : err)
    }

    const response = NextResponse.json({ success: true, message: "Logged out successfully" })
    clearAllAuthCookies(response)
    return response
  } catch (err: unknown) {
    console.warn("[auth/logout] Local fallback logout:", err instanceof Error ? err.message : err)
    const response = NextResponse.json({ success: true, message: "Logged out locally" })
    clearAllAuthCookies(response)
    return response
  }
}

export async function GET(req: NextRequest) {
  const token = extractBearerOrCookieToken(req)
  if (token) revokeSessionToken(token)

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "preyt.integralgroups.in"
  const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https")
  const baseUrl = `${proto}://${host}`

  const response = NextResponse.redirect(new URL("/login?logged_out=1", baseUrl))
  clearAllAuthCookies(response)
  return response
}
