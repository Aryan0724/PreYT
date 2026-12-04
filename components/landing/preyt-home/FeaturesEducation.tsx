"use client";

import Link from "next/link";

interface FeaturesEducationProps {
  onOpenHowWeDoIt: () => void;
}

const contrastSlits = [
  "dim",
  "dim",
  "dim",
  "dim",
  "dim",
  "warm",
  "warm",
  "hot",
  "hot",
  "warm",
  "warm",
  "dim",
  "dim",
  "dim",
] as const;

export function FeaturesEducation({ onOpenHowWeDoIt }: FeaturesEducationProps) {
  return (
    <section className="ref-essentials" id="features">
      <div className="ref-section-header">
        <h2 className="ref-section-h2">What it checks</h2>
        <p className="ref-section-lead">
          Three pre-upload checks grounded in what viewers actually see in YouTube mobile feeds.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
          gap: "16px",
        }}
      >
        {/* 1. Title cutoff */}
        <div className="ac-frame">
          <article className="ac-surface" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
            <div style={{ marginBottom: "18px" }}>
              <div
                style={{
                  borderRadius: "12px",
                  background: "#0F0F0F",
                  border: "1px solid #27272a",
                  padding: "14px",
                  color: "#ffffff",
                }}
              >
                <div style={{ fontSize: "11px", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Phone feed preview
                </div>
                <div style={{ marginTop: "6px", fontSize: "14px", fontWeight: 600, lineHeight: 1.35 }}>
                  I Replaced My Paid Apps With 4 Free AI Tools
                </div>
                <div style={{ marginTop: "8px", fontSize: "12px", color: "#86efac", fontWeight: 600 }}>
                  44/50 chars · Fits, no ellipsis
                </div>
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff", margin: 0 }}>
                Title cutoff
              </h3>
              <p style={{ marginTop: "8px", fontSize: "14px", lineHeight: 1.55, color: "#a1a1aa" }}>
                Mobile feeds cut titles near 50 characters. See the exact cut point.
              </p>
            </div>
          </article>
        </div>

        {/* 2. Duration badge overlap */}
        <div className="ac-frame">
          <article className="ac-surface" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
            <div style={{ marginBottom: "18px" }}>
              <div
                style={{
                  position: "relative",
                  aspectRatio: "16 / 9",
                  borderRadius: "12px",
                  background: "#18181b",
                  border: "1px solid #27272a",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#71717a",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                <span>16:9 Thumbnail Frame</span>
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                    width: "24%",
                    height: "26%",
                    border: "2px dashed #ef4444",
                    background: "rgba(239, 68, 68, 0.22)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      background: "#09090b",
                      color: "#ffffff",
                      fontSize: "10px",
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: "4px",
                    }}
                  >
                    14:20
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff", margin: 0 }}>
                Duration badge overlap
              </h3>
              <p style={{ marginTop: "8px", fontSize: "14px", lineHeight: 1.55, color: "#a1a1aa" }}>
                The bottom-right timestamp covers part of your thumbnail. Check your subject stays clear.
              </p>
              <Link
                href="/youtube-thumbnail-size-and-safe-zone"
                style={{
                  display: "inline-block",
                  marginTop: "10px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#f87171",
                  textDecoration: "underline",
                }}
              >
                Check safe zone →
              </Link>
            </div>
          </article>
        </div>

        {/* 3. Dark mode contrast */}
        <div className="ac-frame">
          <article className="ac-surface" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
            <div style={{ marginBottom: "18px" }}>
              <div
                className="ref-slits-stage"
                aria-hidden="true"
                style={{
                  borderRadius: "12px",
                  background: "#0F0F0F",
                  border: "1px solid #27272a",
                  padding: "20px 14px",
                  minHeight: "106px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {contrastSlits.map((tone, idx) => (
                  <span
                    key={idx}
                    className={`ref-slit-bar ${
                      tone === "hot" ? "is-hot" : tone === "warm" ? "is-warm" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff", margin: 0 }}>
                Dark mode contrast
              </h3>
              <p style={{ marginTop: "8px", fontSize: "14px", lineHeight: 1.55, color: "#a1a1aa" }}>
                Test your thumbnail against YouTube&apos;s #0F0F0F feed.
              </p>
              <button
                type="button"
                onClick={onOpenHowWeDoIt}
                style={{
                  marginTop: "10px",
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#f87171",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                See how feed limits work →
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default FeaturesEducation;
