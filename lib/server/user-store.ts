import crypto from "crypto"
import fs from "fs"
import path from "path"
import os from "os"
import {
  getBackendBaseUrl,
  getBackendHeaders,
  isBackendCircuitOpen,
  markBackendUnreachable,
} from "@/lib/backend-config"
import { getAllVisitorEvents } from "@/lib/server/visitor-store"

export type PlanTier = "free" | "pro" | "pro_max" | "agency"

export interface TrackedCompetitorRecord {
  handle: string
  title: string
  id?: string
  avatarUrl?: string
  subscriberCount?: number
  added_at: string
}

export interface SavedAngleRecord {
  id: string
  title: string
  thumbText?: string
  hook10s?: string
  sourceTitle?: string
  sourceChannel?: string
  sourceVideoId?: string
  sourceThumbUrl?: string
  outlierRatio?: number
  niche: string
  folder?: string
  status?: "idea" | "scripted" | "audited" | "published" | "winner"
  notes?: string
  savedAt: string
}

export interface RegisteredUserRecord {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  google_id?: string
  ip_address?: string
  country?: string
  auth_provider?: string
  plan_tier?: PlanTier
  subscription_status?: "active" | "past_due" | "canceled"
  sub_credits?: number
  purchased_credits?: number
  credits_cycle_month?: string
  tracked_competitors?: TrackedCompetitorRecord[]
  saved_angles?: SavedAngleRecord[]
  studio_reach_metrics?: Array<Record<string, unknown>>
  studio_reach_updated_at?: string
  reporting_job_id?: string
  reporting_last_synced_at?: string
  google_refresh_token_enc?: string
  password_hash?: string
  is_verified?: boolean
  is_new?: boolean
  admin_notes?: string
  created_at: string
  last_login_at: string
  connected_channel?: {
    id?: string
    name: string
    handle: string
    description?: string
    subscribers?: number
    views?: number
    videos?: number
    avatar?: string
    uploadsPlaylistId?: string
    country?: string
  } | null
  connected_channels?: Array<{
    id: string
    handle: string
    name: string
  }>
}

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const STORAGE_FILE = path.join(STORAGE_DIR, "registered_users.json")
const TMP_STORAGE_FILE = path.join(os.tmpdir(), "preyt_registered_users.json")
const DELETED_STORAGE_FILE = path.join(STORAGE_DIR, "deleted_users.json")
const TMP_DELETED_STORAGE_FILE = path.join(os.tmpdir(), "preyt_deleted_users.json")

// Multi-tier memory cache to survive serverless invocations
let memoryUsers: RegisteredUserRecord[] | null = null

function readDeletedEmails(): Set<string> {
  const deleted = new Set<string>(["qa.studio.verifier@preyt.local"])
  for (const filePath of [DELETED_STORAGE_FILE, TMP_DELETED_STORAGE_FILE]) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
        if (Array.isArray(parsed)) {
          for (const email of parsed) {
            if (typeof email === "string" && email.trim()) {
              deleted.add(email.toLowerCase().trim())
            }
          }
        }
      }
    } catch {}
  }
  return deleted
}

function persistDeletedEmails(emails: Set<string>): void {
  const list = Array.from(emails)
  for (const filePath of [DELETED_STORAGE_FILE, TMP_DELETED_STORAGE_FILE]) {
    try {
      const dir = path.dirname(filePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf-8")
    } catch {}
  }
}

function getWritableFilePath(): string {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }
    fs.accessSync(STORAGE_DIR, fs.constants.W_OK)
    return STORAGE_FILE
  } catch {
    return TMP_STORAGE_FILE
  }
}

function writeJsonFileAtomic(filePath: string, payload: string): void {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  const tmpFile = `${filePath}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`
  fs.writeFileSync(tmpFile, payload, "utf-8")
  fs.renameSync(tmpFile, filePath)
}

