"use client"

import { getAuthHeaders, getStoredSession, storeSession } from "@/lib/api/auth"

export interface ClientCreditBalance {
  plan_tier: string
  plan_name: string
  sub_credits: number
  purchased_credits: number
  total_credits: number
  monthly_allowance: number
  max_channels: number
  max_competitors: number
  history_days?: number | null
}

export const CREDITS_UPDATED_EVENT = "preyt_credits_updated"

export function notifyCreditsUpdated(balance?: Partial<ClientCreditBalance> | null): void {
  if (typeof window === "undefined" || !balance) return
  try {
    if (balance.plan_tier) {
      const session = getStoredSession()
      if (session && session.workspace.plan_tier !== balance.plan_tier) {
        storeSession({
          ...session,
          workspace: {
            ...session.workspace,
            plan_tier: balance.plan_tier,
          },
        })
      }
    }
    window.dispatchEvent(new CustomEvent(CREDITS_UPDATED_EVENT, { detail: balance }))
  } catch {}
}

export async function fetchClientCreditBalance(): Promise<{
  authenticated: boolean
  credits: ClientCreditBalance | null
  costs?: Record<string, number>
} | null> {
  if (typeof window === "undefined") return null
  try {
    const res = await fetch("/api/creator/credits", {
      cache: "no-store",
      credentials: "include",
      headers: getAuthHeaders(),
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => null)
    if (data?.credits) {
      notifyCreditsUpdated(data.credits)
    }
    return data
  } catch {
    return null
  }
}
