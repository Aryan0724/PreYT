"use client"

import { useEffect } from "react"
import { usePostHog } from "posthog-js/react"
import { getStoredSession } from "@/lib/api/auth"

/**
 * PostHog defaults ("2026-01-30") in instrumentation-client.ts automatically
 * captures SPA $pageview and $pageleave events via history_change.
 * This component binds logged-in PreYT user identity to PostHog without
 * double-counting pageviews.
 */
export default function PostHogPageView() {
  const posthog = usePostHog()

  useEffect(() => {
    if (!posthog || !posthog.__loaded) return
    try {
      const session = getStoredSession()
      const user = session?.user
      if (user?.id) {
        posthog.identify(user.id, {
          email: user.email,
          name: user.full_name,
          plan_tier: session?.workspace?.plan_tier || "free",
          niche: user.niche,
          country: user.country,
        })
      }
    } catch {}
  }, [posthog])

  return null
}
