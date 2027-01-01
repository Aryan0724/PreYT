import fs from "fs"
import path from "path"
import os from "os"
import type { CreatorIntelligenceReport } from "@/lib/creator-intelligence/types"

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const STORAGE_FILE = path.join(STORAGE_DIR, "creator_intelligence_reports.json")
const TMP_FILE = path.join(os.tmpdir(), "preyt_creator_intelligence_reports.json")

const MAX_STORED_REPORTS = 80
export const REPORT_TTL_MS = 24 * 60 * 60 * 1000 // 24h freshness

interface StoreShape {
  byId: Record<string, CreatorIntelligenceReport>
  bySlug: Record<string, string>
  byChannelId: Record<string, string>
}

let memoryStore: StoreShape | null = null
const inFlightRequests = new Map<string, Promise<CreatorIntelligenceReport>>()

function getWritablePath(): string {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }
    fs.accessSync(STORAGE_DIR, fs.constants.W_OK)
    return STORAGE_FILE
  } catch {
    return TMP_FILE
  }
}

function loadStore(): StoreShape {
  if (memoryStore) return memoryStore
  for (const p of [STORAGE_FILE, TMP_FILE]) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, "utf-8")
        if (raw.trim()) {
          const parsed = JSON.parse(raw) as StoreShape
          if (parsed && typeof parsed.byId === "object") {
            memoryStore = {
              byId: parsed.byId || {},
              bySlug: parsed.bySlug || {},
              byChannelId: parsed.byChannelId || {},
            }
            return memoryStore
          }
        }
      }
    } catch (err) {
      console.warn(`[creator-intelligence-store] Read note for ${p}:`, (err as Error)?.message)
    }
  }
  memoryStore = { byId: {}, bySlug: {}, byChannelId: {} }
  return memoryStore
}

function persistStore(store: StoreShape): void {
  memoryStore = store
  const target = getWritablePath()
  try {
    const dir = path.dirname(target)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(target, JSON.stringify(store), "utf-8")
  } catch (err) {
    console.warn("[creator-intelligence-store] Write warning:", (err as Error)?.message)
  }
}

export function normalizeReportSlug(handleOrName: string): string {
  return (handleOrName || "creator")
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "creator"
}

export function savePublicCreatorReport(report: CreatorIntelligenceReport): CreatorIntelligenceReport {
  const store = loadStore()
  store.byId[report.id] = report
  store.bySlug[report.slug.toLowerCase()] = report.id
  store.byChannelId[report.identity.channelId] = report.id

  // Bound stored reports to avoid unbounded disk/memory growth
  const ids = Object.keys(store.byId)
  if (ids.length > MAX_STORED_REPORTS) {
    const sorted = ids.sort(
      (a, b) =>
        new Date(store.byId[b].generatedAt).getTime() -
        new Date(store.byId[a].generatedAt).getTime()
    )
    const keep = new Set(sorted.slice(0, MAX_STORED_REPORTS))
    for (const oldId of ids) {
      if (!keep.has(oldId)) delete store.byId[oldId]
    }
  }

  persistStore(store)
  return report
}

export function getPublicCreatorReport(
  idOrSlug: string,
  allowStale = true
): CreatorIntelligenceReport | null {
  const clean = (idOrSlug || "").trim()
  if (!clean) return null
  const store = loadStore()

  let report = store.byId[clean]
  if (!report) {
    const mappedId =
      store.bySlug[normalizeReportSlug(clean)] ||
      store.byChannelId[clean]
    if (mappedId) report = store.byId[mappedId]
  }
  if (!report) return null

  if (!allowStale) {
    const freshUntil = new Date(report.dataFreshUntil).getTime()
    if (!Number.isFinite(freshUntil) || freshUntil <= Date.now()) {
      return null
    }
  }
  return report
}

export interface CreatorReportSummary {
  id: string
  slug: string
  handle: string
  title: string
  avatarUrl: string
  primaryNiche: string
  archetype: string
  overallScore: number
  grade: "S" | "A" | "B" | "C" | "D"
  subscriberCount: number
  medianViews: number
  topOpportunity: string
  topBottleneck: string
  generatedAt: string
  dataFreshUntil: string
  aiPowered: boolean
  confidence: "high" | "medium" | "low"
}

export function listPublicCreatorReports(): CreatorReportSummary[] {
  const store = loadStore()
  return Object.values(store.byId)
    .filter((r) => r && r.id && r.identity)
    .sort(
      (a, b) =>
        new Date(b.generatedAt || 0).getTime() - new Date(a.generatedAt || 0).getTime()
    )
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      handle: r.identity.handle,
      title: r.identity.title,
      avatarUrl: r.identity.avatarUrl || "",
      primaryNiche: r.identity.primaryNiche || "General",
      archetype: r.archetype?.name || "The Niche Specialist",
      overallScore: Number(r.scorecard?.overallScore || 0),
      grade: r.scorecard?.grade || "C",
      subscriberCount: Number(r.identity.subscriberCount || 0),
      medianViews: Number(r.identity.medianViews || 0),
      topOpportunity: r.shareCard?.topOpportunity || r.opportunities?.[0]?.title || "",
      topBottleneck: r.bottlenecks?.[0]?.title || r.shareCard?.headlineWeakness || "",
      generatedAt: r.generatedAt,
      dataFreshUntil: r.dataFreshUntil,
      aiPowered: Boolean(r.aiPowered),
      confidence: r.confidence || "medium",
    }))
}

export function deletePublicCreatorReport(id: string): boolean {
  const clean = (id || "").trim()
  if (!clean) return false
  const store = loadStore()
  const existing = store.byId[clean]
  if (!existing) return false

  delete store.byId[clean]
  if (store.bySlug[existing.slug?.toLowerCase()] === clean) {
    delete store.bySlug[existing.slug.toLowerCase()]
  }
  if (store.byChannelId[existing.identity?.channelId] === clean) {
    delete store.byChannelId[existing.identity.channelId]
  }
  persistStore(store)
  return true
}

export function getInFlightAnalysis(key: string): Promise<CreatorIntelligenceReport> | undefined {
  return inFlightRequests.get(key)
}

export function setInFlightAnalysis(key: string, promise: Promise<CreatorIntelligenceReport>): void {
  inFlightRequests.set(key, promise)
  promise.finally(() => {
    inFlightRequests.delete(key)
  })
}
