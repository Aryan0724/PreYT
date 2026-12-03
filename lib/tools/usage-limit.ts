"use client"

import { useCallback, useSyncExternalStore } from "react"
import { getStoredSession } from "@/lib/api/auth"
import { FREE } from "@/lib/plans"
import { track } from "@/lib/analytics"
import type { AuthModalTrigger } from "@/components/landing/preyt-home/AuthModal"

export const DEFAULT_TOOL_FREE_LIMIT = FREE.noLoginChecks
const FREE_RUNS_KEY = "preyt_free_runs"
const FREE_RUNS_EVENT = "preyt:free_runs_changed"
export const OPEN_AUTH_MODAL_EVENT = "preyt:open_auth_modal"

export function openToolAuthModal(trigger: AuthModalTrigger = "limit"): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(OPEN_AUTH_MODAL_EVENT, { detail: { trigger } }))
}

function readFreeRuns(): number {
  if (typeof window === "undefined") return 0
  try {
    const raw = window.localStorage.getItem(FREE_RUNS_KEY)
    const parsed = raw ? parseInt(raw, 10) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  const onChange = () => callback()
  window.addEventListener("storage", onChange)
  window.addEventListener("focus", onChange)
  window.addEventListener(FREE_RUNS_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener("focus", onChange)
    window.removeEventListener(FREE_RUNS_EVENT, onChange)
  }
}

function readSignedIn(): boolean {
  if (typeof window === "undefined") return false
  return Boolean(getStoredSession()?.access_token)
}

export function useToolUsageLimit(toolKey: string, maxUses: number = DEFAULT_TOOL_FREE_LIMIT) {
  const usedCount = useSyncExternalStore(subscribe, readFreeRuns, () => 0)
  const isSignedIn = useSyncExternalStore(subscribe, readSignedIn, () => false)

  const remaining = isSignedIn ? Infinity : Math.max(0, maxUses - usedCount)
  const isLocked = false

  const canRunCheck = useCallback(
    (analyticsTool?: string): boolean => {
      const signedIn = readSignedIn()
      if (signedIn) return true
      const current = readFreeRuns()
      if (current >= maxUses) {
        track("free_limit_hit", { tool: analyticsTool || toolKey })
        openToolAuthModal("limit")
        return false
      }
      return true
    },
    [maxUses, toolKey]
  )

  const recordCompletedRun = useCallback(() => {
    if (readSignedIn() || typeof window === "undefined") return
    try {
      const next = readFreeRuns() + 1
      window.localStorage.setItem(FREE_RUNS_KEY, String(next))
      window.dispatchEvent(new Event(FREE_RUNS_EVENT))
    } catch {}
  }, [])

  const consumeUse = useCallback(
    (analyticsTool?: string): boolean => {
      if (!canRunCheck(analyticsTool)) return false
      recordCompletedRun()
      return true
    },
    [canRunCheck, recordCompletedRun]
  )

  return {
    usedCount,
    maxUses,
    remaining,
    isLocked,
    isSignedIn,
    canRunCheck,
    recordCompletedRun,
    consumeUse,
  }
}