function persistUsers(users: RegisteredUserRecord[]): void {
  const snapshot = [...users]
  memoryUsers = snapshot
  const serialized = JSON.stringify(snapshot, null, 2)
  const targetPath = getWritableFilePath()
  try {
    writeJsonFileAtomic(targetPath, serialized)
  } catch (err: any) {
    console.warn("[User Registry] Persistent write error:", err?.message)
  }

  // Backup to /tmp if target is local file
  try {
    if (targetPath !== TMP_STORAGE_FILE) {
      writeJsonFileAtomic(TMP_STORAGE_FILE, serialized)
    }
  } catch {}
}

// Known users backfill to guarantee zero data loss
const SEED_USERS: RegisteredUserRecord[] = [
  {
    id: "usr_pk_remarkable_thoughts",
    email: "remarkablethoughts.media@gmail.com",
    full_name: "Remarkable Thoughts",
    avatar_url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
    google_id: "gid_pk_1793542021",
    ip_address: "37.111.158.250",
    country: "PK",
    auth_provider: "google",
    created_at: "2026-11-01T14:30:27Z",
    last_login_at: "2026-11-01T14:30:27Z",
    connected_channel: {
      name: "Remarkable Thoughts",
      handle: "@RemarkableThoughts",
      subscribers: 12400,
      views: 380000,
      videos: 42
    }
  },
  {
    id: "usr_g_aryan_tiwari",
    email: "aryantiwari0724@gmail.com",
    full_name: "Aryan Tiwari",
    avatar_url: "",
    ip_address: "223.233.76.92",
    country: "IN",
    auth_provider: "google",
    created_at: "2026-10-31T21:59:28Z",
    last_login_at: "2026-11-01T14:40:13Z"
  },
  {
    id: "usr_g_robert_darin",
    email: "rapmd73@gmail.com",
    full_name: "Robert Darin",
    avatar_url: "",
    ip_address: "72.213.9.162",
    country: "US",
    auth_provider: "google",
    created_at: "2026-11-01T01:08:31Z",
    last_login_at: "2026-11-01T01:08:34Z"
  },
  {
    id: "usr_g_newshound",
    email: "newshoundai2038@gmail.com",
    full_name: "Robert Darin",
    avatar_url: "",
    ip_address: "72.213.9.162",
    country: "US",
    auth_provider: "google",
    created_at: "2026-11-01T01:12:23Z",
    last_login_at: "2026-11-01T01:12:23Z"
  },
  {
    id: "0f0d962c9b1b47a185c7e5e8a7b5ab3f",
    email: "admin@preyt.com",
    full_name: "Admin Creator",
    avatar_url: "",
    ip_address: "127.0.0.1",
    country: "IN",
    auth_provider: "credentials",
    created_at: "2026-10-30T06:17:37Z",
    last_login_at: "2026-10-30T06:17:37Z"
  },
  {
    id: "4ce7ec8e1bc1441698493dd8ce4ccddb",
    email: "liveuser@integralgroups.in",
    full_name: "Creator",
    avatar_url: "",
    ip_address: "34.238.192.57",
    country: "IN",
    auth_provider: "credentials",
    created_at: "2026-10-30T10:18:46Z",
    last_login_at: "2026-10-30T10:18:46Z"
  },
  {
    id: "a1831eea266f406f910d388f44c116db",
    email: "creator@preyt.com",
    full_name: "Test Creator",
    avatar_url: "",
    ip_address: "127.0.0.1",
    country: "IN",
    auth_provider: "credentials",
    created_at: "2026-10-30T11:51:04Z",
    last_login_at: "2026-10-30T11:51:04Z"
  },
  {
    id: "959ceca2b8c347c2a28e1c19377885ad",
    email: "awesomecreator@preyt.com",
    full_name: "Awesome Creator",
    avatar_url: "",
    ip_address: "127.0.0.1",
    country: "IN",
    auth_provider: "credentials",
    created_at: "2026-10-30T11:59:34Z",
    last_login_at: "2026-10-30T11:59:34Z"
  }
]

function ensureStorageDir(): void {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }
  } catch (err) {
    // Non-fatal if read-only filesystem (e.g. edge lambdas)
  }
}

