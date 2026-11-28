import { NextRequest, NextResponse } from "next/server"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { recordUserSignup } from "@/lib/server/user-store"
import { recordLocalVisit } from "@/lib/server/visitor-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))

    // Extract real client IP
    const forwardedFor = req.headers.get("x-forwarded-for")
    const realIp = req.headers.get("x-real-ip")
    const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : (realIp || "127.0.0.1")

    // Extract Geo data from edge headers (Vercel / Cloudflare)
    const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || body.country || "IN"
    const city = req.headers.get("x-vercel-ip-city") || body.city || ""
    const region = req.headers.get("x-vercel-ip-country-region") || body.region || ""

    // Extract User Agent
    const userAgent = req.headers.get("user-agent") || body.user_agent || ""

    // Infer device type
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent)
    const isTablet = /tablet|ipad/i.test(userAgent)
    const deviceType = isTablet ? "tablet" : isMobile ? "mobile" : "desktop"

    // Simple browser detection
    let browser = "Other"
    if (/chrome|crios/i.test(userAgent) && !/edge|edg/i.test(userAgent)) browser = "Chrome"
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = "Safari"
    else if (/firefox|fxios/i.test(userAgent)) browser = "Firefox"
    else if (/edge|edg/i.test(userAgent)) browser = "Edge"

    // Simple OS detection
    let os = "Other"
    if (/windows/i.test(userAgent)) os = "Windows"
    else if (/macintosh|mac os x/i.test(userAgent)) os = "macOS"
    else if (/android/i.test(userAgent)) os = "Android"
    else if (/iphone|ipad|ipod/i.test(userAgent)) os = "iOS"
    else if (/linux/i.test(userAgent)) os = "Linux"

    // Check if user is logged in via cookies
    let userEmail = body.user_email || null
    let userName = body.user_name || null

    const sessionCookie = req.cookies.get("preyt_session_data")?.value
    if (sessionCookie && !userEmail) {
      try {
        const decoded = JSON.parse(Buffer.from(sessionCookie, "base64").toString("utf-8"))
        if (decoded.user) {
          userEmail = decoded.user.email || null
          userName = decoded.user.full_name || null

          if (userEmail) {
            recordUserSignup({
              id: decoded.user.id,
              email: userEmail,
              full_name: userName || undefined,
              avatar_url: decoded.user.avatar_url || undefined,
              ip_address: clientIp,
              country: country,
              connected_channel: decoded.user.youtube_channel
            }).catch(() => {})
          }
        }
      } catch {
        // Ignore session parse error
      }
    }

    const payload = {
      visitor_id: body.visitor_id || `vis_${clientIp.replace(/[^a-zA-Z0-9]/g, "")}`,
      ip_address: clientIp,
      country: country,
      city: city,
      region: region,
      path: body.path || "/",
      referrer: body.referrer || req.headers.get("referer") || "Direct",
      user_agent: userAgent,
      device_type: deviceType,
      browser: browser,
      os: os,
      screen_resolution: body.screen_resolution || "",
      user_email: userEmail,
      user_name: userName
    }

    // 1. Immediately record in persistent local/serverless visitor store
    recordLocalVisit(payload)

    // 2. Forward to local PC backend
    const backendUrl = getBackendBaseUrl()
    fetch(`${backendUrl}/admin/record-visit`, {
      method: "POST",
      headers: getBackendHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload)
    }).catch(err => {
      // Backend tunnel might be briefly resetting; non-blocking
      console.warn("[Visitor Telemetry] Backend bridge note:", err.message)
    })

    return NextResponse.json({ status: "recorded" })
  } catch (error: any) {
    return NextResponse.json({ status: "ignored", error: error.message }, { status: 200 })
  }
}
