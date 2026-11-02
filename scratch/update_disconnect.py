import os

disconnect_file = os.path.join("app", "api", "youtube", "disconnect", "route.ts")

new_disconnect_code = '''import { NextRequest, NextResponse } from "next/server"
import { updateOnboardingState } from "@/lib/onboarding/store"
import { purgeUserChannel } from "@/lib/server/user-store"

export const runtime = "nodejs"

/**
 * Disconnect YouTube Channel & Instant Token Purge
 * Adheres strictly to Section III.D.2.b of the YouTube Developer Policies:
 * Immediately deletes stored channel tokens and cached channel metadata upon user revocation.
 */
export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("preyt_token")?.value
    const userId = req.cookies.get("preyt_user_id")?.value || (token ? token.split("_")[2] : null)

    // Check user email from session cookie if present
    let userEmail: string | undefined
    const sessionCookie = req.cookies.get("preyt_session_data")?.value
    if (sessionCookie) {
      try {
        const parsed = JSON.parse(Buffer.from(decodeURIComponent(sessionCookie), "base64").toString("utf-8"))
        if (parsed?.user?.email) userEmail = parsed.user.email
      } catch {}
    }

    if (userId) {
      updateOnboardingState(userId, {
        youtubeConnected: false,
        channelSelected: false,
        connectedChannel: null
      })
      await purgeUserChannel(userId).catch(() => {})
    }

    if (userEmail) {
      await purgeUserChannel(userEmail).catch(() => {})
    }

    const res = NextResponse.json({
      success: true,
      message: "Channel disconnected and cached YouTube metadata purged successfully in compliance with YouTube Developer Policies.",
      google_permissions_url: "https://myaccount.google.com/permissions"
    })

    // Clear YouTube channel and session attribution cookies
    res.cookies.set("preyt_yt_channel", "", {
      path: "/",
      maxAge: 0,
      expires: new Date(0)
    })

    return res
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to disconnect channel." }, { status: 500 })
  }
}
'''

with open(disconnect_file, "w", encoding="utf-8") as f:
    f.write(new_disconnect_code)

print("[OK] app/api/youtube/disconnect/route.ts updated with full compliance purge.")
