import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"
import { z } from "zod"
import { recordUserSignup } from "@/lib/server/user-store"
import { getCreditSnapshot } from "@/lib/server/credits"
import { requireAuthSession, signJwt } from "@/lib/server/token-crypto"
import { getClientIpAddress, parseJsonBody, safeCookieOptions } from "@/lib/server/validation"

const googleVerifySchema = z.object({
  idToken: z.string().min(20).optional(),
  credential: z.string().min(20).optional(),
  accessToken: z.string().min(20).optional(),
  email: z.string().email().optional(),
  name: z.string().optional(),
  picture: z.string().optional(),
  googleId: z.string().optional(),
  youtubeChannel: z.record(z.string(), z.unknown()).optional(),
})

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, googleVerifySchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const idToken = body.idToken || body.credential
    const googleAccessToken = body.accessToken

    let verifiedEmail: string | null = null
    let verifiedName: string | undefined = body.name
    let verifiedPicture: string | undefined = body.picture
    let verifiedGoogleId: string | undefined = body.googleId

    if (idToken) {
      const clientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || "").trim()
      const client = new google.auth.OAuth2(clientId)
      const ticket = await client.verifyIdToken({ idToken, audience: clientId || undefined })
      const payload = ticket.getPayload()
      if (!payload?.email || !payload.email_verified) {
        return NextResponse.json({ detail: "Google ID token is not verified" }, { status: 401 })
      }
      verifiedEmail = payload.email
      verifiedName = payload.name || verifiedName
      verifiedPicture = payload.picture || verifiedPicture
      verifiedGoogleId = payload.sub || verifiedGoogleId
    } else if (googleAccessToken) {
      const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${googleAccessToken}` },
        signal: AbortSignal.timeout(5000),
      })
      if (!infoRes.ok) {
        return NextResponse.json({ detail: "Invalid Google access token" }, { status: 401 })
      }
      const info = await infoRes.json()
      if (!info?.email || !info?.email_verified) {
        return NextResponse.json({ detail: "Google account email is not verified" }, { status: 401 })
      }
      verifiedEmail = String(info.email)
      verifiedName = info.name || verifiedName
      verifiedPicture = info.picture || verifiedPicture
      verifiedGoogleId = info.sub || verifiedGoogleId
    } else {
      const sessionCheck = requireAuthSession(req)
      if (!sessionCheck.authenticated || !body.email) {
        return NextResponse.json({ detail: "Verified Google token or active session required" }, { status: 401 })
      }
      verifiedEmail = body.email
    }

    const cleanEmail = verifiedEmail.toLowerCase().trim()
    const userId = `usr_g_${(verifiedGoogleId || Buffer.from(cleanEmail).toString("hex")).slice(0, 12)}`
    const displayName = verifiedName || cleanEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
    const clientIp = getClientIpAddress(req)
    const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || undefined

    const savedRecord = await recordUserSignup({
      id: userId,
      email: cleanEmail,
      full_name: displayName,
      avatar_url: verifiedPicture || "",
      google_id: verifiedGoogleId || undefined,
      ip_address: clientIp,
      country,
      auth_provider: "google",
      connected_channel: body.youtubeChannel || null,
    }).catch(() => null)

    const resolvedTier = savedRecord?.plan_tier || "free"
    const credits = savedRecord ? getCreditSnapshot(savedRecord) : undefined
    const accessToken = signJwt({ sub: userId, email: cleanEmail })
    const ytChannel = body.youtubeChannel as { title?: string; handle?: string } | undefined

    const session = {
      access_token: accessToken,
      refresh_token: signJwt({ sub: userId, email: cleanEmail, type: "refresh" }, 30 * 86400),
      token_type: "bearer",
      expires_in: 86400,
      user: {
        id: userId,
        email: cleanEmail,
        full_name: displayName,
        avatar_url: verifiedPicture || "",
        is_verified: true,
        isNew: Boolean(savedRecord?.is_new),
        youtube_channel: ytChannel || undefined
      },
      workspace: {
        id: `ws_${userId}`,
        name: ytChannel?.title ? `${ytChannel.title} Studio` : `${displayName}'s Workspace`,
        slug: `${(ytChannel?.handle || displayName).replace(/^@/, "").toLowerCase().replace(/[^a-z0-9]/g, "-")}-workspace`,
        plan_tier: resolvedTier,
        role: "owner"
      },
      credits,
    }

    const res = NextResponse.json(session, { status: 200 })
    res.cookies.set("preyt_token", accessToken, {
      ...safeCookieOptions(2592000),
      httpOnly: true,
      sameSite: "lax",
    })
    res.cookies.set("preyt_user_id", userId, {
      ...safeCookieOptions(2592000),
      httpOnly: true,
      sameSite: "lax",
    })
    if (ytChannel?.handle) {
      res.cookies.set("preyt_yt_channel", encodeURIComponent(ytChannel.handle), {
        ...safeCookieOptions(2592000),
        httpOnly: true,
        sameSite: "lax",
      })
    }

    return res
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to verify Google sign in"
    return NextResponse.json({ detail: msg }, { status: 500 })
  }
}
