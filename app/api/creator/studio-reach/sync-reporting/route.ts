import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"
import { resolveRequestUser } from "@/lib/server/credits"
import { updateRegisteredUser } from "@/lib/server/user-store"
import {
  classifyStudioReachRows,
  decryptOAuthToken,
  type StudioReachRow,
} from "@/lib/server/studio-reach-store"
import {
  ensureChannelReachReportingJob,
  syncLatestChannelReachReport,
} from "@/lib/server/youtube-reporting"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  const user = await resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const encToken = user.google_refresh_token_enc
  if (!encToken) {
    return NextResponse.json(
      {
        error:
          "Connect your YouTube channel via Google Read-Only Analytics (OAuth) first to activate daily CTR & Impressions Reporting API sync.",
        needsOAuth: true,
      },
      { status: 400 }
    )
  }

  const refreshToken = decryptOAuthToken(encToken)
  if (!refreshToken) {
    return NextResponse.json(
      {
        error: "Stored Google OAuth token could not be decrypted. Please reconnect your channel via Google.",
        needsOAuth: true,
      },
      { status: 400 }
    )
  }

  const clientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || "").trim()
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim()
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "Google OAuth server credentials are not configured." },
      { status: 503 }
    )
  }

  try {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret)
    oauth2Client.setCredentials({ refresh_token: refreshToken })

    // 1. Ensure the channel_reach_basic_a1 job exists
    let jobId = user.reporting_job_id || null
    if (!jobId) {
      const ensured = await ensureChannelReachReportingJob(oauth2Client)
      if (!ensured.jobId) {
        return NextResponse.json(
          {
            error:
              ensured.error ||
              "Could not create YouTube Reporting API job. Ensure yt-analytics.readonly scope and YouTube Reporting API are enabled in Google Cloud.",
          },
          { status: 502 }
        )
      }
      jobId = ensured.jobId
      updateRegisteredUser(user.email || user.id, { reporting_job_id: jobId })
    }

    // 2. Download newest CSV report
    const syncRes = await syncLatestChannelReachReport(oauth2Client, jobId)
    const now = new Date().toISOString()

    if (!syncRes.ready) {
      updateRegisteredUser(user.email || user.id, { reporting_last_synced_at: now })
      return NextResponse.json({
        success: true,
        ready: false,
        jobId,
        message: syncRes.message,
      })
    }

    // 3. Enrich titles + view counts from YouTube Data API
    const topRows = syncRes.rows.sort((a, b) => b.impressions - a.impressions).slice(0, 50)
    const ids = topRows.map((r) => r.videoId).filter(Boolean)
    const metaMap = new Map<string, { title: string; views: number }>()
    if (ids.length > 0) {
      try {
        const metaRes = await fetchProtectedYouTubeApi({
          endpoint: "videos",
          params: {
            part: "snippet,statistics",
            id: ids.join(","),
            fields: "items(id,snippet/title,statistics/viewCount)",
          },
          costUnits: 1,
          ttlSeconds: 1800,
        })
        for (const item of metaRes.data?.items || []) {
          metaMap.set(String(item.id), {
            title: String(item.snippet?.title || item.id),
            views: parseInt(item.statistics?.viewCount || "0", 10),
          })
        }
      } catch {}
    }

    const enriched: StudioReachRow[] = topRows.map((r) => ({
      ...r,
      title: metaMap.get(r.videoId)?.title || r.title,
      views: metaMap.get(r.videoId)?.views || r.views,
    }))

    const classified = classifyStudioReachRows(enriched)
    updateRegisteredUser(user.email || user.id, {
      studio_reach_metrics: classified.rows as unknown as Array<Record<string, unknown>>,
      studio_reach_updated_at: now,
      reporting_last_synced_at: now,
      reporting_job_id: jobId,
    })

    return NextResponse.json({
      success: true,
      ready: true,
      jobId,
      reportDate: syncRes.reportDate,
      syncedCount: classified.rows.length,
      summary: classified.summary,
      rows: classified.rows,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed syncing YouTube Reporting API." },
      { status: 500 }
    )
  }
}
