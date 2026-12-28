"use client";

import { useCallback, useEffect, useState } from "react";
import { BrandLogo } from "./BlackHole";
import { GoogleIcon, triggerDirectGoogleLogin } from "./AuthModal";
import { Icon } from "./Icons";
import { FREE } from "@/lib/plans";
import { getUtm } from "@/lib/analytics";
import { trackFunnelEvent } from "@/lib/analytics/events";
import { chromeIntentUrl } from "@/lib/inapp";
import { useInAppBrowser } from "@/components/auth/inapp-browser-banner";

const MOBILE_CUTOFF = 50;

interface VideoTestResult {
  kind: "video";
  title: string;
  thumbUrl: string | null;
  previewTitle: string;
  chars: number;
  mobileSafe: boolean;
  contrastScore: number;
  cornerClear: boolean;
  score: number;
  headlineVerdict: string;
  hiddenFixCount: number;
}

interface ChannelTestResult {
  kind: "channel";
  title: string;
  handle: string;
  avatarUrl?: string;
  subscriberCount: number;
  videoCount: number;
  avgViews: number;
  recentCount: number;
  truncatedRecentTitles: number;
}

type FreeResult = VideoTestResult | ChannelTestResult;

async function runVideoEvaluation(cleanTitle: string, thumbUrl: string | null): Promise<VideoTestResult> {
  const mobileSafe = cleanTitle.length <= MOBILE_CUTOFF;
  const hasNumber = /\d/.test(cleanTitle);
  const hasHook = /\b(why|how|secret|mistake|stop|never|truth|real|tested|vs)\b/i.test(cleanTitle);

  let contrastScore = 80;
  let cornerClear = true;

  if (thumbUrl) {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve) => {
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (ctx) {
              canvas.width = 160;
              canvas.height = 90;
              ctx.drawImage(img, 0, 0, 160, 90);
              const { data } = ctx.getImageData(0, 0, 160, 90);
              let sum = 0;
              let sq = 0;
              let cornerLum = 0;
              let cornerCount = 0;
              const pixels = data.length / 4;
              for (let y = 0; y < 90; y++) {
                for (let x = 0; x < 160; x++) {
                  const idx = (y * 160 + x) * 4;
                  const lum = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
                  sum += lum;
                  sq += lum * lum;
                  if (x > 118 && y > 64) {
                    cornerLum += lum;
                    cornerCount++;
                  }
                }
              }
              const mean = sum / pixels;
              const std = Math.sqrt(Math.max(0, sq / pixels - mean * mean));
              contrastScore = Math.max(55, Math.min(96, Math.round(48 + std * 0.75)));
              if (cornerCount > 0 && cornerLum / cornerCount > 195) {
                cornerClear = false;
              }
            }
          } catch {}
          resolve();
        };
        img.onerror = () => resolve();
        img.src = thumbUrl;
      });
    } catch {}
  }

  const score = Math.max(
    48,
    Math.min(
      97,
      Math.round(
        contrastScore * 0.45 +
          44 +
          (mobileSafe ? 12 : -8) +
          (hasNumber ? 6 : 0) +
          (hasHook ? 5 : 0) +
          (cornerClear ? 4 : -6),
      ),
    ),
  );

  let hiddenFixCount = 1;
  if (!mobileSafe) hiddenFixCount++;
  if (thumbUrl && !cornerClear) hiddenFixCount++;
  if (!hasNumber && !hasHook) hiddenFixCount++;

  return {
    kind: "video",
    title: cleanTitle,
    thumbUrl,
    previewTitle: mobileSafe ? cleanTitle : `${cleanTitle.slice(0, MOBILE_CUTOFF).trimEnd()}…`,
    chars: cleanTitle.length,
    mobileSafe,
    contrastScore,
    cornerClear,
    score,
    headlineVerdict: mobileSafe
      ? "Title fits phone feeds without truncation"
      : `Truncates on mobile (${cleanTitle.length - MOBILE_CUTOFF} chars clipped)`,
    hiddenFixCount,
  };
}

