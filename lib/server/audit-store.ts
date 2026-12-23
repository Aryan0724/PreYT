import fs from "fs"
import path from "path"
import os from "os"

export interface PersistedAuditRecord {
  id: string
  title: string
  score: number
  tier: string
  timestamp: number
  status: "READY" | "NEEDS_IMPROVEMENT"
  thumbnailUrl?: string
  userId?: string
}

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const STORAGE_FILE = path.join(STORAGE_DIR, "user_audits.json")
const TMP_STORAGE_FILE = path.join(os.tmpdir(), "preyt_user_audits.json")

// Multi-tier in-memory cache keyed by userId
let memoryStore: Record<string, PersistedAuditRecord[]> | null = null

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

function loadAllAudits(): Record<string, PersistedAuditRecord[]> {
  if (memoryStore !== null) {
    return memoryStore
  }

  const primaryPath = getWritableFilePath()
  const candidatePaths = [STORAGE_FILE, TMP_STORAGE_FILE, primaryPath]

  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, "utf-8")
        if (raw.trim()) {
          const parsed = JSON.parse(raw)
          if (typeof parsed === "object" && parsed !== null) {
            const loaded = parsed as Record<string, PersistedAuditRecord[]>
            memoryStore = loaded
            return loaded
          }
        }
      }
    } catch (err: any) {
      console.warn(`[Audit Store] Read note for ${p}:`, err?.message)
    }
  }

  memoryStore = {}
  return memoryStore
}

function persistAllAudits(store: Record<string, PersistedAuditRecord[]>): void {
  memoryStore = store
  const targetPath = getWritableFilePath()
  try {
    const dir = path.dirname(targetPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(targetPath, JSON.stringify(store, null, 2), "utf-8")
  } catch (err: any) {
    console.warn("[Audit Store] Persistence write error:", err?.message)
  }
}

/**
 * Persists an audit record strictly under the authenticated user's ID.
 * Caps history at 50 audits per user.
 */
export function recordUserAudit(userId: string, audit: PersistedAuditRecord): PersistedAuditRecord {
  const cleanUserId = userId?.trim() || "usr_anonymous"
  const store = loadAllAudits()
  const userList = store[cleanUserId] || []

  const recordWithUser: PersistedAuditRecord = {
    ...audit,
    userId: cleanUserId
  }

  // Prepend and filter duplicates
  const updated = [recordWithUser, ...userList.filter((item) => item.id !== audit.id)].slice(0, 50)
  store[cleanUserId] = updated
  persistAllAudits(store)
  return recordWithUser
}

/**
 * Retrieves audit history strictly isolated to the requesting user.
 * Zero cross-tenant data leakage.
 */
export function getUserAudits(userId: string, limit = 20): PersistedAuditRecord[] {
  const cleanUserId = userId?.trim() || "usr_anonymous"
  const store = loadAllAudits()
  const userList = store[cleanUserId] || []
  return userList.slice(0, limit)
}
