"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthModal } from "@/components/landing/preyt-home/AuthModal";
import { trackFunnelEvent, trackFunnelOnce } from "@/lib/analytics/events";
import { useSignedIn } from "@/lib/tools/usage-limit";

export const MOBILE_CUTOFF = 50;

function analyze(t: string) {
  const s = t.trim();
  const letters = s.replace(/[^A-Za-z]/g, "");
  const capsRatio = letters.length ? letters.replace(/[^A-Z]/g, "").length / letters.length : 0;
  const emoji = (s.match(/\p{Extended_Pictographic}/gu) || []).length;
  const flags: string[] = [];
  if (s.length > MOBILE_CUTOFF) {
    flags.push(`Cut off on phones after ${MOBILE_CUTOFF} characters. Move the key words earlier.`);
  }
  if (s.length > 0 && s.length < 25) {
    flags.push("Very short. Add the specific payoff or number.");
  }
  if (capsRatio > 0.6 && letters.length > 8) {
    flags.push("Mostly capital letters. Harder to read in a feed.");
  }
  if (emoji > 2) {
    flags.push("More than 2 emoji. They add noise on small screens.");
  }
  if (s.length > 0 && !/\d/.test(s)) {
    flags.push("No number. A specific number often clarifies the promise.");
  }
  const preview = s.length > MOBILE_CUTOFF ? s.slice(0, MOBILE_CUTOFF).trimEnd() + "…" : s;
  return { len: s.length, preview, flags };
}

export default function TitleChecker({
  source = "hero",
  inputRef,
  onSaveReport,
  initialTitle = "",
}: {
  source?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onSaveReport?: () => void;
  initialTitle?: string;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [authOpen, setAuthOpen] = useState(false);
  const isSignedIn = useSignedIn();
  const pathname = usePathname() || "/";
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const r = analyze(title);
  const trimmed = title.trim();
  // On dedicated tool pages, sign-in returns to the tool so the creator keeps testing.
  // On blog/comparison pages it continues into the activation onboarding flow.
  const isToolPage = pathname.startsWith("/youtube-") || pathname.startsWith("/tools/");
  const authRedirect = isToolPage ? pathname : "/onboarding";

  useEffect(() => {
    clearTimeout(timer.current);
    if (trimmed.length >= 10) {
      timer.current = setTimeout(() => {
        trackFunnelOnce(`tool_use:title_checker:${source}`, "tool_use", {
          tool: "title_checker",
          chars: trimmed.length,
          source,
        });
        trackFunnelOnce(`tool_result_view:title_checker:${source}`, "tool_result_view", {
          tool: "title_checker",
          source,
        });
      }, 1500);
    }
    return () => clearTimeout(timer.current);
  }, [trimmed, source]);

  const isOver = r.len > MOBILE_CUTOFF;

  return (
    <>
    <div
      style={{
        width: "100%",
        maxWidth: "576px",
        margin: "24px auto 0",
        textAlign: "left",
        position: "relative",
        zIndex: 5,
      }}
    >
      <label htmlFor="tc-input" className="sr-only">
        Your YouTube title
      </label>
      <input
        id="tc-input"
        ref={inputRef}
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Paste your video title here"
        maxLength={100}
        style={{
          width: "100%",
          borderRadius: "12px",
          border: "1px solid #d1d5db",
          background: "#ffffff",
          color: "#111827",
          padding: "14px 16px",
          fontSize: "16px",
          lineHeight: 1.4,
          boxShadow: "0 4px 16px rgba(17, 24, 39, 0.06)",
          outline: "none",
        }}
      />
      <div
        style={{
          marginTop: "6px",
          fontSize: "13px",
          fontWeight: 500,
          color: isOver ? "#b91c1c" : "#4b5563",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>
          {r.len}/100 characters (phone-safe ≤{MOBILE_CUTOFF})
        </span>
        {isOver && <span>Truncated on phones</span>}
      </div>

      {r.len > 0 && (
        <div
          style={{
            marginTop: "14px",
            borderRadius: "12px",
            background: "#0F0F0F",
            padding: "16px",
            color: "#ffffff",
            border: "1px solid #27272a",
          }}
        >
          <div style={{ fontSize: "11px", opacity: 0.65, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Phone feed preview
          </div>
          <div style={{ marginTop: "6px", fontWeight: 600, fontSize: "15px", lineHeight: 1.35 }}>
            {r.preview}
          </div>
          {r.flags.length > 0 ? (
            <ul
              style={{
                marginTop: "12px",
                paddingLeft: "18px",
                fontSize: "13px",
                lineHeight: 1.5,
                color: "rgba(255,255,255,0.9)",
                listStyleType: "disc",
              }}
            >
              {r.flags.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : (
            <div style={{ marginTop: "12px", fontSize: "13px", color: "#86efac" }}>
              No issues found in this quick check.
            </div>
          )}
        </div>
      )}

      {r.len >= 10 && (
        <div
          style={{
            marginTop: "14px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <Link
            href={`/tools/packaging-audit?title=${encodeURIComponent(trimmed)}`}
            onClick={() => trackFunnelEvent("cta_click", { location: source, label: "check_thumbnail" })}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "10px",
              background: "#111827",
              color: "#ffffff",
              padding: "11px 18px",
              fontSize: "14px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Check my thumbnail too →
          </Link>

          {isSignedIn ? (
            <Link
              href="/dashboard"
              onClick={() =>
                trackFunnelEvent("cta_click", { location: source, label: "open_dashboard" })
              }
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "10px",
                background: "#ffffff",
                border: "1px solid #d1d5db",
                color: "#111827",
                padding: "10px 16px",
                fontSize: "13.5px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Open dashboard →
            </Link>
          ) : onSaveReport ? (
            <button
              type="button"
              onClick={() => {
                trackFunnelEvent("cta_click", { location: source, label: "save_report" });
                onSaveReport();
              }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                color: "#374151",
                fontSize: "13.5px",
                fontWeight: 500,
                textDecoration: "underline",
                textUnderlineOffset: "3px",
                cursor: "pointer",
              }}
            >
              Create a free account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                trackFunnelEvent("cta_click", { location: source, label: "create_free_account" });
                setAuthOpen(true);
              }}
              aria-haspopup="dialog"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "10px",
                background: "#ffffff",
                border: "1px solid #d1d5db",
                color: "#111827",
                padding: "10px 16px",
                fontSize: "13.5px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Create free account
            </button>
          )}
        </div>
      )}
    </div>
    {authOpen && (
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        trigger="title_checker"
        redirectPath={authRedirect}
        context={`title_checker:${source}`}
      />
    )}
    </>
  );
}
