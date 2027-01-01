import fs from "fs"
import os from "os"
import path from "path"

export type FeedbackPlacement =
  | "topbar_quick"
  | "overview_pulse"
  | "analysis_verdict"
  | "discover_hub"
  | "channel_calibration"

export type FeedbackSentiment = "helpful" | "mixed" | "needs_work" | "idea"
export type FeedbackStatus = "new" | "reviewed" | "resolved"

export interface DashboardFeedbackEntry {
  id: string
  placement: FeedbackPlacement
  sentiment: FeedbackSentiment
  reasons: string[]
  message: string
  contact_opt_in: boolean
  contact_email?: string
  channel_handle?: string
  author_name?: string
  user_id?: string
  page_path?: string
  context_label?: string
  ip_address?: string
  country?: string
  status: FeedbackStatus
  admin_notes?: string
  email_delivered: boolean
  email_provider?: string
  created_at: string
  updated_at: string
}

const LOCAL_STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const LOCAL_FEEDBACK_FILE = path.join(LOCAL_STORAGE_DIR, "creator_feedback.json")
const TMP_FEEDBACK_FILE = path.join(os.tmpdir(), "preyt_creator_feedback.json")

let memoryFeedback: DashboardFeedbackEntry[] | null = null

function getWritableFilePath(): string {
  try {
    if (!fs.existsSync(LOCAL_STORAGE_DIR)) {
      fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true })
    }
    fs.accessSync(LOCAL_STORAGE_DIR, fs.constants.W_OK)
    return LOCAL_FEEDBACK_FILE
  } catch {
    return TMP_FEEDBACK_FILE
  }
}

export function getAllFeedback(): DashboardFeedbackEntry[] {
  if (memoryFeedback !== null) {
    return memoryFeedback
  }

  for (const filePath of [LOCAL_FEEDBACK_FILE, TMP_FEEDBACK_FILE]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8")
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          memoryFeedback = parsed
          return parsed
        }
      }
    } catch {
      // Try next storage location
    }
  }

  memoryFeedback = []
  return memoryFeedback
}

export function saveAllFeedback(items: DashboardFeedbackEntry[]): boolean {
  memoryFeedback = items
  const targetPath = getWritableFilePath()

  try {
    const dir = path.dirname(targetPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(targetPath, JSON.stringify(items, null, 2), "utf-8")
  } catch (err: any) {
    console.warn(`[FeedbackStore] Failed writing to ${targetPath}:`, err?.message)
  }

  try {
    if (targetPath !== TMP_FEEDBACK_FILE) {
      fs.writeFileSync(TMP_FEEDBACK_FILE, JSON.stringify(items, null, 2), "utf-8")
    }
  } catch {
    // Non-fatal backup write failure
  }

  return true
}

export function addFeedbackEntry(entry: DashboardFeedbackEntry): DashboardFeedbackEntry {
  const items = getAllFeedback()
  const next = [entry, ...items].slice(0, 1000)
  saveAllFeedback(next)
  return entry
}

export function updateFeedbackEntry(
  id: string,
  updates: {
    status?: FeedbackStatus
    admin_notes?: string
    email_delivered?: boolean
    email_provider?: string
  }
): DashboardFeedbackEntry | null {
  const items = getAllFeedback()
  const target = items.find((item) => item.id === id)
  if (!target) return null

  if (updates.status && ["new", "reviewed", "resolved"].includes(updates.status)) {
    target.status = updates.status
  }
  if (updates.admin_notes !== undefined) {
    target.admin_notes = updates.admin_notes
  }
  if (updates.email_delivered !== undefined) {
    target.email_delivered = updates.email_delivered
  }
  if (updates.email_provider !== undefined) {
    target.email_provider = updates.email_provider
  }
  target.updated_at = new Date().toISOString()

  saveAllFeedback(items)
  return target
}

export function deleteFeedbackById(id: string): boolean {
  const items = getAllFeedback()
  saveAllFeedback(items.filter((item) => item.id !== id))
  return true
}

export function getFeedbackSummary(items: DashboardFeedbackEntry[]) {
  const reasonCounts: Record<string, number> = {}
  const placementCounts: Record<string, number> = {}

  for (const item of items) {
    placementCounts[item.placement] = (placementCounts[item.placement] || 0) + 1
    for (const reason of item.reasons || []) {
      reasonCounts[reason] = (reasonCounts[reason] || 0) + 1
    }
  }

  const topReasons = Object.entries(reasonCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, count]) => ({ label, count }))

  return {
    total: items.length,
    new_count: items.filter((i) => i.status === "new").length,
    helpful_count: items.filter((i) => i.sentiment === "helpful").length,
    needs_work_count: items.filter((i) => i.sentiment === "needs_work" || i.sentiment === "mixed").length,
    contact_opt_in_count: items.filter((i) => i.contact_opt_in && Boolean(i.contact_email || i.channel_handle)).length,
    top_reasons: topReasons,
    placement_counts: placementCounts,
  }
}
