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
export type FeedbackStorageBackend = "supabase" | "local_ephemeral"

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
const SUPABASE_TABLE = "dashboard_feedback"

let memoryFeedback: DashboardFeedbackEntry[] | null = null

function getSupabaseConfig(): { url: string; serviceKey: string } | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "")
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim()
  if (!url || !serviceKey || !/^https?:\/\//i.test(url)) return null
  return { url, serviceKey }
}

async function supabaseRequest<T>(
  queryPath: string,
  init: RequestInit = {}
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig()
  if (!cfg) return { ok: false, error: "Supabase not configured" }

  const headers: Record<string, string> = {
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4500)
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${SUPABASE_TABLE}${queryPath}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!res.ok) {
      const msg = await res.text().catch(() => "")
      return {
        ok: false,
        error: `Supabase ${res.status}: ${msg.slice(0, 140)}`,
      }
    }
    if (res.status === 204) return { ok: true, data: null as T }
    const text = await res.text()
    const data = text ? (JSON.parse(text) as T) : (null as T)
    return { ok: true, data }
  } catch (err) {
    clearTimeout(timer)
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Supabase request failed",
    }
  }
}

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

function toRow(entry: DashboardFeedbackEntry) {
  return {
    id: entry.id,
    placement: entry.placement,
    sentiment: entry.sentiment,
    reasons: entry.reasons || [],
    message: entry.message || "",
    contact_opt_in: Boolean(entry.contact_opt_in),
    contact_email: entry.contact_email ?? null,
    channel_handle: entry.channel_handle ?? null,
    author_name: entry.author_name ?? null,
    user_id: entry.user_id ?? null,
    page_path: entry.page_path ?? null,
    context_label: entry.context_label ?? null,
    ip_address: entry.ip_address ?? null,
    country: entry.country ?? null,
    status: entry.status,
    admin_notes: entry.admin_notes ?? null,
    email_delivered: Boolean(entry.email_delivered),
    email_provider: entry.email_provider ?? null,
    created_at: entry.created_at,
    updated_at: entry.updated_at,
  }
}

function fromRow(row: Record<string, any>): DashboardFeedbackEntry {
  return {
    id: String(row.id),
    placement: row.placement as FeedbackPlacement,
    sentiment: row.sentiment as FeedbackSentiment,
    reasons: Array.isArray(row.reasons) ? row.reasons.map(String) : [],
    message: String(row.message || ""),
    contact_opt_in: Boolean(row.contact_opt_in),
    ...(row.contact_email ? { contact_email: String(row.contact_email) } : {}),
    ...(row.channel_handle ? { channel_handle: String(row.channel_handle) } : {}),
    ...(row.author_name ? { author_name: String(row.author_name) } : {}),
    ...(row.user_id ? { user_id: String(row.user_id) } : {}),
    ...(row.page_path ? { page_path: String(row.page_path) } : {}),
    ...(row.context_label ? { context_label: String(row.context_label) } : {}),
    ...(row.ip_address ? { ip_address: String(row.ip_address) } : {}),
    ...(row.country ? { country: String(row.country) } : {}),
    status: (["new", "reviewed", "resolved"].includes(row.status)
      ? row.status
      : "new") as FeedbackStatus,
    ...(row.admin_notes !== null && row.admin_notes !== undefined
      ? { admin_notes: String(row.admin_notes) }
      : {}),
    email_delivered: Boolean(row.email_delivered),
    ...(row.email_provider ? { email_provider: String(row.email_provider) } : {}),
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: String(row.updated_at || row.created_at || new Date().toISOString()),
  }
}

export async function getAllFeedbackAsync(): Promise<{
  items: DashboardFeedbackEntry[]
  backend: FeedbackStorageBackend
}> {
  const res = await supabaseRequest<Record<string, any>[]>(
    "?select=*&order=created_at.desc&limit=500"
  )
  if (res.ok && Array.isArray(res.data)) {
    const items = res.data.map(fromRow)
    memoryFeedback = items
    return { items, backend: "supabase" }
  }
  if (getSupabaseConfig()) {
    console.warn("[FeedbackStore] Supabase read fallback:", res.ok ? "bad data" : res.error)
  }
  return { items: getAllFeedback(), backend: "local_ephemeral" }
}

export async function addFeedbackEntryAsync(
  entry: DashboardFeedbackEntry
): Promise<{
  entry: DashboardFeedbackEntry
  backend: FeedbackStorageBackend
}> {
  // Always update local cache/file too so same-instance reads stay immediate
  addFeedbackEntry(entry)

  const res = await supabaseRequest<Record<string, any>[]>("", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(toRow(entry)),
  })
  if (res.ok) {
    const saved = Array.isArray(res.data) && res.data[0] ? fromRow(res.data[0]) : entry
    return { entry: saved, backend: "supabase" }
  }
  if (getSupabaseConfig()) {
    console.warn("[FeedbackStore] Supabase write fallback:", res.error)
  }
  return { entry, backend: "local_ephemeral" }
}

export async function updateFeedbackEntryAsync(
  id: string,
  updates: {
    status?: FeedbackStatus
    admin_notes?: string
    email_delivered?: boolean
    email_provider?: string
  }
): Promise<{
  entry: DashboardFeedbackEntry | null
  backend: FeedbackStorageBackend
}> {
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (updates.status && ["new", "reviewed", "resolved"].includes(updates.status)) {
    patch.status = updates.status
  }
  if (updates.admin_notes !== undefined) {
    patch.admin_notes = updates.admin_notes
  }
  if (updates.email_delivered !== undefined) {
    patch.email_delivered = updates.email_delivered
  }
  if (updates.email_provider !== undefined) {
    patch.email_provider = updates.email_provider
  }

  const res = await supabaseRequest<Record<string, any>[]>(
    `?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  )
  updateFeedbackEntry(id, updates)

  if (res.ok && Array.isArray(res.data) && res.data[0]) {
    return { entry: fromRow(res.data[0]), backend: "supabase" }
  }
  if (res.ok && Array.isArray(res.data) && res.data.length === 0) {
    return { entry: null, backend: "supabase" }
  }
  return { entry: getAllFeedback().find((f) => f.id === id) || null, backend: "local_ephemeral" }
}

export async function deleteFeedbackByIdAsync(id: string): Promise<FeedbackStorageBackend> {
  deleteFeedbackById(id)
  const res = await supabaseRequest<null>(`?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
  return res.ok ? "supabase" : "local_ephemeral"
}

export async function clearAllFeedbackAsync(): Promise<FeedbackStorageBackend> {
  saveAllFeedback([])
  const res = await supabaseRequest<null>("?id=neq.__none__", {
    method: "DELETE",
  })
  return res.ok ? "supabase" : "local_ephemeral"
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
    .slice(0, 6)
    .map(([label, count]) => ({ label, count }))

  return {
    total: items.length,
    new_count: items.filter((i) => i.status === "new").length,
    reviewed_count: items.filter((i) => i.status === "reviewed").length,
    resolved_count: items.filter((i) => i.status === "resolved").length,
    contactable_count: items.filter(
      (i) => i.contact_opt_in && Boolean(i.contact_email || i.channel_handle)
    ).length,
    top_reasons: topReasons,
    by_placement: placementCounts,
  }
}