export function getAllRegisteredUsers(): RegisteredUserRecord[] {
  if (memoryUsers !== null && memoryUsers.length > 0) {
    return memoryUsers
  }

  ensureStorageDir()
  let fileUsers: RegisteredUserRecord[] = []

  const pathsToTry = [STORAGE_FILE, TMP_STORAGE_FILE]
  for (const filePath of pathsToTry) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8")
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) {
          fileUsers = parsed
          break
        }
      }
    } catch (e) {
      // Continue to next path
    }
  }

  // Merge seed users with file users, keyed by email
  const userMap = new Map<string, RegisteredUserRecord>()
  for (const u of SEED_USERS) {
    userMap.set(u.email.toLowerCase(), u)
  }
  for (const u of fileUsers) {
    const existing = userMap.get(u.email.toLowerCase())
    userMap.set(u.email.toLowerCase(), { ...existing, ...u })
  }

  // Cross-reference visitor telemetry events for zero-loss recovery of authenticated users
  try {
    const visitorEvents = getAllVisitorEvents()
    for (const v of visitorEvents) {
      if (v.user_email && v.user_email.trim() && v.user_email.includes("@")) {
        const cleanEmail = v.user_email.toLowerCase().trim()
        if (!userMap.has(cleanEmail)) {
          userMap.set(cleanEmail, {
            id: `usr_v_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`,
            email: cleanEmail,
            full_name: v.user_name || cleanEmail.split("@")[0],
            ip_address: v.ip_address,
            country: v.country || "Unknown",
            auth_provider: v.referrer?.includes("google") ? "google" : "email",
            created_at: v.created_at,
            last_login_at: v.created_at,
            connected_channel: null
          })
        }
      }
    }
  } catch (err: any) {
    // Non-fatal
  }

  const deletedEmails = readDeletedEmails()
  const merged = Array.from(userMap.values())
    .filter((u) => !deletedEmails.has(u.email.toLowerCase().trim()))
    .map((u) => ({
      ...u,
      plan_tier: u.plan_tier || "free",
      is_verified: Boolean(u.is_verified || u.auth_provider === "google"),
    }))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  memoryUsers = merged
  return merged
}

