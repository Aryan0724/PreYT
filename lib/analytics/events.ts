import posthog from "posthog-js"

/**
 * lib/analytics/events.ts
 * 
 * Centralized funnel telemetry for PreYT authentication and creator onboarding.
 * Safely dispatches to PostHog, Google Analytics (gtag), and custom telemetry.
 */

export type FunnelEvent =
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
  | "blog_early_cta_clicked"
  | "blog_early_signup_clicked"
  | "blog_end_signup_clicked"
  | "blog_top_banner_clicked"
  | "intent_offer_shown"
  | "intent_offer_clicked"
  | "intent_offer_dismissed"
  | "intent_offer_newsletter_clicked"
  | "newsletter_signup_started"
  | "newsletter_signup_completed"
  | "newsletter_signup_failed"
  | "email_capture_started"
  | "email_capture_completed"
  | "email_capture_failed"

export function trackFunnelEvent(
  event: FunnelEvent,
  properties: Record<string, any> = {}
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
    const w = window as any
    if (posthog && posthog.__loaded) {
      posthog.capture(event, payload)
    } else if (w.posthog && typeof w.posthog.capture === "function") {
      w.posthog.capture(event, payload)
    }
  } catch (e) {
    // Non-blocking telemetry
  }

  // 2. Google Analytics (gtag)
  try {
    const w = window as any
    if (typeof w.gtag === "function") {
      w.gtag("event", event, payload)
    }
  } catch (e) {
    // Non-blocking telemetry
  }

  // 3. Microsoft Clarity
  try {
    const w = window as any
    if (typeof w.clarity === "function") {
      w.clarity("event", event)
    }
  } catch (e) {
    // Non-blocking telemetry
  }

  // 4. Debug logging in dev mode
  if (process.env.NODE_ENV !== "production") {
    console.log(`[Telemetry] ${event}`, payload)
  }
}
