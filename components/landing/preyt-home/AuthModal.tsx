"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrandLogo } from "./BlackHole";
import { Icon } from "./Icons";
import { FREE } from "@/lib/plans";
import { getUtm } from "@/lib/analytics";
import { trackFunnelEvent } from "@/lib/analytics/events";
import { storeSession, type AuthSession } from "@/lib/api/auth";
import { chromeIntentUrl } from "@/lib/inapp";
import { useInAppBrowser } from "@/components/auth/inapp-browser-banner";
// Self-contained copy of the auth modal styles so the modal is styled on every page
// that opens it (including pages that do not load the landing CSS bundle, e.g. /start).
import "./styles/auth-modal.css";

export type AuthModalTrigger = "cta" | "save_report" | "limit" | "nav" | "title_checker";

const DASHBOARD_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "";

function safeRedirectPath(value: string | undefined): string {
  const raw = value || "/dashboard";
  return raw.startsWith("/") &&
    !raw.startsWith("//") &&
    !raw.includes("://") &&
    !/^\/[\\]/.test(raw)
    ? raw
    : "/dashboard";
}

export async function triggerDirectGoogleLogin(redirectPath = "/dashboard") {
  try {
    const res = await fetch(
      `/api/auth/google/url?scope=login&redirect=${encodeURIComponent(redirectPath)}`,
    );
    const data = (await res.json()) as { configured?: boolean; url?: string };
    if (data.configured && data.url) {
      window.location.href = data.url;
      return true;
    }
  } catch {
    // Fall back to configured app login route if API proxy is unavailable
  }
  return false;
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export function AuthModal({
  open,
  onClose,
  trigger = "cta",
  redirectPath,
  context,
}: {
  open: boolean;
  onClose: () => void;
  onOpenPreviewDashboard?: () => void;
  trigger?: AuthModalTrigger;
  /** Where to send the creator after a successful sign-in. Must be a same-site relative path. Defaults to /dashboard. */
  redirectPath?: string;
  /** Optional surface label attached to funnel events (e.g. "title_checker:blog_inline"). */
  context?: string;
}) {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const completedAuthRef = useRef(false);

  const { app: inAppName, android } = useInAppBrowser();
  const destination = safeRedirectPath(redirectPath);
  const contextProp = context ? { context } : {};

  useEffect(() => {
    if (!open) return;
    completedAuthRef.current = false;
    trackFunnelEvent("signup_modal_open", { trigger, ...contextProp });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, trigger, context]);

  const handleDismiss = useCallback(() => {
    if (!completedAuthRef.current) {
      trackFunnelEvent("signup_modal_dismiss", { trigger, ...(context ? { context } : {}) });
      try {
        sessionStorage.setItem("modal_dismissed", "1");
      } catch {}
    }
    onClose();
  }, [onClose, trigger, context]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleDismiss();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleDismiss]);

  if (!open) return null;

  async function handleGoogleContinue() {
    setGoogleLoading(true);
    setErrorMsg(null);
    setStatusMsg(null);
    trackFunnelEvent("signup_start", { method: "google", trigger, ...contextProp });
    const redirected = await triggerDirectGoogleLogin(destination);
    if (!redirected) {
      setGoogleLoading(false);
      window.location.href = `${DASHBOARD_BASE_URL}/login?redirect=${encodeURIComponent(destination)}`;
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      if (!otpSent) {
        trackFunnelEvent("signup_start", { method: "email", trigger, ...contextProp });
        const res = await fetch("/api/auth/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = (await res.json()) as { message?: string; error?: string };
        if (!res.ok) throw new Error(data.error || "Could not send verification code.");
        trackFunnelEvent("otp_sent", { method: "email", trigger, ...contextProp });
        setOtpSent(true);
        setStatusMsg(data.message || "6-digit verification code sent to your inbox.");
      } else {
        const res = await fetch("/api/auth/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), code: otpCode.trim() }),
        });
        const data = (await res.json()) as {
          error?: string;
          access_token?: string;
          refresh_token?: string;
          user?: AuthSession["user"] & { isNew?: boolean };
          workspace?: AuthSession["workspace"];
        };
        if (!res.ok) throw new Error(data.error || "Invalid verification code.");
        completedAuthRef.current = true;
        // Persist the session locally too so tool pages and onboarding recognise the
        // signed-in creator immediately after the redirect (the auth cookie is httpOnly).
        if (data.access_token && data.user && data.workspace) {
          storeSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token || "",
            user: data.user,
            workspace: data.workspace,
          });
        }
        trackFunnelEvent("otp_verified", { method: "email", trigger, ...contextProp });
        trackFunnelEvent("authentication_completed", {
          method: "email_otp",
          trigger,
          ...contextProp,
        });
        if (mode === "signup" && data.user?.isNew !== false) {
          trackFunnelEvent("sign_up", { method: "email", trigger, ...contextProp, ...getUtm() });
          trackFunnelEvent("signup_completed", { method: "email", trigger, ...contextProp });
        } else {
          trackFunnelEvent("login_success", { method: "email", trigger, ...contextProp });
        }
        window.location.href = destination;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication service unavailable.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={handleDismiss}
    >
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-head">
          <BrandLogo size="sm" variant="light" />
          <button
            type="button"
            className="auth-close-btn"
            onClick={handleDismiss}
            aria-label="Close sign in dialog"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="auth-mode-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={mode === "signup" ? "auth-tab-active" : ""}
            onClick={() => setMode("signup")}
          >
            Create Free Account
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "auth-tab-active" : ""}
            onClick={() => setMode("login")}
          >
            Log In
          </button>
        </div>

        <h3 id="auth-modal-title">
          {mode === "signup" ? "Save your check. It's free." : "Log in to PreYT"}
        </h3>
        <p className="auth-subcopy">
          Free account: {FREE.accountCreditsPerMonth} credits a month. No card.
        </p>

        {inAppName && (
          <div
            style={{
              background: "#FEF3C7",
              border: "1px solid #F59E0B",
              color: "#78350F",
              borderRadius: "10px",
              padding: "10px 12px",
              fontSize: "12.5px",
              lineHeight: 1.45,
              marginBottom: "14px",
            }}
          >
            <p style={{ margin: 0 }}>
              You&apos;re in the {inAppName} browser. Google sign-in doesn&apos;t work here. Use
              email below, or open this page in your browser.
            </p>
            {android ? (
              <button
                type="button"
                onClick={() => {
                  const url = chromeIntentUrl();
                  if (url) window.location.href = url;
                }}
                style={{
                  marginTop: "8px",
                  background: "#111827",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Open in Chrome
              </button>
            ) : (
              <p style={{ margin: "6px 0 0", fontWeight: 600 }}>
                Tap ⋯ then &lsquo;Open in Safari&rsquo;
              </p>
            )}
          </div>
        )}

        <form className="auth-email-form" onSubmit={handleEmailSubmit}>
          <label>
            <span>Email</span>
            <input
              type="email"
              placeholder="you@channel.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={otpSent}
              required
            />
          </label>

          {otpSent && (
            <label>
              <span>6-digit verification code</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                required
              />
            </label>
          )}

          {errorMsg && <div className="auth-alert auth-alert-error">{errorMsg}</div>}
          {statusMsg && <div className="auth-alert auth-alert-ok">{statusMsg}</div>}

          <button type="submit" className="button button-red auth-submit-btn" disabled={loading}>
            {loading
              ? "Please wait..."
              : otpSent
                ? "Verify & continue →"
                : mode === "signup"
                  ? "Continue with email"
                  : "Send login code"}
          </button>
        </form>

        {!inAppName && (
          <>
            <div className="auth-divider">
              <span>or</span>
            </div>

            <button
              type="button"
              className="auth-google-btn"
              onClick={handleGoogleContinue}
              disabled={googleLoading}
            >
              <GoogleIcon />
              <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>
          </>
        )}

        <div className="auth-modal-foot">
          <button type="button" className="auth-preview-link" onClick={handleDismiss}>
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
