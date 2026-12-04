"use client";

import { useState } from "react";
import Link from "next/link";
import { Youtube, Instagram } from "lucide-react";
import { BrandLogo, BrandMark } from "./BlackHole";
import { navItems } from "./Header";
import { Icon } from "./Icons";

export function Footer({
  onOpenAuth,
  onJumpToChecker,
  onNavigate,
  hideCtaBanner = false,
}: {
  onOpenAuth: () => void;
  onJumpToChecker?: () => void;
  onNavigate: (href: string) => void;
  hideCtaBanner?: boolean;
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
      {!hideCtaBanner && (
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
            <button
              type="button"
              className="button button-dark"
              onClick={onJumpToChecker || onOpenAuth}
            >
              {onJumpToChecker ? "Check My Title Free" : "Test Your Next Video"} <Icon name="arrow" />
            </button>
          </div>
        </section>
      )}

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
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "12px" }}>
            <a
              href="https://www.youtube.com/channel/UCbVJJmTga7lv-ZdjDDXf4Zg"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="PreYT on YouTube"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "1px solid rgba(25,25,25,0.16)",
                background: "rgba(255,255,255,0.7)",
                fontSize: "12px",
                fontWeight: 600,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <Youtube size={14} />
              <span>YouTube</span>
            </a>
            <a
              href="https://www.instagram.com/pre_youtube/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="PreYT on Instagram"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "1px solid rgba(25,25,25,0.16)",
                background: "rgba(255,255,255,0.7)",
                fontSize: "12px",
                fontWeight: 600,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <Instagram size={14} />
              <span>Instagram</span>
            </a>
          </div>
          <div
            style={{
              marginTop: "14px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
            }}
            aria-label="Directory listings"
          >
            <a
              href="https://dodolaunch.com/p/preyt?ref=badge"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-block" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://dodolaunch.com/badge/preyt?theme=light"
                alt="PreYT on DodoLaunch"
                width={104}
                height={28}
                style={{ height: "28px", width: "auto" }}
              />
            </a>
            <a
              href="https://fazier.com/launches/preyt.integralgroups.in"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-block" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light"
                alt="Fazier badge"
                width={88}
                height={28}
                style={{ height: "28px", width: "auto" }}
              />
            </a>
            <a
              href="https://twelve.tools"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-block" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://twelve.tools/badge1-light.svg"
                alt="Twelve Tools"
                width={104}
                height={28}
                style={{ height: "28px", width: "auto" }}
              />
            </a>
            <a
              href="https://peerpush.com/p/preyt"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-block" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://peerpush.com/p/preyt/badge.png"
                alt="PeerPush"
                width={100}
                height={28}
                style={{ height: "28px", width: "auto" }}
              />
            </a>
            <a
              href="https://launchaf.com/"
              target="_blank"
              rel="noopener noreferrer"
              data-launchaf-badge="true"
              style={{ display: "inline-block" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://launchaf.com/api/badge/light?v=launchaf-blue-2026-2"
                alt="LaunchAF"
                width={100}
                height={28}
                style={{ height: "28px", width: "auto" }}
              />
            </a>
            <a
              href="https://builtbyindies.com/products/preyt?utm_source=badge&utm_medium=embed&utm_campaign=live"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-block" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://builtbyindies.com/badge/2f9751b0-5581-4040-b0d5-04fe62c25cf3.svg?theme=dark&count=0"
                alt="BuiltByIndies"
                height={28}
                style={{ height: "28px", width: "auto" }}
              />
            </a>
          </div>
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
            Breakout Title Library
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
              <Link href="/youtube-title-length-checker">Title Length Checker</Link>
              <Link href="/youtube-title-character-counter">Title Character Counter</Link>
              <Link href="/youtube-thumbnail-size-and-safe-zone">Thumbnail Safe Zone</Link>
              <Link href="/comparisons/preyt-vs-vidiq-tubebuddy">PreYT vs vidIQ &amp; TubeBuddy</Link>
              <Link href="/vidiq-alternative-free">vidIQ Free Alternative</Link>
              <Link href="/tubebuddy-alternative-free">TubeBuddy Free Alternative</Link>
              <Link href="/vs/1of10">PreYT vs 1of10</Link>
              <Link href="/roadmap">Roadmap</Link>
              <Link href="/help-center">Help Center</Link>
              <Link href="/legal/privacy">Privacy</Link>
              <Link href="/legal/terms">Terms</Link>
              <Link href="/legal/refund">Refund Policy</Link>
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
