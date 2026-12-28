/**
 * lib/saved-angles.ts
 *
 * Saved Angles / Idea Swipe File with localStorage cache + background server sync
 * to /api/creator/saved-angles so angles persist across devices and track ROI status.
 */

export type SavedAngleStatus = "idea" | "scripted" | "audited" | "published" | "winner"

export interface SavedAngleItem {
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
  status?: SavedAngleStatus
  notes?: string
  savedAt: string
}

const STORAGE_PREFIX = "preyt_saved_angles_v1_"
export const SAVED_ANGLES_EVENT = "preyt_saved_angles_changed"

function storageKey(scopeId?: string): string {
  return `${STORAGE_PREFIX}${scopeId || "guest"}`
}

export function getSavedAngles(scopeId?: string): SavedAngleItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(storageKey(scopeId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocal(next: SavedAngleItem[], scopeId?: string) {
  try {
    localStorage.setItem(storageKey(scopeId), JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SAVED_ANGLES_EVENT, { detail: next }))
  } catch (err) {
    console.warn("[SavedAngles] Server sync fallback:", err instanceof Error ? err.message : err)
  }
}

export async function syncSavedAnglesFromServer(scopeId?: string): Promise<SavedAngleItem[]> {
  if (typeof window === "undefined") return []
  try {
    const res = await fetch("/api/creator/saved-angles", {
      credentials: "include",
      cache: "no-store",
    })
    if (!res.ok) return getSavedAngles(scopeId)
    const json = await res.json().catch(() => null)
    if (Array.isArray(json?.angles)) {
      const serverList: SavedAngleItem[] = json.angles
      const localList = getSavedAngles(scopeId)
      const mergedMap = new Map<string, SavedAngleItem>()
      for (const item of [...serverList, ...localList]) {
        const key = item.title.trim().toLowerCase()
        if (!mergedMap.has(key)) mergedMap.set(key, item)
      }
      const merged = Array.from(mergedMap.values()).slice(0, 100)
      writeLocal(merged, scopeId)
      return merged
    }
  } catch (err) {
    console.warn("[SavedAngles] Server sync fallback:", err instanceof Error ? err.message : err)
  }
  return getSavedAngles(scopeId)
}

export function saveAngleItem(
  item: Omit<SavedAngleItem, "id" | "savedAt">,
  scopeId?: string
): SavedAngleItem[] {
  if (typeof window === "undefined") return []
  const existing = getSavedAngles(scopeId)
  const normalizedTitle = item.title.trim().toLowerCase()
  const filtered = existing.filter((x) => x.title.trim().toLowerCase() !== normalizedTitle)
  const nextItem: SavedAngleItem = {
    ...item,
    status: item.status || "idea",
    folder: item.folder || "General",
    id: `ang_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
  }
  const next = [nextItem, ...filtered].slice(0, 100)
  writeLocal(next, scopeId)

  // Background server persistence (non-blocking for guests)
  fetch("/api/creator/saved-angles", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (Array.isArray(json?.angles)) writeLocal(json.angles, scopeId)
    })
    .catch(() => {})

  return next
}

export function updateSavedAngleStatus(
  id: string,
  status: SavedAngleStatus,
  scopeId?: string
): SavedAngleItem[] {
  if (typeof window === "undefined") return []
  const next = getSavedAngles(scopeId).map((x) => (x.id === id ? { ...x, status } : x))
  writeLocal(next, scopeId)

  fetch("/api/creator/saved-angles", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, status }),
  }).catch(() => {})

  return next
}

export function removeSavedAngle(id: string, scopeId?: string): SavedAngleItem[] {
  if (typeof window === "undefined") return []
  const next = getSavedAngles(scopeId).filter((x) => x.id !== id)
  writeLocal(next, scopeId)

  fetch(`/api/creator/saved-angles?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  }).catch(() => {})

  return next
}

export function isAngleSaved(title: string, scopeId?: string): boolean {
  const norm = title.trim().toLowerCase()
  if (!norm) return false
  return getSavedAngles(scopeId).some((x) => x.title.trim().toLowerCase() === norm)
}
