/**
 * lib/saved-angles.ts
 *
 * Client-side Saved Angles / Idea Swipe File persisted per user in localStorage.
 */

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
    id: `ang_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
  }
  const next = [nextItem, ...filtered].slice(0, 50)
  try {
    localStorage.setItem(storageKey(scopeId), JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SAVED_ANGLES_EVENT, { detail: next }))
  } catch {}
  return next
}

export function removeSavedAngle(id: string, scopeId?: string): SavedAngleItem[] {
  if (typeof window === "undefined") return []
  const next = getSavedAngles(scopeId).filter((x) => x.id !== id)
  try {
    localStorage.setItem(storageKey(scopeId), JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SAVED_ANGLES_EVENT, { detail: next }))
  } catch {}
  return next
}

export function isAngleSaved(title: string, scopeId?: string): boolean {
  const norm = title.trim().toLowerCase()
  if (!norm) return false
  return getSavedAngles(scopeId).some((x) => x.title.trim().toLowerCase() === norm)
}
