import crypto from "crypto"
import { getRuntimeSigningSecret } from "@/lib/server/token-crypto"

export type ReachQuadrant =
  | "packaging_fix"
  | "distribution_or_hook"
  | "clickbait_mismatch"
  | "topic_pivot"
  | "winner"

export interface StudioReachRow {
  videoId: string
  title: string
  publishedAt?: string
  date?: string
  impressions: number
  ctr: number // percentage e.g. 5.4 for 5.4%
  views: number
  watchTimeHours?: number
  avgViewDurationSec?: number
  source: "csv" | "reporting_api"
  quadrant?: ReachQuadrant
  prescription?: {
    diagnosis: string
    action: string
    rewrittenTitle?: string
    thumbText?: string
  } | null
}

// ---------------------------------------------------------------------------
// AES-256-GCM Token Encryption for stored Google OAuth refresh tokens
// ---------------------------------------------------------------------------
function deriveAesKey(): Buffer {
  const secret = process.env.OAUTH_TOKEN_ENCRYPTION_KEY?.trim() || getRuntimeSigningSecret()
  return crypto.createHash("sha256").update(secret).digest()
}

export function encryptOAuthToken(plaintext: string): string {
  const key = deriveAesKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv)
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString("base64")}.${tag.toString("base64")}.${enc.toString("base64")}`
}

export function decryptOAuthToken(ciphertext: string): string | null {
  try {
    const parts = ciphertext.split(".")
    if (parts.length !== 3) return null
    const [ivB64, tagB64, dataB64] = parts
    const key = deriveAesKey()
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"))
    decipher.setAuthTag(Buffer.from(tagB64, "base64"))
    const dec = Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()])
    return dec.toString("utf8")
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// RFC-4180 CSV Parser (handles quoted fields, commas inside titles, CRLF)
// ---------------------------------------------------------------------------
function parseCsvLines(csvText: string): string[][] {
  const rows: string[][] = []
  let current: string[] = []
  let field = ""
  let inQuotes = false
  const text = csvText.replace(/^\uFEFF/, "")

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ",") {
      current.push(field)
      field = ""
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      if (ch === "\r") i++
      current.push(field)
      if (current.some((c) => c.trim().length > 0)) rows.push(current)
      current = []
      field = ""
    } else {
      field += ch
    }
  }
  current.push(field)
  if (current.some((c) => c.trim().length > 0)) rows.push(current)
  return rows
}

function parseNumber(val?: string): number {
  if (!val) return 0
  const cleaned = val.replace(/[%,$\s]/g, "").replace(/,/g, "")
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : 0
}

function parseDurationToSeconds(val?: string): number {
  if (!val) return 0
  const s = val.trim()
  if (/^\d+$/.test(s)) return Number(s)
  const parts = s.split(":").map((p) => Number(p))
  if (parts.some((p) => !Number.isFinite(p))) return 0
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

/**
 * Parses YouTube Studio Analytics -> Content -> Export ("Table data.csv").
 */
export function parseYouTubeStudioCsv(csvText: string): StudioReachRow[] {
  const table = parseCsvLines(csvText)
  if (table.length < 2) return []

  const headers = table[0].map((h) => h.trim().toLowerCase())
  const col = (...candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h.includes(c)))

  const idIdx = col("content", "video id", "video_id")
  const titleIdx = col("video title", "title")
  const pubIdx = col("video publish time", "publish", "date")
  const viewsIdx = col("views")
  const watchIdx = col("watch time")
  const avdIdx = col("average view duration")
  const imprIdx = col("impressions")
  // Make sure we don't accidentally match plain "impressions" column for CTR
  const ctrIdx = headers.findIndex(
    (h) => h.includes("click-through rate") || h.includes("ctr")
  )
  const pureImprIdx = headers.findIndex(
    (h) => h.includes("impression") && !h.includes("click-through") && !h.includes("ctr")
  )

  const resolvedImprIdx = pureImprIdx !== -1 ? pureImprIdx : imprIdx
  if (resolvedImprIdx === -1 && ctrIdx === -1) return []

  const results: StudioReachRow[] = []
  for (let i = 1; i < table.length; i++) {
    const r = table[i]
    const rawId = idIdx !== -1 ? (r[idIdx] || "").trim() : ""
    const rawTitle = titleIdx !== -1 ? (r[titleIdx] || "").trim() : ""
    // Skip YouTube Studio's "Total" summary row
    if (rawId.toLowerCase() === "total" || rawTitle.toLowerCase() === "total") continue
    if (!rawId && !rawTitle) continue

    const impressions = resolvedImprIdx !== -1 ? Math.round(parseNumber(r[resolvedImprIdx])) : 0
    const rawCtr = ctrIdx !== -1 ? parseNumber(r[ctrIdx]) : 0
    // Reporting exports sometimes express CTR as 0.054 instead of 5.4
    const ctr = rawCtr > 0 && rawCtr <= 1 ? Math.round(rawCtr * 10000) / 100 : Math.round(rawCtr * 100) / 100
    const views = viewsIdx !== -1 ? Math.round(parseNumber(r[viewsIdx])) : 0

    if (impressions <= 0 && ctr <= 0 && views <= 0) continue

    results.push({
      videoId: rawId || `csv_${i}`,
      title: rawTitle || rawId || `Video ${i}`,
      publishedAt: pubIdx !== -1 ? (r[pubIdx] || "").trim() : undefined,
      impressions,
      ctr,
      views,
      watchTimeHours: watchIdx !== -1 ? Math.round(parseNumber(r[watchIdx]) * 100) / 100 : undefined,
      avgViewDurationSec: avdIdx !== -1 ? parseDurationToSeconds(r[avdIdx]) : undefined,
      source: "csv",
    })
  }
  return results
}

/**
 * Parses YouTube Reporting API channel_reach_basic_a1 CSV report and aggregates by video_id.
 */
export function parseReportingApiCsv(csvText: string): StudioReachRow[] {
  const table = parseCsvLines(csvText)
  if (table.length < 2) return []

  const headers = table[0].map((h) => h.trim().toLowerCase())
  const dateIdx = headers.indexOf("date")
  const videoIdx = headers.indexOf("video_id")
  const imprIdx = headers.indexOf("video_thumbnail_impressions")
  const ctrIdx = headers.indexOf("video_thumbnail_impressions_ctr")

  if (videoIdx === -1 || (imprIdx === -1 && ctrIdx === -1)) return []

  const agg = new Map<
    string,
    { impressions: number; weightedCtrSum: number; latestDate: string }
  >()

  for (let i = 1; i < table.length; i++) {
    const r = table[i]
    const videoId = (r[videoIdx] || "").trim()
    if (!videoId) continue
    const impr = imprIdx !== -1 ? Math.max(0, parseNumber(r[imprIdx])) : 0
    const rawCtr = ctrIdx !== -1 ? Math.max(0, parseNumber(r[ctrIdx])) : 0
    const ctrPct = rawCtr > 0 && rawCtr <= 1 ? rawCtr * 100 : rawCtr
    const date = dateIdx !== -1 ? (r[dateIdx] || "").trim() : ""

    const cur = agg.get(videoId) || { impressions: 0, weightedCtrSum: 0, latestDate: "" }
    cur.impressions += impr
    cur.weightedCtrSum += ctrPct * (impr || 1)
    if (date > cur.latestDate) cur.latestDate = date
    agg.set(videoId, cur)
  }

  return Array.from(agg.entries()).map(([videoId, v]) => ({
    videoId,
    title: videoId,
    date: v.latestDate,
    impressions: Math.round(v.impressions),
    ctr: Math.round((v.weightedCtrSum / Math.max(1, v.impressions)) * 100) / 100,
    views: 0,
    source: "reporting_api",
  }))
}

function median(values: number[]): number {
  const valid = values.filter((n) => n > 0).sort((a, b) => a - b)
  if (valid.length === 0) return 0
  const mid = Math.floor(valid.length / 2)
  return valid.length % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid]
}

export function classifyStudioReachRows(rows: StudioReachRow[]): {
  rows: StudioReachRow[]
  summary: {
    totalVideos: number
    totalImpressions: number
    medianImpressions: number
    medianCtr: number
    avgCtrWeighted: number
    medianAvdSec: number
    counts: Record<ReachQuadrant, number>
  }
} {
  const medianImpr = median(rows.map((r) => r.impressions))
  const medianCtr = median(rows.map((r) => r.ctr)) || 4.5
  const medianAvd = median(rows.map((r) => r.avgViewDurationSec || 0))
  const totalImpr = rows.reduce((s, r) => s + r.impressions, 0)
  const weightedCtr =
    totalImpr > 0
      ? Math.round((rows.reduce((s, r) => s + r.ctr * r.impressions, 0) / totalImpr) * 100) / 100
      : 0

  const counts: Record<ReachQuadrant, number> = {
    packaging_fix: 0,
    distribution_or_hook: 0,
    clickbait_mismatch: 0,
    topic_pivot: 0,
    winner: 0,
  }

  const classified = rows.map((row) => {
    const highImpr = row.impressions >= medianImpr
    const highCtr = row.ctr >= medianCtr
    const hasAvd = Boolean(row.avgViewDurationSec && medianAvd > 0)
    const lowAvd = hasAvd && (row.avgViewDurationSec || 0) < medianAvd * 0.78

    let quadrant: ReachQuadrant
    if (highCtr && lowAvd) {
      quadrant = "clickbait_mismatch"
    } else if (highImpr && highCtr) {
      quadrant = "winner"
    } else if (highImpr && !highCtr) {
      quadrant = "packaging_fix"
    } else if (!highImpr && highCtr) {
      quadrant = "distribution_or_hook"
    } else {
      quadrant = "topic_pivot"
    }

    counts[quadrant]++
    return { ...row, quadrant }
  })

  return {
    rows: classified,
    summary: {
      totalVideos: classified.length,
      totalImpressions: totalImpr,
      medianImpressions: Math.round(medianImpr),
      medianCtr: Math.round(medianCtr * 100) / 100,
      avgCtrWeighted: weightedCtr,
      medianAvdSec: Math.round(medianAvd),
      counts,
    },
  }
}
