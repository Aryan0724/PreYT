"use client";

import Link from "next/link";

export interface PublicTestimonial {
  id: string;
  creatorName: string;
  channelHandle: string;
  subscriberCount: string;
  quote: string;
  isFeatured?: boolean;
}

export function CustomerReviews({
  onSeeMethod,
}: {
  onJumpToAudit?: () => void;
  onSeeMethod?: () => void;
  testimonials?: PublicTestimonial[];
  heading?: string;
  subheading?: string;
  rating?: string;
  ratingLabel?: string;
}) {
  return (
    <section
      aria-label="Launch and measurement notes"
      style={{
        maxWidth: "960px",
        margin: "0 auto",
        padding: "28px 20px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "14px",
        }}
      >
        <div
          style={{
            borderRadius: "14px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            background: "rgba(255, 255, 255, 0.03)",
            padding: "18px 20px",
            fontSize: "14px",
            lineHeight: 1.55,
            color: "rgba(255, 255, 255, 0.86)",
          }}
        >
          Just launched. No testimonials yet. Feedback goes straight to the{" "}
          <Link
            href="/roadmap"
            style={{ color: "#ffffff", fontWeight: 600, textDecoration: "underline" }}
          >
            roadmap
          </Link>
          .
        </div>

        <div
          style={{
            borderRadius: "14px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            background: "rgba(255, 255, 255, 0.03)",
            padding: "18px 20px",
            fontSize: "14px",
            lineHeight: 1.55,
            color: "rgba(255, 255, 255, 0.86)",
          }}
        >
          Limits come from measured YouTube mobile feeds.{" "}
          {onSeeMethod ? (
            <button
              type="button"
              onClick={onSeeMethod}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                color: "#ffffff",
                fontWeight: 600,
                textDecoration: "underline",
                cursor: "pointer",
                fontSize: "inherit",
              }}
            >
              See the method →
            </button>
          ) : (
            <Link
              href="/#how-we-do-it"
              style={{ color: "#ffffff", fontWeight: 600, textDecoration: "underline" }}
            >
              See the method →
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
