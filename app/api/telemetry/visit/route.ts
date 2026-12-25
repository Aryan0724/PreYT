import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { findRegisteredUser } from "@/lib/server/user-store"
import { extractAuthenticatedUserId } from "@/lib/server/token-crypto"
import { recordLocalVisit } from "@/lib/server/visitor-store"
import { getClientIpAddress, parseJsonBody, rejectUntrustedWebhookSignature } from "@/lib/server/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const telemetryVisitSchema = z
  .object({
    visitor_id: z.string().trim().min(1).max(120).optional(),
    path: z.string().trim().min(1).max(300).optional(),
    referrer: z.string().trim().max(500).optional(),
    user_agent: z.string().trim().max(500).optional(),
    country: z.string().trim().max(40).optional(),
    city: z.string().trim().max(120).optional(),
    region: z.string().trim().max(120).optional(),
    screen_resolution: z.string().trim().max(40).optional(),
    user_email: z.string().trim().max(200).nullable().optional(),
    user_name: z.string().trim().max(120).nullable().optional(),
  })
  .strict()
  .refine((data) => Boolean(data.visitor_id || data.path), {
    message: "Telemetry payload requires 'path' or 'visitor_id'.",
  })

export async function POST(req: NextRequest) {
  const sigRejection = rejectUntrustedWebhookSignature(req)
  if (sigRejection) return sigRejection

  const parsed = await parseJsonBody(req, telemetryVisitSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const clientIp = getClientIpAddress(req)

    // Extract Geo data from edge headers (Vercel / Cloudflare)
    const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || body.country || "IN"
    const city = req.headers.get("x-vercel-ip-city") || body.city || ""
    const region = req.headers.get("x-vercel-ip-country-region") || body.region || ""

    const userAgent = req.headers.get("user-agent") || body.user_agent || ""
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent)
    const isTablet = /tablet|ipad/i.test(userAgent)
    const deviceType = isTablet ? "tablet" : isMobile ? "mobile" : "desktop"

    let browser = "Other"
    if (/chrome|crios/i.test(userAgent) && !/edge|edg/i.test(userAgent)) browser = "Chrome"
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = "Safari"
    else if (/firefox|fxios/i.test(userAgent)) browser = "Firefox"
    else if (/edge|edg/i.test(userAgent)) browser = "Edge"

    let os = "Other"
    if (/windows/i.test(userAgent)) os = "Windows"
    else if (/macintosh|mac os x/i.test(userAgent)) os = "macOS"
    else if (/android/i.test(userAgent)) os = "Android"
    else if (/iphone|ipad|ipod/i.test(userAgent)) os = "iOS"
    else if (/linux/i.test(userAgent)) os = "Linux"

    // Resolve authenticated identity strictly via signed token cookie (never mint users from telemetry)
    let userEmail: string | null = null
    let userName: string | null = null
    try {
      const token = req.cookies.get("preyt_token")?.value
      const uid = extractAuthenticatedUserId(token)
      if (uid) {
        const verified = findRegisteredUser(uid)
        userEmail = verified?.email || null
        userName = verified?.full_name || null
      }
    } catch (authErr) {
      console.warn("[Visitor Telemetry] Token read warning:", authErr)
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

    recordLocalVisit(payload)

    const backendUrl = getBackendBaseUrl()
    fetch(`${backendUrl}/admin/record-visit`, {
      method: "POST",
      headers: getBackendHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload)
    }).catch(err => {
      console.warn("[Visitor Telemetry] Backend bridge note:", err.message)
    })

    return NextResponse.json({ status: "recorded" })
  } catch (error: unknown) {
    console.error("[Visitor Telemetry] Failure:", error)
    return NextResponse.json({ error: "Failed to record telemetry" }, { status: 500 })
  }
}
