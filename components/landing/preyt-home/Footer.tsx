"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandLogo, BrandMark } from "./BlackHole";
import { navItems } from "./Header";
import { Icon } from "./Icons";

export function Footer({
  onOpenAuth,
  onNavigate,
}: {
  onOpenAuth: () => void;
  onNavigate: (href: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;
    setSubmitting(true);
    setSubError(null);
    try {
      const res = await fetch("/api/capture-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          kind: "newsletter",
          source: "homepage-footer",
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Could not subscribe right now.");
      }
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      setSubError(err instanceof Error ? err.message : "Subscription failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="section cta-cream">
        <div className="cta-cream-inner">
          <div className="cta-cream-badge">
            <BrandMark />
          </div>
          <h2>Don’t let a cut-off title waste 40 hours of filming</h2>
          <p>
            Check your next YouTube title, thumbnail safe zones, dark-mode contrast, and opening
            hook in 30 seconds. Sign in with Google or email to launch your workspace.
          </p>
          <button type="button" className="button button-dark" onClick={onOpenAuth}>
            Test Your Next Video <Icon name="arrow" />
          </button>
        </div>
      </section>

      <footer className="section footer-cream" id="footer">
        <div className="footer-brand">
          <a
            className="brand footer-brand-pill"
            href="#top"
            aria-label="preYT home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#top");
            }}
          >
            <BrandLogo />
          </a>
          <p>
            The pre-upload YouTube packaging studio for creators, thumbnail designers, and
            channel teams.
          </p>
        </div>
        <div>
          <b>Navigation</b>
          {navItems.map((item) => (
            <a
              href={item.href}
              key={item.label}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.href);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
        <div>
          <b>For Creators</b>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#features");
            }}
          >
            Packaging Audit
          </a>
          <a
            href="#how-we-do-it"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#how-we-do-it");
            }}
          >
            6 Core Safeguards
          </a>
          <a
            href="#outliers"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#outliers");
            }}
          >
            10× Outlier Library
          </a>
          <a
            href="#ai"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#ai");
            }}
          >
            PreYT AI Hooks
          </a>
          <a
            href="#blogs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#blogs");
            }}
          >
            Research Guides
          </a>
          <a
            href="#comparisons"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#comparisons");
            }}
          >
            Comparison Pages
          </a>
          <a
            href="#case-logs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#case-logs");
            }}
          >
            Case Study Logs
          </a>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#pricing");
            }}
          >
            Plans &amp; Pricing
          </a>
        </div>
        <form onSubmit={handleSubscribe}>
          <b>What&apos;s new, straight to you</b>
          <label>
            <input
              type="email"
              placeholder="creator@channel.com"
              aria-label="Email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (subscribed) setSubscribed(false);
              }}
              required
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Subscribe"}
            </button>
          </label>
          <small>
            {subError
              ? subError
              : subscribed
                ? "Subscribed! Check your inbox for this week's packaging breakdown."
                : "1 short note a week on titles, thumbnails, and CTR benchmarks."}
          </small>
        </form>
        <div className="copyright-cream">
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span>
              © 2026 preYT · Integral Groups. Operates in compliance with YouTube Data API Services.
            </span>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "14px",
                fontSize: "12.5px",
                opacity: 0.85,
              }}
            >
              <Link href="/blog">Creator Blog</Link>
              <Link href="/tools/youtube-feed-preview">Feed Preview Tool</Link>
              <Link href="/youtube-thumbnail-analyzer">Thumbnail Analyzer</Link>
              <Link href="/youtube-title-analyzer">Title Analyzer</Link>
              <Link href="/comparisons/preyt-vs-vidiq-tubebuddy">PreYT vs vidIQ &amp; TubeBuddy</Link>
              <Link href="/vs/1of10">PreYT vs 1of10</Link>
              <Link href="/roadmap">Roadmap</Link>
              <Link href="/help-center">Help Center</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
              <Link href="/legal/youtube-api-compliance">API Compliance</Link>
              <Link href="/contact">Contact</Link>
            </div>
          </div>
          <strong className="footer-watermark" aria-hidden="true">
            preYT
          </strong>
        </div>
      </footer>
    </>
  );
}
