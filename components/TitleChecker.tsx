"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { track, trackOnce } from "@/lib/analytics";
import { FREE } from "@/lib/plans";

export const MOBILE_CUTOFF = 50;

const SAMPLE_TITLE = "I Replaced My Paid Apps With 4 Free AI Tools";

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

function getRunsCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    return parseInt(localStorage.getItem("preyt_free_runs") || "0", 10) || 0;
  } catch {
    return 0;
  }
}

function incrementRunsCount(): number {
  if (typeof window === "undefined") return 1;
  try {
    const next = getRunsCount() + 1;
    localStorage.setItem("preyt_free_runs", String(next));
    return next;
  } catch {
    return 1;
  }
}

export default function TitleChecker({
  source = "hero",
  inputRef,
  onSaveReport,
  onLimitReached,
  showPreFilledSample = false,
  initialTitle = "",
}: {
  source?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onSaveReport?: () => void;
  onLimitReached?: () => void;
  showPreFilledSample?: boolean;
  initialTitle?: string;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [checkedOnce, setCheckedOnce] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const trimmed = title.trim();
  const isShowingSample = showPreFilledSample && trimmed.length === 0;
  const r = analyze(isShowingSample ? SAMPLE_TITLE : title);

  useEffect(() => {
    clearTimeout(timer.current);
    if (trimmed.length >= 10) {
      timer.current = setTimeout(() => {
        trackOnce("tool_use", "tool_use", {
          tool: "title_checker",
          chars: trimmed.length,
          source,
        });
      }, 1500);
    }
    return () => clearTimeout(timer.current);
  }, [trimmed, source]);

  function handleCheckSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = trimmed || SAMPLE_TITLE;
    if (!trimmed) {
      setTitle(SAMPLE_TITLE);
    }
    setCheckedOnce(true);
    track("cta_click", { location: source, label: "check_title" });
    trackOnce("tool_use", "tool_use", {
      tool: "title_checker",
      chars: target.length,
      source,
    });
    const nextRuns = incrementRunsCount();
    if (nextRuns >= FREE.noLoginChecks) {
      track("free_limit_hit", { tool: "title_checker", runs: nextRuns });
      if (onLimitReached) {
        onLimitReached();
      }
    }
  }

  const isOver = r.len > MOBILE_CUTOFF;
  const displayResult = isShowingSample || trimmed.length > 0 || checkedOnce;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "590px",
        margin: "24px auto 0",
        textAlign: "left",
        position: "relative",
        zIndex: 5,
      }}
    >
      <form
        onSubmit={handleCheckSubmit}
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          alignItems: "stretch",
        }}
      >
        <label htmlFor="tc-input" className="sr-only">
          Paste your title
        </label>
        <input
          id="tc-input"
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Paste your title"
          maxLength={150}
          style={{
            flex: "1 1 280px",
            borderRadius: "12px",
            border: "1px solid #d1d5db",
            background: "#ffffff",
            color: "#111827",
            padding: "13px 16px",
            fontSize: "15.5px",
            lineHeight: 1.4,
            boxShadow: "0 4px 16px rgba(17, 24, 39, 0.06)",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            borderRadius: "12px",
            background: "#e5381b",
            color: "#ffffff",
            border: "none",
            padding: "13px 20px",
            fontSize: "15px",
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 14px rgba(229, 56, 27, 0.25)",
          }}
        >
          Check title
        </button>
      </form>

      <div
        style={{
          marginTop: "8px",
          fontSize: "13px",
          fontWeight: 500,
          color: isOver ? "#b91c1c" : "#4b5563",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <span>{FREE.noLoginChecks} free checks. No account needed.</span>
        {trimmed.length > 0 && (
          <span>
            {r.len}/{MOBILE_CUTOFF} chars {isOver ? "· Cut off on phones" : "· Fits, no ellipsis"}
          </span>
        )}
      </div>

      {displayResult && (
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
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
              fontSize: "11px",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            <span style={{ opacity: 0.65 }}>
              {isShowingSample ? "Sample result · Phone feed preview" : "Phone feed preview"}
            </span>
            <span style={{ color: isOver ? "#fca5a5" : "#86efac", fontWeight: 700 }}>
              {r.len}/{MOBILE_CUTOFF} chars · {isOver ? "Cut off with …" : "Fits, no ellipsis"}
            </span>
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
            <div style={{ marginTop: "10px", fontSize: "13px", color: "#86efac" }}>
              Fits mobile YouTube feed without truncation.
            </div>
          )}
        </div>
      )}

      {(trimmed.length >= 10 || isShowingSample) && (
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
            href={
              trimmed.length >= 10
                ? `/tools/packaging-audit?title=${encodeURIComponent(trimmed)}`
                : "/youtube-thumbnail-size-and-safe-zone"
            }
            onClick={() => track("cta_click", { location: source, label: "check_thumbnail" })}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "10px",
              background: "#111827",
              color: "#ffffff",
              padding: "10px 16px",
              fontSize: "13.5px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Check my thumbnail too →
          </Link>

          {onSaveReport && trimmed.length >= 10 && (
            <button
              type="button"
              onClick={() => {
                track("cta_click", { location: source, label: "save_report" });
                onSaveReport();
              }}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                color: "#374151",
                fontSize: "13px",
                fontWeight: 500,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Create a free account to save results
            </button>
          )}
        </div>
      )}
    </div>
  );
}
