"use client"

import { useCallback, useEffect, useState } from "react"
import { getStoredSession } from "@/lib/api/auth"
import { FREE } from "@/lib/plans"

const STORAGE_KEY = "preyt_tool_usage_v1"
const COOKIE_KEY = "preyt_tool_usage"
export const DEFAULT_TOOL_FREE_LIMIT = FREE.noLoginChecks

type UsageMap = Record<string, number>

function parseUsageCookie(): UsageMap {
  if (typeof document === "undefined") return {}
  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_KEY}=`))
    if (!match) return {}
    const raw = decodeURIComponent(match.slice(COOKIE_KEY.length + 1))
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

function readUsageMap(): UsageMap {
  const fromCookie = parseUsageCookie()
  if (typeof window === "undefined") return fromCookie
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const fromStorage = raw ? (JSON.parse(raw) as UsageMap) : {}
    const merged: UsageMap = { ...fromCookie }
    for (const [k, v] of Object.entries(fromStorage || {})) {
      if (typeof v === "number" && Number.isFinite(v)) {
        merged[k] = Math.max(merged[k] || 0, v)
      }
    }
    return merged
  } catch {
    return fromCookie
  }
}

function writeUsageMap(next: UsageMap): void {
  const serialized = JSON.stringify(next)
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, serialized)
    }
  } catch {}
  try {
    if (typeof document !== "undefined") {
      document.cookie = `${COOKIE_KEY}=${encodeURIComponent(serialized)}; path=/; max-age=2592000; SameSite=Lax`
    }
  } catch {}
}

export function useToolUsageLimit(toolKey: string, maxUses: number = DEFAULT_TOOL_FREE_LIMIT) {
  const [usedCount, setUsedCount] = useState(0)
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [allowCurrentThirdView, setAllowCurrentThirdView] = useState(false)

  const refreshStatus = useCallback(() => {
    const session = getStoredSession()
    const signedIn = Boolean(session?.access_token)
    setIsSignedIn(signedIn)

    const map = readUsageMap()
    const current = Math.max(0, Number(map[toolKey] || 0))
    setUsedCount(current)
    setHydrated(true)
  }, [toolKey])

  useEffect(() => {
    refreshStatus()
    const onStorageOrFocus = () => refreshStatus()
    window.addEventListener("storage", onStorageOrFocus)
    window.addEventListener("focus", onStorageOrFocus)
    return () => {
      window.removeEventListener("storage", onStorageOrFocus)
      window.removeEventListener("focus", onStorageOrFocus)
    }
  }, [refreshStatus])

  const isLocked = hydrated && !isSignedIn && usedCount >= maxUses && !allowCurrentThirdView
  const remaining = isSignedIn ? Infinity : Math.max(0, maxUses - usedCount)

  const consumeUse = useCallback((): boolean => {
    const session = getStoredSession()
    if (session?.access_token) {
      setIsSignedIn(true)
      setAllowCurrentThirdView(false)
      return true
    }

    const map = readUsageMap()
    const current = Math.max(0, Number(map[toolKey] || 0))
    if (current >= maxUses) {
      setUsedCount(current)
      setAllowCurrentThirdView(false)
      return false
    }

    const updated = current + 1
    const nextMap = { ...map, [toolKey]: updated }
    writeUsageMap(nextMap)
    setUsedCount(updated)
    // Allow seeing the 3rd run's output; the 4th attempt or a page reload shows the Sign-In wall.
    setAllowCurrentThirdView(updated >= maxUses)
    return true
  }, [toolKey, maxUses])

  return {
    usedCount,
    maxUses,
    remaining,
    isLocked,
    isSignedIn,
    hydrated,
    consumeUse,
    refreshStatus,
  }
}