function normalizeConnectedChannel(
  raw: any
): RegisteredUserRecord["connected_channel"] {
  if (!raw || typeof raw !== "object") return null
  const handle = String(raw.handle || "").trim()
  const name = String(raw.title || raw.name || handle || "YouTube Channel").trim()
  if (!handle && !raw.id && !name) return null
  return {
    id: raw.id ? String(raw.id) : undefined,
    name,
    handle,
    description: typeof raw.description === "string" ? raw.description : undefined,
    subscribers: Number(raw.subscriberCount ?? raw.subscribers ?? 0) || 0,
    views: Number(raw.totalViews ?? raw.views ?? 0) || 0,
    videos: Number(raw.videoCount ?? raw.videos ?? 0) || 0,
    avatar: String(raw.avatarUrl || raw.avatar || ""),
    uploadsPlaylistId: raw.uploadsPlaylistId ? String(raw.uploadsPlaylistId) : undefined,
    country: raw.country ? String(raw.country) : undefined,
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex")
  const derived = crypto.scryptSync(password, salt, 64).toString("hex")
  return `scrypt:${salt}:${derived}`
}

export function verifyPasswordHash(password: string, stored?: string | null): boolean {
  if (!password || !stored || typeof stored !== "string") return false
  const parts = stored.split(":")
  if (parts.length !== 3 || parts[0] !== "scrypt") return false
  const [, salt, expectedHex] = parts
  if (!salt || !expectedHex) return false
  try {
    const derivedBuf = crypto.scryptSync(password, salt, 64)
    const expectedBuf = Buffer.from(expectedHex, "hex")
    if (derivedBuf.length !== expectedBuf.length) return false
    return crypto.timingSafeEqual(derivedBuf, expectedBuf)
  } catch {
    return false
  }
}

export async function recordUserSignup(params: {
  id?: string
  email: string
  full_name?: string
  avatar_url?: string
  google_id?: string
  ip_address?: string
  country?: string
  auth_provider?: string
  password_hash?: string
  connected_channel?: any
}): Promise<RegisteredUserRecord> {
  const cleanEmail = params.email.toLowerCase().trim()
  const now = new Date().toISOString()

  const existingUsers = [...getAllRegisteredUsers()]
  const existingIdx = existingUsers.findIndex(u => u.email.toLowerCase() === cleanEmail)
  const normalizedChannel = normalizeConnectedChannel(params.connected_channel)

  let record: RegisteredUserRecord

  if (existingIdx >= 0) {
    const existing = existingUsers[existingIdx]
    record = {
      ...existing,
      full_name: params.full_name || existing.full_name,
      avatar_url: params.avatar_url || existing.avatar_url,
      google_id: existing.google_id || params.google_id || undefined,
      ip_address: params.ip_address || existing.ip_address,
      country: params.country || existing.country,
      password_hash: params.password_hash || existing.password_hash,
      last_login_at: now,
      connected_channel: normalizedChannel || existing.connected_channel
    }
    existingUsers[existingIdx] = record
  } else {
    record = {
      id: params.id || `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      email: cleanEmail,
      full_name: params.full_name || cleanEmail.split("@")[0],
      avatar_url: params.avatar_url || "",
      google_id: params.google_id || undefined,
      ip_address: params.ip_address || "127.0.0.1",
      country: params.country || "Unknown",
      auth_provider: params.auth_provider || "email",
      password_hash: params.password_hash,
      plan_tier: "free",
      sub_credits: 150,
      purchased_credits: 0,
      credits_cycle_month: now.slice(0, 7),
      created_at: now,
      last_login_at: now,
      connected_channel: normalizedChannel
    }
    existingUsers.unshift(record)
  }

  // 1. Write to multi-tier persistent store
persistUsers(existingUsers)

  // 2. Non-blocking sync to Python backend database (never stall auth responses)
  if (!isBackendCircuitOpen()) {
    try {
      const backendUrl = getBackendBaseUrl()
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 1000)

      void fetch(`${backendUrl}/admin/sync-user`, {
        method: "POST",
        headers: getBackendHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          user_id: record.id,
          email: record.email,
          full_name: record.full_name,
          avatar_url: record.avatar_url,
          google_id: record.google_id,
          ip_address: record.ip_address,
          youtube_channel: params.connected_channel
        }),
        signal: controller.signal
      })
        .catch(err => {
          markBackendUnreachable()
          console.warn("[User Registry] Python backend sync warning:", err?.message)
        })
        .finally(() => {
          clearTimeout(timer)
        })
    } catch (err: any) {
      // Non-blocking for client response
    }
  }

  return { ...record, is_new: existingIdx < 0 }
}

export async function purgeUserChannel(userEmailOrId: string): Promise<boolean> {
  const clean = userEmailOrId.toLowerCase().trim()
  const users = getAllRegisteredUsers()
  const target = users.find(u => u.email.toLowerCase() === clean || u.id === clean)

  if (!target) return false

  target.connected_channel = null
  target.last_login_at = new Date().toISOString()

  // 1. Write to multi-tier persistent store
persistUsers(users)

  // 2. Also forward purge to Python backend database
  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    await fetch(`${backendUrl}/admin/sync-user`, {
      method: "POST",
      headers: getBackendHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        user_id: target.id,
        email: target.email,
        full_name: target.full_name,
        youtube_channel: null
      }),
      signal: controller.signal
    }).catch(() => {})
    clearTimeout(timer)
  } catch {}

  return true
}

export function findRegisteredUser(userEmailOrId?: string | null): RegisteredUserRecord | null {
  if (!userEmailOrId) return null
  const clean = userEmailOrId.toLowerCase().trim()
  if (!clean) return null
  const users = getAllRegisteredUsers()
  return (
    users.find(
      (u) => u.email.toLowerCase() === clean || u.id.toLowerCase() === clean
    ) || null
  )
}

export function updateRegisteredUser(
  userEmailOrId: string,
  patch: {
    plan_tier?: PlanTier
    subscription_status?: "active" | "past_due" | "canceled"
    sub_credits?: number
    purchased_credits?: number
    credits_cycle_month?: string
    tracked_competitors?: TrackedCompetitorRecord[]
    saved_angles?: SavedAngleRecord[]
    studio_reach_metrics?: Array<Record<string, unknown>>
    studio_reach_updated_at?: string
    reporting_job_id?: string
    reporting_last_synced_at?: string
    google_refresh_token_enc?: string
    connected_channel?: RegisteredUserRecord["connected_channel"]
    connected_channels?: RegisteredUserRecord["connected_channels"]
    is_verified?: boolean
    admin_notes?: string
    full_name?: string
  }
): RegisteredUserRecord | null {
  const clean = userEmailOrId.toLowerCase().trim()
  const users = getAllRegisteredUsers()
  const idx = users.findIndex((u) => u.email.toLowerCase() === clean || u.id.toLowerCase() === clean)
  if (idx === -1) return null

  const updated: RegisteredUserRecord = {
    ...users[idx],
    ...(patch.plan_tier ? { plan_tier: patch.plan_tier } : {}),
    ...(patch.subscription_status ? { subscription_status: patch.subscription_status } : {}),
    ...(typeof patch.sub_credits === "number" ? { sub_credits: Math.max(0, Math.round(patch.sub_credits)) } : {}),
    ...(typeof patch.purchased_credits === "number" ? { purchased_credits: Math.max(0, Math.round(patch.purchased_credits)) } : {}),
    ...(typeof patch.credits_cycle_month === "string" ? { credits_cycle_month: patch.credits_cycle_month } : {}),
    ...(Array.isArray(patch.tracked_competitors) ? { tracked_competitors: patch.tracked_competitors } : {}),
    ...(Array.isArray(patch.saved_angles) ? { saved_angles: patch.saved_angles } : {}),
    ...(Array.isArray(patch.studio_reach_metrics) ? { studio_reach_metrics: patch.studio_reach_metrics } : {}),
    ...(typeof patch.studio_reach_updated_at === "string" ? { studio_reach_updated_at: patch.studio_reach_updated_at } : {}),
    ...(typeof patch.reporting_job_id === "string" ? { reporting_job_id: patch.reporting_job_id } : {}),
    ...(typeof patch.reporting_last_synced_at === "string" ? { reporting_last_synced_at: patch.reporting_last_synced_at } : {}),
    ...(typeof patch.google_refresh_token_enc === "string" ? { google_refresh_token_enc: patch.google_refresh_token_enc } : {}),
    ...(patch.connected_channel !== undefined ? { connected_channel: patch.connected_channel } : {}),
    ...(Array.isArray(patch.connected_channels) ? { connected_channels: patch.connected_channels } : {}),
    ...(typeof patch.is_verified === "boolean" ? { is_verified: patch.is_verified } : {}),
    ...(typeof patch.admin_notes === "string" ? { admin_notes: patch.admin_notes } : {}),
    ...(typeof patch.full_name === "string" && patch.full_name.trim()
      ? { full_name: patch.full_name.trim() }
      : {}),
  }

  users[idx] = updated
  persistUsers(users)
  return updated
}

export function deleteRegisteredUser(userEmailOrId: string): boolean {
  const clean = userEmailOrId.toLowerCase().trim()
  const users = getAllRegisteredUsers()
  const target = users.find((u) => u.email.toLowerCase() === clean || u.id === clean)
  if (!target) return false

  const deleted = readDeletedEmails()
  deleted.add(target.email.toLowerCase().trim())
  persistDeletedEmails(deleted)

  const remaining = users.filter((u) => u.email.toLowerCase() !== target.email.toLowerCase())
  persistUsers(remaining)
  return true
}
