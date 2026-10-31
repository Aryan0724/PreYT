"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

export function VisitorTracker() {
  const pathname = usePathname()
  const lastRecordedPath = useRef<string | null>(null)

  useEffect(() => {
    // Ignore automated bots and headless browsers
    if (typeof navigator !== "undefined" && (navigator.webdriver || /HeadlessChrome|bot|crawler|spider/i.test(navigator.userAgent))) {
      return
    }

    // Prevent duplicate triggers for the exact same path in the same session
    if (lastRecordedPath.current === pathname) return
    lastRecordedPath.current = pathname

    // Generate or get persistent visitor identifier
    let visitorId = ""
    try {
      visitorId = localStorage.getItem("preyt_visitor_id") || ""
      if (!visitorId) {
        visitorId = `vis_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        localStorage.setItem("preyt_visitor_id", visitorId)
      }
    } catch {
      visitorId = `vis_${Date.now()}`
    }

    const payload = {
      visitor_id: visitorId,
      path: pathname || "/",
      referrer: typeof document !== "undefined" ? document.referrer : "",
      screen_resolution: typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : ""
    }

    try {
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(payload)], { type: "application/json" })
        navigator.sendBeacon("/api/telemetry/visit", blob)
      } else {
        fetch("/api/telemetry/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(() => {})
      }
    } catch {
      // Non-blocking telemetry
    }
  }, [pathname])

  return null
}
