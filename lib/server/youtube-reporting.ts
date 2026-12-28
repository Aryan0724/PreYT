import { google } from "googleapis"
import { parseReportingApiCsv, type StudioReachRow } from "@/lib/server/studio-reach-store"

const REPORT_TYPE_ID = "channel_reach_basic_a1"

/**
 * Ensures the official YouTube Reporting API bulk job exists for
 * `channel_reach_basic_a1` (video_thumbnail_impressions + video_thumbnail_impressions_ctr).
 *
 * NOTE: YouTube generates the first CSV asynchronously (~24-48h after job creation)
 * and backfills up to ~30 days prior to creation.
 */
export async function ensureChannelReachReportingJob(oauth2Client: any): Promise<{
  jobId: string | null
  reportTypeId: string
  created: boolean
  error?: string
}> {
  try {
    const reporting = google.youtubereporting({ version: "v1", auth: oauth2Client })
    const listRes = await reporting.jobs.list()
    const existing = (listRes.data.jobs || []).find((j) => j.reportTypeId === REPORT_TYPE_ID)
    if (existing?.id) {
      return { jobId: existing.id, reportTypeId: REPORT_TYPE_ID, created: false }
    }

    const createRes = await reporting.jobs.create({
      requestBody: {
        reportTypeId: REPORT_TYPE_ID,
        name: "PreYT Channel Reach (CTR & Impressions)",
      },
    })
    return {
      jobId: createRes.data.id || null,
      reportTypeId: REPORT_TYPE_ID,
      created: true,
    }
  } catch (err: any) {
    return {
      jobId: null,
      reportTypeId: REPORT_TYPE_ID,
      created: false,
      error: err?.message || "Could not create channel_reach_basic_a1 reporting job.",
    }
  }
}

/**
 * Downloads the newest available CSV report for a `channel_reach_basic_a1` job
 * and returns aggregated video-level impressions & CTR rows.
 */
export async function syncLatestChannelReachReport(
  oauth2Client: any,
  jobId: string
): Promise<{
  ready: boolean
  reportDate?: string
  rows: StudioReachRow[]
  message?: string
}> {
  const reporting = google.youtubereporting({ version: "v1", auth: oauth2Client })
  const reportsRes = await reporting.jobs.reports.list({ jobId })
  const reports = (reportsRes.data.reports || []).sort((a, b) =>
    String(b.startTime || "").localeCompare(String(a.startTime || ""))
  )

  if (reports.length === 0) {
    return {
      ready: false,
      rows: [],
      message:
        "YouTube Reporting API job is active — Google typically delivers the first CTR & Impressions CSV within 24–48 hours. Upload a Studio CSV in the meantime for instant results.",
    }
  }

  const latest = reports[0]
  const downloadUrl = latest.downloadUrl
  if (!downloadUrl) {
    return { ready: false, rows: [], message: "Latest report is missing a download URL." }
  }

  const tokenResp = await oauth2Client.getAccessToken()
  const accessToken = typeof tokenResp === "string" ? tokenResp : tokenResp?.token
  if (!accessToken) {
    throw new Error("Could not acquire Google access token to download reach report.")
  }

  const csvRes = await fetch(downloadUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!csvRes.ok) {
    throw new Error(`Failed downloading YouTube reach CSV (HTTP ${csvRes.status}).`)
  }
  const csvText = await csvRes.text()
  const rows = parseReportingApiCsv(csvText)

  return {
    ready: true,
    reportDate: latest.startTime || latest.createTime || undefined,
    rows,
  }
}
