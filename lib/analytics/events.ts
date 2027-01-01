import posthog from "posthog-js"
import { track } from "@/lib/analytics"

/**
 * lib/analytics/events.ts
 * 
 * Centralized funnel telemetry for PreYT authentication and creator onboarding.
 * Safely dispatches to PostHog, Google Analytics (gtag), and Microsoft Clarity.
 */

export type FunnelEvent =
  | "cta_click"
  | "tool_view"
  | "tool_use"
  | "tool_result_view"
  | "free_limit_hit"
  | "signup_modal_open"
  | "signup_modal_dismiss"
  | "signup_start"
  | "sign_up"
  | "login_success"
  | "blog_cta_view"
  | "blog_cta_click"
  | "email_capture_submit"
  | "inapp_browser_notice_shown"
  | "landing_page_view"
  | "hero_cta_clicked"
  | "demo_started"
  | "demo_completed"
  | "signup_started"
  | "signup_completed"
  | "login_page_viewed"
  | "google_login_clicked"
  | "google_login_success"
  | "email_login_clicked"
  | "otp_sent"
  | "otp_verified"
  | "authentication_completed"
  | "youtube_connect_clicked"
  | "youtube_oauth_success"
  | "youtube_channel_selected"
  | "niche_selected"
  | "onboarding_started"
  | "objective_selected"
  | "onboarding_skipped"
  | "audit_started"
  | "audit_completed"
  | "audit_result_viewed"
  | "channel_connection_started"
  | "onboarding_completed"
  | "first_analysis_started"
  | "first_analysis_completed"
  | "dashboard_activated"
  | "blog_tool_cta_clicked"
  | "blog_sidebar_cta_clicked"
  | "blog_sidebar_signup_clicked"
  | "blog_sidebar_audit_clicked"
  | "blog_inline_cta_clicked"
  | "blog_early_signup_clicked"
  | "blog_end_signup_clicked"
  | "blog_top_banner_clicked"
  | "intent_offer_clicked"
  | "intent_offer_newsletter_clicked"
  | "newsletter_signup_started"
  | "newsletter_signup_completed"
  | "newsletter_signup_failed"
  | "email_capture_started"
  | "email_capture_completed"
  | "email_capture_failed"

export function trackFunnelEvent(
  event: FunnelEvent,
  properties: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === "undefined") return

  const payload = {
    event,
    timestamp: new Date().toISOString(),
    url: window.location.href,
    ...properties
  }

  // 1. PostHog Telemetry
  try {
    const w = window as unknown as {
      posthog?: { capture?: (eventName: string, props: Record<string, unknown>) => void }
    }
    if (posthog && posthog.__loaded) {
      posthog.capture(event, payload)
    } else if (w.posthog && typeof w.posthog.capture === "function") {
      w.posthog.capture(event, payload)
    }
  } catch {
    // Non-blocking telemetry
  }

  // 2 & 3. Google Analytics (gtag) + Microsoft Clarity via centralized lib/analytics
  track(event, properties)

  // 4. Debug logging in dev mode
  if (process.env.NODE_ENV !== "production") {
    console.log(`[Telemetry] ${event}`, payload)
  }
}

/**
 * Funnel event that fires at most once per browser session for a given key.
 * Mirrors trackOnce() in lib/analytics but also reaches PostHog.
 */
export function trackFunnelOnce(
  key: string,
  event: FunnelEvent,
  properties: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === "undefined") return
  try {
    const storageKey = `tfe:${key}`
    if (sessionStorage.getItem(storageKey)) return
    sessionStorage.setItem(storageKey, "1")
  } catch {}
  trackFunnelEvent(event, properties)
}
