import { NextRequest, NextResponse } from "next/server"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"
import { getDailyQuotaStatus } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized: Admin authentication required" }, { status: 401 })
  }

  const quota = getDailyQuotaStatus()
  return NextResponse.json({
    status: "success",
    quota,
    thresholds: {
      warning_threshold: 8000,
      critical_threshold: 9500,
      daily_limit: 10000,
      quota_extension_url: "https://support.google.com/youtube/contact/yt_api_form"
    }
  })
}
