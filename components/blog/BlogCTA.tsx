"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, X } from "lucide-react";
import TitleChecker from "@/components/TitleChecker";
import { trackFunnelEvent, trackFunnelOnce } from "@/lib/analytics/events";

export type BlogCtaPosition = "top" | "inline" | "end" | "sticky";

function resolveEndCta(category: string, slug: string): {
  sentence: string;
  button: string;
  href: string;
} {
  const s = slug.toLowerCase();
  const c = category.toLowerCase();

  if (s.includes("best-time-to-upload") || s.includes("subscribers")) {
    return {
      sentence: "Before you upload, run the title and thumbnail through one pre-upload check.",
      button: "Check my upload package",
      href: "/tools/packaging-audit",
    };
  }
  if (s.includes("who-viewed")) {
    return {
      sentence: "You can't see who watched, but you can see which packaging earns clicks on a channel.",
      button: "Audit a channel's packaging",
      href: "/tools/channel-audit",
    };
  }
  if (c.includes("title") || c.includes("thumbnail") || c.includes("seo")) {
    return {
      sentence: "See where mobile feeds cut off your title before you publish.",
      button: "Test your title on a phone preview",
      href: "/youtube-title-length-checker",
    };
  }
  if (c.includes("strategy") || /hook|retention|30s|flop|drop/.test(s)) {
    return {
      sentence: "Make sure your opening 30 seconds deliver on what your title promised.",
      button: "Check if your first 30 seconds match your title",
      href: "/tools/hook-checker",
    };
  }
  if (c.includes("competitor") || c.includes("research") || /gap|outlier/.test(s)) {
    return {
      sentence: "Spot viewer questions your niche has not answered clearly yet.",
      button: "Find content gaps in your niche",
      href: "/youtube-content-gap-finder",
    };
  }
  return {
    sentence: "Preview how your title looks on a phone screen before hitting upload.",
    button: "Before you upload, preview your title",
    href: "/youtube-title-length-checker",
  };
}

export function BlogCTA({
  position,
  slug,
  category = "",
}: {
  position: BlogCtaPosition;
  slug: string;
  category?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [stickyDismissed, setStickyDismissed] = useState(false);
  const [email, setEmail] = useState("");
  const [captureStatus, setCaptureStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [captureError, setCaptureError] = useState("");

  useEffect(() => {
    if (position === "sticky") return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          trackFunnelOnce(`blog_cta_view:${position}:${slug}`, "blog_cta_view", {
            position,
            slug,
          });
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [position, slug]);

  useEffect(() => {
    if (position !== "sticky" || typeof window === "undefined") return;
    const onScroll = () => {
      try {
        if (sessionStorage.getItem("preyt_blog_sticky_dismissed") === "1") {
          setStickyDismissed(true);
          return;
        }
      } catch {}
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      if (window.scrollY / docHeight >= 0.4) {
        setStickyVisible(true);
        trackFunnelOnce(`blog_cta_view:sticky:${slug}`, "blog_cta_view", {
          position: "sticky",
          slug,
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [position, slug]);

  if (position === "top") {
    return (
      <div ref={ref} className="bg-[#141414] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-center text-xs">
          <Link
            href="/youtube-title-length-checker"
            onClick={() => trackFunnelEvent("blog_cta_click", { position: "top", slug })}
            className="font-medium text-neutral-100 hover:text-white underline-offset-2 hover:underline truncate"
          >
            Free tool: check how your title looks on a phone →
          </Link>
        </div>
      </div>
    );
  }

  if (position === "inline") {
    return (
      <div
        ref={ref}
        className="my-8 rounded-2xl border border-[#e6e0d4] bg-[#FAF8F4] p-5 sm:p-6 space-y-2"
      >
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#e5381b]">
          Quick Title Check · Free
        </div>
        <h3 className="text-base sm:text-lg font-bold text-neutral-950">
          See where phones cut off your title
        </h3>
        <TitleChecker source="blog_inline" />
      </div>
    );
  }

  if (position === "sticky") {
    if (!stickyVisible || stickyDismissed) return null;
    return (
      <div
        ref={ref}
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#141414] text-white border-t border-white/15 px-4 py-3 flex items-center justify-between gap-3 shadow-lg"
      >
        <Link
          href="/youtube-title-length-checker"
          onClick={() => trackFunnelEvent("blog_cta_click", { position: "sticky", slug })}
          className="text-xs font-semibold text-white truncate flex-1"
        >
          Free tool: check how your title looks on a phone →
        </Link>
        <button
          type="button"
          aria-label="Dismiss bar"
          onClick={() => {
            setStickyDismissed(true);
            try {
              sessionStorage.setItem("preyt_blog_sticky_dismissed", "1");
            } catch {}
          }}
          className="p-1 text-neutral-400 hover:text-white shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // position === "end"
  const endCopy = resolveEndCta(category, slug);

  async function handleChecklistSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim();
    if (!clean) return;
    setCaptureStatus("sending");
    setCaptureError("");
    try {
      const res = await fetch("/api/capture-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean, source: `blog:${slug}`, kind: "checklist" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Could not send checklist.");
      }
      setCaptureStatus("sent");
      trackFunnelEvent("email_capture_submit", { slug });
    } catch (err) {
      setCaptureStatus("error");
      setCaptureError(err instanceof Error ? err.message : "Could not send right now.");
    }
  }

  return (
    <div
      ref={ref}
      id="newsletter"
      className="my-8 p-6 sm:p-7 rounded-2xl bg-[#141414] text-white border border-neutral-800 space-y-5 shadow-sm"
    >
      <div className="space-y-2">
        <p className="text-base sm:text-lg font-bold text-white leading-snug">{endCopy.sentence}</p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={endCopy.href}
            onClick={() => trackFunnelEvent("blog_cta_click", { position: "end", slug })}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] text-white font-bold text-xs uppercase tracking-wider transition-colors"
          >
            <span>{endCopy.button}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/login?redirect=%2Fonboarding"
            onClick={() =>
              trackFunnelEvent("blog_end_signup_clicked", {
                post: slug,
                slug,
                location: "article_end",
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/20 hover:border-white/50 text-white font-semibold text-xs transition-colors"
          >
            <span>Create free account</span>
          </Link>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-2.5">
        <div className="text-xs font-semibold text-neutral-300">
          Or get our pre-upload checklist by email:
        </div>
        {captureStatus === "sent" ? (
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Sent! Check your inbox for the pre-upload checklist.</span>
          </div>
        ) : (
          <form onSubmit={handleChecklistSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@channel.com"
                aria-label="Email for pre-upload checklist"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-neutral-400 text-xs focus:outline-none focus:border-white"
              />
            </div>
            <button
              type="submit"
              disabled={captureStatus === "sending"}
              className="px-4 py-2.5 rounded-xl bg-white text-neutral-950 hover:bg-neutral-200 font-bold text-xs shrink-0 cursor-pointer disabled:opacity-60"
            >
              {captureStatus === "sending" ? "Sending..." : "Send checklist"}
            </button>
          </form>
        )}
        {captureError && <p className="text-xs text-red-400">{captureError}</p>}
      </div>
    </div>
  );
}