export function FreeTestModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"video" | "channel">("video");
  const [videoTitle, setVideoTitle] = useState("");
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [channelInput, setChannelInput] = useState("");

  const [running, setRunning] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [result, setResult] = useState<FreeResult | null>(null);

  // Signup state shown when results appear
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const { app: inAppName, android } = useInAppBrowser();

  const handleClose = useCallback(() => {
    if (result) {
      trackFunnelEvent("signup_modal_dismiss", { trigger: "free_test_result" });
    }
    onClose();
  }, [onClose, result]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  useEffect(() => {
    return () => {
      if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    };
  }, [thumbUrl]);

  if (!open) return null;

  async function handleRunVideoTest(e: React.FormEvent) {
    e.preventDefault();
    const clean = videoTitle.trim();
    if (!clean) {
      setTestError("Paste your YouTube video title first.");
      return;
    }
    setTestError(null);
    setRunning(true);
    try {
      const evaluated = await runVideoEvaluation(clean, thumbUrl);
      setResult(evaluated);
      trackFunnelEvent("tool_use", { tool: "hero_free_video_test", chars: clean.length });
      trackFunnelEvent("tool_result_view", { tool: "hero_free_video_test" });
      trackFunnelEvent("signup_modal_open", { trigger: "video_result" });
    } finally {
      setRunning(false);
    }
  }

  async function handleRunChannelTest(e: React.FormEvent) {
    e.preventDefault();
    const clean = channelInput.trim();
    if (!clean) {
      setTestError("Enter a YouTube @handle or channel URL.");
      return;
    }
    setTestError(null);
    setRunning(true);
    try {
      const res = await fetch(
        `/api/youtube/channel?handle=${encodeURIComponent(clean)}&includeVideos=1`
      );
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        channel?: {
          title?: string;
          name?: string;
          handle?: string;
          avatarUrl?: string;
          subscriberCount?: number;
          totalViews?: number;
          videoCount?: number;
        };
        recentVideos?: Array<{ title?: string }>;
      };
      if (!res.ok || !json?.success || !json?.channel) {
        throw new Error(json?.error || "Channel not found. Enter a valid @handle or URL.");
      }

      const videos = Array.isArray(json.recentVideos) ? json.recentVideos : [];
      const truncated = videos.filter((v) => String(v.title || "").length > MOBILE_CUTOFF).length;
      const vidCount = Math.max(1, Number(json.channel.videoCount || 1));
      const totalViews = Number(json.channel.totalViews || 0);

      setResult({
        kind: "channel",
        title: json.channel.title || json.channel.name || clean,
        handle: json.channel.handle || clean,
        avatarUrl: json.channel.avatarUrl,
        subscriberCount: Number(json.channel.subscriberCount || 0),
        videoCount: Number(json.channel.videoCount || 0),
        avgViews: Math.round(totalViews / vidCount),
        recentCount: videos.length,
        truncatedRecentTitles: truncated,
      });

      trackFunnelEvent("tool_use", { tool: "hero_free_channel_test", chars: clean.length });
      trackFunnelEvent("tool_result_view", { tool: "hero_free_channel_test" });
      trackFunnelEvent("signup_modal_open", { trigger: "channel_result" });
    } catch (err) {
      setTestError(err instanceof Error ? err.message : "Could not look up that channel.");
    } finally {
      setRunning(false);
    }
  }

  async function handleGoogleSignup() {
    setGoogleLoading(true);
    setAuthError(null);
    trackFunnelEvent("signup_start", { method: "google", source: "free_test_result" });
    const nextPath =
      result?.kind === "video"
        ? `/dashboard/analyze?title=${encodeURIComponent(result.title)}`
        : "/dashboard/channel";
    const redirected = await triggerDirectGoogleLogin(nextPath);
    if (!redirected) {
      setGoogleLoading(false);
      window.location.href = `/login?redirect=${encodeURIComponent(nextPath)}`;
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthStatus(null);
    if (!email.trim() || !email.includes("@")) {
      setAuthError("Enter a valid email address.");
      return;
    }

    setAuthLoading(true);
    try {
      if (!otpSent) {
        trackFunnelEvent("signup_start", { method: "email", source: "free_test_result" });
        const res = await fetch("/api/auth/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = (await res.json()) as { message?: string; error?: string };
        if (!res.ok) throw new Error(data.error || "Could not send verification code.");
        setOtpSent(true);
        setAuthStatus(data.message || "6-digit verification code sent to your inbox.");
      } else {
        const res = await fetch("/api/auth/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), code: otpCode.trim() }),
        });
        const data = (await res.json()) as { error?: string; user?: { isNew?: boolean } };
        if (!res.ok) throw new Error(data.error || "Invalid verification code.");
        if (data.user?.isNew !== false) {
          trackFunnelEvent("sign_up", { method: "email", ...getUtm() });
        } else {
          trackFunnelEvent("login_success", { method: "email" });
        }
        const nextPath =
          result?.kind === "video"
            ? `/dashboard/analyze?title=${encodeURIComponent(result.title)}`
            : "/dashboard/channel";
        window.location.href = nextPath;
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication service unavailable.");
    } finally {
      setAuthLoading(false);
    }
  }

  function resetToForm(nextTab?: "video" | "channel") {
    if (nextTab) setTab(nextTab);
    setResult(null);
    setTestError(null);
    setAuthError(null);
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="free-test-modal-title"
      onClick={handleClose}
    >
      <div
        className="auth-modal"
        style={{ width: "min(560px, 100%)", maxHeight: "92vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth-modal-head">
          <BrandLogo size="sm" variant="light" />
          <button
            type="button"
            className="auth-close-btn"
            onClick={handleClose}
            aria-label="Close test dialog"
          >
            <Icon name="close" />
          </button>
        </div>

        {!result ? (
          <>
            <div className="auth-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "video"}
                className={tab === "video" ? "auth-tab-active" : ""}
                onClick={() => {
                  setTab("video");
                  setTestError(null);
                }}
              >
                Test a Video Free
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "channel"}
                className={tab === "channel" ? "auth-tab-active" : ""}
                onClick={() => {
                  setTab("channel");
                  setTestError(null);
                }}
              >
                Test a Channel Free
              </button>
            </div>

            {tab === "video" ? (
              <form className="auth-email-form" onSubmit={handleRunVideoTest}>
                <h3 id="free-test-modal-title">Test your video free</h3>
                <p className="auth-subcopy" style={{ marginBottom: "10px" }}>
                  Paste your title and optionally upload a thumbnail. No signup required to run.
                </p>

                <label>
                  <span>Video title</span>
                  <input
                    type="text"
                    placeholder="e.g. I Replaced My Paid Apps With 4 Free AI Tools"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    maxLength={150}
                    required
                  />
                  <span style={{ fontSize: "11.5px", color: videoTitle.trim().length > MOBILE_CUTOFF ? "#b91c1c" : "#6b645e" }}>
                    {videoTitle.trim().length}/{MOBILE_CUTOFF} chars {videoTitle.trim().length > MOBILE_CUTOFF ? "(cuts off on phones)" : "(phone-safe)"}
                  </span>
                </label>

                <label>
                  <span>Thumbnail (optional, 16:9)</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ height: "auto", padding: "9px 12px" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (thumbUrl) URL.revokeObjectURL(thumbUrl);
                      setThumbUrl(URL.createObjectURL(file));
                    }}
                  />
                </label>

                {testError && <div className="auth-alert auth-alert-error">{testError}</div>}

                <button
                  type="submit"
                  className="button button-red auth-submit-btn"
                  disabled={running}
                >
                  {running ? "Checking video..." : "See My Video Results →"}
                </button>
              </form>
            ) : (
              <form className="auth-email-form" onSubmit={handleRunChannelTest}>
                <h3 id="free-test-modal-title">Test any YouTube channel free</h3>
                <p className="auth-subcopy" style={{ marginBottom: "10px" }}>
                  Enter a channel @handle or YouTube URL to inspect public packaging &amp; recent titles.
                </p>

                <label>
                  <span>YouTube @handle or channel URL</span>
                  <input
                    type="text"
                    placeholder="e.g. @AliAbdaal or https://youtube.com/@MKBHD"
                    value={channelInput}
                    onChange={(e) => setChannelInput(e.target.value)}
                    required
                  />
                </label>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {["@AliAbdaal", "@MKBHD", "@Fireship"].map((sampleHandle) => (
                    <button
                      key={sampleHandle}
                      type="button"
                      onClick={() => setChannelInput(sampleHandle)}
                      style={{
                        border: "1px solid rgba(10,10,10,0.12)",
                        background: "#faf8f4",
                        borderRadius: "999px",
                        padding: "4px 10px",
                        fontSize: "11.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        color: "#3f3935",
                      }}
                    >
                      {sampleHandle}
                    </button>
                  ))}
                </div>

                {testError && <div className="auth-alert auth-alert-error">{testError}</div>}

                <button
                  type="submit"
                  className="button button-red auth-submit-btn"
                  disabled={running}
                >
                  {running ? "Auditing channel..." : "See Channel Results →"}
                </button>
              </form>
            )}
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "#dc2626",
                }}
              >
                {result.kind === "video" ? "Video Check Ready" : "Channel Check Ready"}
              </span>
              <button
                type="button"
                onClick={() => resetToForm()}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#5b554f",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                ← Test another
              </button>
            </div>

            {result.kind === "video" ? (
              <div
                style={{
                  borderRadius: "14px",
                  background: "#0F0F0F",
                  color: "#ffffff",
                  padding: "14px",
                  border: "1px solid #27272a",
                  display: "grid",
                  gap: "10px",
                }}
              >
                {result.thumbUrl && (
                  <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden", aspectRatio: "16/9" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={result.thumbUrl}
                      alt="Uploaded thumbnail"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        right: "8px",
                        bottom: "8px",
                        background: "rgba(0,0,0,0.85)",
                        color: "#fff",
                        fontSize: "11px",
                        fontWeight: 700,
                        padding: "2px 6px",
                        borderRadius: "4px",
                      }}
                    >
                      14:20
                    </span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px" }}>
                  <div>
                    <div style={{ fontSize: "11px", opacity: 0.65 }}>MOBILE PREVIEW</div>
                    <div style={{ fontSize: "14px", fontWeight: 600, marginTop: "3px" }}>
                      {result.previewTitle}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: "22px", fontWeight: 800, lineHeight: 1 }}>{result.score}</div>
                    <div style={{ fontSize: "10.5px", opacity: 0.65 }}>/ 100</div>
                  </div>
                </div>
                  <div style={{ fontSize: "12.5px", color: result.mobileSafe ? "#86efac" : "#fca5a5" }}>
                  {result.headlineVerdict} · {result.chars}/{MOBILE_CUTOFF} chars
                </div>
                <div
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.12)",
                    paddingTop: "10px",
                    display: "grid",
                    gap: "5px",
                    fontSize: "12px",
                    color: "#e4e4e7",
                  }}
                >
                  <div style={{ fontSize: "10px", opacity: 0.65, fontWeight: 700, textTransform: "uppercase" }}>
                    Quick Fixes (Free)
                  </div>
                  <div>
                    {result.mobileSafe
                      ? "✓ Title fits inside the 50-char mobile feed without cutting off."
                      : `✗ Trim ${result.chars - MOBILE_CUTOFF} chars so the core hook stays visible on phones.`}
                  </div>
                  <div>
                    • Keep faces and bold text out of the bottom-right timer zone (~24% × 26%).
                  </div>
                  <div>
                    • Limit thumbnail text to 2–4 bold words that spark a question (don&apos;t repeat the title).
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  borderRadius: "14px",
                  background: "#0F0F0F",
                  color: "#ffffff",
                  padding: "14px",
                  border: "1px solid #27272a",
                  display: "grid",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {result.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={result.avatarUrl}
                      alt={`${result.title} channel avatar`}
                      style={{ width: "40px", height: "40px", borderRadius: "999px", objectFit: "cover" }}
                    />
                  )}
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 700 }}>{result.title}</div>
                    <div style={{ fontSize: "12px", opacity: 0.7 }}>{result.handle}</div>
                  </div>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "8px",
                    borderTop: "1px solid rgba(255,255,255,0.12)",
                    paddingTop: "10px",
                    fontSize: "12px",
                  }}
                >
                  <div>
                    <div style={{ opacity: 0.6, fontSize: "10px" }}>SUBSCRIBERS</div>
                    <strong>{result.subscriberCount.toLocaleString()}</strong>
                  </div>
                  <div>
                    <div style={{ opacity: 0.6, fontSize: "10px" }}>AVG VIEWS</div>
                    <strong>{result.avgViews.toLocaleString()}</strong>
                  </div>
                  <div>
                    <div style={{ opacity: 0.6, fontSize: "10px" }}>VIDEOS</div>
                    <strong>{result.videoCount.toLocaleString()}</strong>
                  </div>
                </div>
                {result.recentCount > 0 && (
                  <div style={{ fontSize: "12px", color: result.truncatedRecentTitles > 0 ? "#fcd34d" : "#86efac" }}>
                    Checked last {result.recentCount} uploads: {result.truncatedRecentTitles} exceed 50-char mobile cutoff.
                  </div>
                )}
              </div>
            )}

            {/* Locked Deep Breakdown + Ask for Signup */}
            <div
              style={{
                borderRadius: "14px",
                border: "1px solid rgba(229, 56, 27, 0.28)",
                background: "#fff8f6",
                padding: "16px",
              }}
            >
              <h3 id="free-test-modal-title" style={{ fontSize: "17px" }}>
                Save this check &amp; run full AI diagnosis
              </h3>
              <p className="auth-subcopy" style={{ margin: "6px 0 12px", fontSize: "12.5px" }}>
                {result.kind === "video"
                  ? `Get ${result.hiddenFixCount} tailored title & thumbnail rewrites, live feed simulation, and save history with ${FREE.accountCreditsPerMonth} free credits/month.`
                  : `Connect your channel for real baseline benchmarks, Channel DNA, and ${FREE.accountCreditsPerMonth} free monthly credits.`}
              </p>

              {inAppName && (
                <div
                  style={{
                    background: "#FEF3C7",
                    border: "1px solid #F59E0B",
                    color: "#78350F",
                    borderRadius: "10px",
                    padding: "8px 10px",
                    fontSize: "12px",
                    marginBottom: "10px",
                  }}
                >
                  You&apos;re in the {inAppName} browser. Use email below, or{" "}
                  {android ? (
                    <button
                      type="button"
                      onClick={() => {
                        const url = chromeIntentUrl();
                        if (url) window.location.href = url;
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        padding: 0,
                        fontWeight: 700,
                        textDecoration: "underline",
                        cursor: "pointer",
                        color: "inherit",
                      }}
                    >
                      open in Chrome
                    </button>
                  ) : (
                    <span>open in Safari</span>
                  )}
                  .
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

                {authError && <div className="auth-alert auth-alert-error">{authError}</div>}
                {authStatus && <div className="auth-alert auth-alert-ok">{authStatus}</div>}

                <button type="submit" className="button button-red auth-submit-btn" disabled={authLoading}>
                  {authLoading
                    ? "Please wait..."
                    : otpSent
                      ? "Verify & Unlock Full Results →"
                      : "Continue with Email (Free)"}
                </button>
              </form>

              {!inAppName && (
                <>
                  <div className="auth-divider" style={{ margin: "12px 0" }}>
                    <span>or</span>
                  </div>
                  <button
                    type="button"
                    className="auth-google-btn"
                    onClick={handleGoogleSignup}
                    disabled={googleLoading}
                  >
                    <GoogleIcon />
                    <span>{googleLoading ? "Connecting Google..." : "Continue with Google"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="auth-modal-foot">
          <button type="button" className="auth-preview-link" onClick={handleClose}>
            {result ? "Not now" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
