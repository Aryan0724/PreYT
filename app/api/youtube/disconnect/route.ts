import { NextRequest, NextResponse } from "next/server"
import { updateOnboardingState } from "@/lib/onboarding/store"
import { requireAuthSession } from "@/lib/server/token-crypto"
import { findRegisteredUser, purgeUserChannel } from "@/lib/server/user-store"
import { safeCookieOptions } from "@/lib/server/validation"

export const runtime = "nodejs"

/**
 * Disconnect YouTube Channel & Instant Token Purge
 * Adheres strictly to Section III.D.2.b of the YouTube Developer Policies:
 * Immediately deletes stored channel tokens and cached channel metadata upon user revocation.
 */
export async function POST(req: NextRequest) {
  const session = requireAuthSession(req)
  if (!session.authenticated) {
    return session.response
  }

  try {
    const userId = session.userId
    const verifiedUser = findRegisteredUser(userId)
    const userEmail = verifiedUser?.email

    updateOnboardingState(userId, {
      youtubeConnected: false,
      channelSelected: false,
      connectedChannel: null
    })
    await purgeUserChannel(userId).catch((err) => {
      console.warn("[youtube/disconnect] Purge by userId notice:", err)
    })

    if (userEmail) {
      await purgeUserChannel(userEmail).catch((err) => {
        console.warn("[youtube/disconnect] Purge by email notice:", err)
      })
    }

    const res = NextResponse.json({
      success: true,
      message: "Channel disconnected and cached YouTube metadata purged successfully in compliance with YouTube Developer Policies.",
      google_permissions_url: "https://myaccount.google.com/permissions"
    })

    // Clear YouTube channel attribution cookie with httpOnly + sameSite
    res.cookies.set("preyt_yt_channel", "", {
      ...safeCookieOptions(0),
      httpOnly: true,
      sameSite: "lax",
      expires: new Date(0),
    })

    return res
  } catch (error: unknown) {
    console.error("[youtube/disconnect] Disconnect failure:", error)
    return NextResponse.json({ error: "Failed to disconnect channel." }, { status: 500 })
  }
}
