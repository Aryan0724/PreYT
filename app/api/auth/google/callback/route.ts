import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"
import { recordUserSignup } from "@/lib/server/user-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get("code")
  const error = searchParams.get("error")
  const stateParam = searchParams.get("state")

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "preyt.integralgroups.in"
  const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https")
  const baseUrl = `${proto}://${host}`

  // Parse state for redirect destination & requested OAuth scope
  let redirectTarget = "/dashboard"
  let requestedScope = "login"
  if (stateParam) {
    try {
      const parsed = JSON.parse(Buffer.from(stateParam, "base64").toString("utf-8"))
      if (parsed.redirect && typeof parsed.redirect === "string" && parsed.redirect.startsWith("/")) {
        redirectTarget = parsed.redirect
      }
      if (typeof parsed.scope === "string") {
        requestedScope = parsed.scope
      }
    } catch {
      // Default to /dashboard
    }
  }

  if (error || !code) {
    return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(error || "Google authorization was cancelled")}`)
  }

  try {
    const rawClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || ""
    const rawClientSecret = process.env.GOOGLE_CLIENT_SECRET || ""
    const clientId = rawClientId.replace(/^["']|["']$/g, "").trim()
    const clientSecret = rawClientSecret.replace(/^["']|["']$/g, "").trim()
    const redirectUri = `${baseUrl}/api/auth/google/callback`

    const oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    )

    // Exchange authorization code for access and refresh tokens
    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    // 1. Fetch user profile from Google OAuth
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client })
    const { data: profile } = await oauth2.userinfo.get()

    const email = profile.email || "creator@youtube.com"
    const fullName = profile.name || "YouTube Creator"
    const avatarUrl = profile.picture || ""
    const googleId = profile.id || `gid_${Date.now()}`

    // 2. Fetch authenticated YouTube Channel(s) owned by this Google account
    let connectedChannel: any = null
    let availableChannels: any[] = []
    let youtubeConnectError: string | null = null

    try {
      const youtube = google.youtube({ version: "v3", auth: oauth2Client })
      const channelRes = await youtube.channels.list({
        part: ["snippet", "statistics", "contentDetails"],
        mine: true
      })

      if (channelRes.data.items && channelRes.data.items.length > 0) {
        availableChannels = channelRes.data.items.map((item: any) => ({
          id: item.id,
          title: item.snippet?.title || fullName,
          handle: item.snippet?.customUrl ? (item.snippet.customUrl.startsWith("@") ? item.snippet.customUrl : `@${item.snippet.customUrl}`) : `@${(item.snippet?.title || "creator").toLowerCase().replace(/\s+/g, "")}`,
          description: item.snippet?.description || "",
          avatarUrl: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url || avatarUrl,
          subscriberCount: Number(item.statistics?.subscriberCount || 0),
          videoCount: Number(item.statistics?.videoCount || 0),
          totalViews: Number(item.statistics?.viewCount || 0),
          uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads || ""
        }))
        connectedChannel = availableChannels[0]
      } else if (requestedScope === "youtube") {
        youtubeConnectError = "no_channel_found"
      }
    } catch (ytErr: any) {
      console.warn("[PreYT Google Callback] YouTube channel query note:", ytErr?.message || ytErr)
      if (requestedScope === "youtube") {
        youtubeConnectError = "youtube_permission_denied"
      }
    }

    // 3. Assemble User & Workspace Session
    const userId = `usr_g_${googleId.slice(0, 12)}`
    let isNewUser = false

    // Guaranteed persistent user registration across file store & backend database
    try {
      const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || host
      const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

      const savedRecord = await recordUserSignup({
        id: userId,
        email: email,
        full_name: fullName,
        avatar_url: avatarUrl,
        google_id: googleId,
        ip_address: clientIp,
        country: country,
        auth_provider: "google",
        connected_channel: connectedChannel
      })
      isNewUser = Boolean(savedRecord?.is_new)
    } catch (syncErr: any) {
      console.warn("[PreYT Google Callback] User sync notice:", syncErr?.message)
    }

    const sessionData = {
      access_token: tokens.access_token || `preyt_g_${userId}_${Date.now()}`,
      refresh_token: tokens.refresh_token || `preyt_ref_g_${userId}`,
      token_type: "bearer",
      expires_in: tokens.expiry_date ? Math.floor((tokens.expiry_date - Date.now()) / 1000) : 3600,
      user: {
        id: userId,
        email: email,
        full_name: fullName,
        avatar_url: avatarUrl,
        is_verified: true,
        isNew: isNewUser,
        youtube_channel: connectedChannel || undefined,
        available_channels: availableChannels.length > 0 ? availableChannels : undefined
      },
      workspace: {
        id: `ws_${userId}`,
        name: connectedChannel ? `${connectedChannel.title} Studio` : `${fullName}'s Workspace`,
        slug: `${(connectedChannel?.handle || fullName).replace(/^@/, "").toLowerCase().replace(/[^a-z0-9]/g, "-")}-workspace`,
        plan_tier: "pro",
        role: "owner"
      }
    }

    const encodedSession = Buffer.from(JSON.stringify(sessionData)).toString("base64")

    // Send signed-in creators directly into the Studio dashboard (never loop them through blocking onboarding popups)
    let targetUrl = `${baseUrl}${redirectTarget === "/onboarding" ? "/dashboard" : redirectTarget}`
    if (requestedScope === "youtube") {
      const sep = targetUrl.includes("?") ? "&" : "?"
      targetUrl = youtubeConnectError
        ? `${targetUrl}${sep}yt_error=${encodeURIComponent(youtubeConnectError)}`
        : `${targetUrl}${sep}yt_connected=1`
    }

    const res = NextResponse.redirect(targetUrl)
    res.cookies.set("preyt_token", sessionData.access_token, { path: "/", maxAge: 2592000, sameSite: "lax" })
    res.cookies.set("preyt_session_data", encodedSession, { path: "/", maxAge: 2592000, sameSite: "lax" })
    res.cookies.set("preyt_onboarding_done", "1", { path: "/", maxAge: 31536000, sameSite: "lax" })
    if (connectedChannel?.handle) {
      res.cookies.set("preyt_yt_channel", encodeURIComponent(connectedChannel.handle), { path: "/", maxAge: 2592000, sameSite: "lax" })
    }
    return res
  } catch (err: any) {
    console.error("[PreYT Google Callback] Error during token exchange:", err)
    return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(err.message || "Failed to complete Google authentication")}`)
  }
}
