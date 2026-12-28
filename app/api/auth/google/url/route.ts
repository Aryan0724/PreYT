import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"
import { requireAuthSession } from "@/lib/server/token-crypto"
import { safeRelativeRedirect } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const rawRedirect = safeRelativeRedirect(searchParams.get("redirect"), "/dashboard")
    const redirectParam =
      rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
        ? rawRedirect
        : "/dashboard"
    const scopeParam = searchParams.get("scope") === "youtube" ? "youtube" : "login"

    if (scopeParam === "youtube") {
      const auth = requireAuthSession(req)
      if (!auth.authenticated) {
        return auth.response
      }
    }

    const rawClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || ""
    const rawClientSecret = process.env.GOOGLE_CLIENT_SECRET || ""

    const clientId = rawClientId.replace(/^["']|["']$/g, "").trim()
    const clientSecret = rawClientSecret.replace(/^["']|["']$/g, "").trim()

    const isPlaceholder =
      !clientId ||
      clientId.includes("your-google-client-id") ||
      clientId.length < 10

    if (isPlaceholder) {
      return NextResponse.json({
        configured: false,
        message: "Google Cloud OAuth credentials are not active or not yet configured.",
        diagnostics: {
          hasClientId: Boolean(clientId),
          clientIdLength: clientId.length,
          clientIdSuffix: clientId ? clientId.slice(-15) : null,
          hasClientSecret: Boolean(clientSecret),
          clientSecretLength: clientSecret.length
        }
      }, {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"
        }
      })
    }

    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "preyt.integralgroups.in"
    const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https")
    const redirectUri = `${proto}://${host}/api/auth/google/callback`

    const oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    )

    // Keep base sign-in non-sensitive; include youtube.readonly + yt-analytics.readonly explicitly when connecting a YouTube channel
    const scopes = [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
      ...(scopeParam === "youtube"
        ? [
            "https://www.googleapis.com/auth/youtube.readonly",
            "https://www.googleapis.com/auth/yt-analytics.readonly",
          ]
        : []),
    ]

    const statePayload = Buffer.from(
      JSON.stringify({ redirect: redirectParam, scope: scopeParam })
    ).toString("base64")

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: scopes,
      prompt: scopeParam === "youtube" ? "consent select_account" : "select_account",
      state: statePayload,
      include_granted_scopes: true,
    })

    return NextResponse.json({
      configured: true,
      url: authUrl
    }, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"
      }
    })
  } catch (error: any) {
    return NextResponse.json(
      { configured: false, error: error.message || "Failed to generate Google auth URL" },
      { status: 500 }
    )
  }
}
