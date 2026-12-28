import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"
import {
  findRegisteredUser,
  recordUserSignup,
  updateRegisteredUser,
  type RegisteredUserRecord,
} from "@/lib/server/user-store"
import { encryptOAuthToken } from "@/lib/server/studio-reach-store"
import { ensureChannelReachReportingJob } from "@/lib/server/youtube-reporting"
import { signJwt } from "@/lib/server/token-crypto"
import { safeCookieOptions, safeRelativeRedirect } from "@/lib/server/validation"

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
      redirectTarget = safeRelativeRedirect(parsed?.redirect, "/dashboard")
      if (parsed?.scope === "youtube" || parsed?.scope === "login") {
        requestedScope = parsed.scope
      }
    } catch (parseErr) {
      console.warn("[PreYT Google Callback] Invalid OAuth state:", parseErr)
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

    // 1. Fetch user profile from Google OAuth and verify email ownership
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client })
    const { data: profile } = await oauth2.userinfo.get()

    if (!profile.email || profile.verified_email === false) {
      return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent("Google account email is not verified.")}`)
    }

    const email = profile.email.toLowerCase().trim()
    const fullName = profile.name || "YouTube Creator"
    const avatarUrl = profile.picture || ""
    const googleId = profile.id || `gid_${Date.now()}`

    // Prevent account-linking hijacking if an existing Google account ID differs
    const existingByEmail = findRegisteredUser(email)
    if (existingByEmail?.google_id && existingByEmail.google_id !== googleId) {
      return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent("Account identity mismatch for this email.")}`)
    }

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
    let savedRecord: RegisteredUserRecord | null = null

    // Guaranteed persistent user registration across file store & backend database
    try {
      const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || host
      const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

      savedRecord = await recordUserSignup({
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

    const resolvedUserId = savedRecord?.id || userId
    const signedJwt = signJwt({ sub: resolvedUserId, email, is_new: isNewUser })

    // If connecting YouTube channel, encrypt refresh token & start daily channel_reach_basic_a1 Reporting API job
    if (requestedScope === "youtube" && (tokens.refresh_token || connectedChannel)) {
      try {
        const patch: {
          google_refresh_token_enc?: string
          reporting_job_id?: string
        } = {}
        if (tokens.refresh_token) {
          patch.google_refresh_token_enc = encryptOAuthToken(tokens.refresh_token)
        }
        if (connectedChannel) {
          const jobResult = await ensureChannelReachReportingJob(oauth2Client)
          if (jobResult.jobId) {
            patch.reporting_job_id = jobResult.jobId
          } else if (jobResult.error) {
            console.warn("[PreYT Google Callback] Reporting API job note:", jobResult.error)
          }
        }
        if (Object.keys(patch).length > 0) {
          updateRegisteredUser(email || resolvedUserId, patch)
        }
      } catch (repErr: any) {
        console.warn("[PreYT Google Callback] Reporting setup notice:", repErr?.message)
      }
    }

    // Send signed-in creators directly into the Studio dashboard
    let targetUrl = `${baseUrl}${redirectTarget === "/onboarding" ? "/dashboard" : redirectTarget}`
    const sepAuth = targetUrl.includes("?") ? "&" : "?"
    targetUrl = `${targetUrl}${sepAuth}auth=google`
    if (requestedScope === "youtube") {
      targetUrl = youtubeConnectError
        ? `${targetUrl}&yt_error=${encodeURIComponent(youtubeConnectError)}`
        : `${targetUrl}&yt_connected=1`
    }

    const res = NextResponse.redirect(targetUrl)
    res.cookies.set("preyt_token", signedJwt, {
      ...safeCookieOptions(2592000),
      httpOnly: true,
      sameSite: "lax",
    })
    res.cookies.set("preyt_user_id", resolvedUserId, {
      ...safeCookieOptions(2592000),
      httpOnly: true,
      sameSite: "lax",
    })
    res.cookies.set("preyt_onboarding_done", "1", {
      ...safeCookieOptions(31536000),
      httpOnly: true,
      sameSite: "lax",
    })
    if (connectedChannel?.handle) {
      res.cookies.set("preyt_yt_channel", encodeURIComponent(connectedChannel.handle), {
        ...safeCookieOptions(2592000),
        httpOnly: true,
        sameSite: "lax",
      })
    }
    return res
  } catch (err: any) {
    console.error("[PreYT Google Callback] Error during token exchange:", err)
    return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(err.message || "Failed to complete Google authentication")}`)
  }
}
