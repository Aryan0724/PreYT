"use client"

import Link from "next/link"
import { ArrowRight, CheckCircle2, Layers, Sparkles } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { FREE } from "@/lib/plans"
import { getOfferTool, PAGE_OFFER_OVERRIDES } from "@/lib/conversion/offer-tools"

const SHORT_TOOL_CARD_COPY: Record<
  string,
  { headline: string; summary: string; button: string }
> = {
  "thumbnail-analyzer": {
    headline: "Test your thumbnail now",
    summary: "Check mobile readability, contrast, and the duration-badge corner in seconds.",
    button: "Test your thumbnail",
  },
  "thumbnail-tester": {
    headline: "Compare two thumbnails side by side",
    summary: "Preview two designs in a simulated YouTube feed before you upload.",
    button: "Compare thumbnails",
  },
  "title-analyzer": {
    headline: "Check your title cutoff now",
    summary: "See where mobile feeds cut off your title so the hook stays visible.",
    button: "Check your title",
  },
  "public-feed-previewer": {
    headline: "Preview your video in the feed",
    summary: "See your thumbnail and title together at phone size with YouTube badges.",
    button: "Preview in feed",
  },
  "packaging-audit": {
    headline: "Audit your title and thumbnail together",
    summary: "Run a quick pre-upload check on cutoffs, contrast, and safe zones.",
    button: "Audit your video",
  },
  "idea-generator": {
    headline: "Generate video ideas for your niche",
    summary: "Get topic angles matched to what viewers already search for.",
    button: "Generate ideas",
  },
  "content-gap-finder": {
    headline: "Find topics your niche missed",
    summary: "Spot viewer questions that existing videos do not answer clearly.",
    button: "Find content gaps",
  },
  "hook-checker": {
    headline: "Check your first 30 seconds",
    summary: "Make sure your opening lines match what your title promises.",
    button: "Check your hook",
  },
  "topic-volume": {
    headline: "Check search demand for your topic",
    summary: "See what viewers actually search for before you spend time filming.",
    button: "Check topic demand",
  },
  "outlier-finder": {
    headline: "Find breakout videos in your niche",
    summary: "Spot uploads outperforming their channel average so you can study what worked.",
    button: "Find outliers",
  },
  "channel-audit": {
    headline: "Audit any YouTube channel",
    summary: "Inspect upload averages, titles, and packaging patterns by @handle.",
    button: "Audit a channel",
  },
}

/**
 * Compact inline tool launcher card — replaces full-screen embedded dashboards
 * inside blog articles so readers stay focused and jump to the tool when ready.
 */
export function BlogCompactToolCard({
  toolId,
  postSlug,
  caption,
}: {
  toolId: string
  postSlug: string
  caption?: string
}) {
  const tool = getOfferTool(toolId)
  const short = SHORT_TOOL_CARD_COPY[toolId] ?? {
    headline: tool.headline,
    summary: tool.body,
    button: tool.button,
  }

  return (
    <div className="my-7 rounded-2xl border border-[#e6e0d4] bg-[#FAF8F4] p-5 sm:p-6 shadow-2xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#e5381b]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{caption || "Free Tool · No Signup"}</span>
          </div>
          <h4 className="text-lg font-bold text-neutral-950 leading-snug">
            {short.headline}
          </h4>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-xl">
            {short.summary}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-0.5 text-[11px] font-medium text-neutral-700">
            {tool.points.slice(0, 3).map((point) => (
              <span key={point} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{point}</span>
              </span>
            ))}
          </div>
        </div>

        <Link
          href={tool.href}
          onClick={() =>
            trackFunnelEvent("blog_inline_cta_clicked", {
              post: postSlug,
              tool: tool.id,
              location: "compact_tool_card",
              href: tool.href,
            })
          }
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors shadow-xs"
        >
          <span>{short.button}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  )
}

type BlogCtaProps = {
  href: string
  eyebrow: string
  headline: string
  body: string
  button: string
  postSlug: string
  tool?: string
  variant?: "early" | "inline" | "card"
}

/**
 * Short, scannable conversion callout used in blog articles.
 */
export function BlogToolCta({
  href,
  eyebrow,
  headline,
  body,
  button,
  postSlug,
  tool,
  variant = "card",
}: BlogCtaProps) {
  const override = PAGE_OFFER_OVERRIDES[postSlug]
  const copy = {
    href: override?.href ?? href,
    eyebrow: override?.eyebrow ?? eyebrow,
    headline: override?.headline ?? headline,
    body: override?.body ?? body,
    button: override?.button ?? button,
  }
  const ctaTool = override?.toolId ?? tool ?? "unknown"
  const signupHref = `/login?redirect=${encodeURIComponent(copy.href)}`

  if (variant === "early" || variant === "inline") {
    return (
      <div className="my-7 rounded-2xl border border-[#e6e0d4] bg-[#FAF8F4] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#e5381b]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{copy.eyebrow} · {FREE.noLoginChecks} Free Checks</span>
            </div>
            <h4 className="text-base sm:text-lg font-bold leading-snug text-neutral-950">
              {copy.headline}
            </h4>
            <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-neutral-600 line-clamp-2">
              {copy.body}
            </p>
          </div>
          <Link
            href={copy.href}
            onClick={() =>
              trackFunnelEvent(
                variant === "early" ? "blog_cta_click" : "blog_inline_cta_clicked",
                {
                  post: postSlug,
                  slug: postSlug,
                  position: variant,
                  tool: ctaTool,
                  location: variant,
                  href: copy.href,
                }
              )
            }
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
          >
            <span>{copy.button}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="my-8 p-6 sm:p-7 rounded-2xl bg-[#141414] text-white border border-neutral-800 space-y-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#ff734a] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[#ff734a]" />
          <span>Ready to check your video?</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-semibold text-neutral-200">
          Free · No card required
        </span>
      </div>
      <h4 className="text-xl font-bold text-white tracking-tight">{copy.headline}</h4>
      <p className="text-sm text-neutral-300 leading-relaxed max-w-xl">{copy.body}</p>
      <div className="pt-1 flex flex-wrap items-center gap-3">
        <Link
          href={copy.href}
          onClick={() =>
            trackFunnelEvent("blog_tool_cta_clicked", {
              post: postSlug,
              tool: ctaTool,
              location: "article",
              href: copy.href,
            })
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-xs"
        >
          <span>{copy.button}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href={signupHref}
          onClick={() =>
            trackFunnelEvent("blog_end_signup_clicked", {
              post: postSlug,
              tool: ctaTool,
              location: "article_end",
              href: signupHref,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 hover:border-white/50 text-white font-semibold text-xs transition-colors"
        >
          Unlock {FREE.accountCreditsPerMonth} free credits/mo
        </Link>
      </div>
    </div>
  )
}

/**
 * Primary sticky sidebar CTA: short, crisp, high-contrast.
 */
export function BlogSidebarCta({
  href,
  eyebrow,
  headline,
  body,
  button,
  postSlug,
  tool,
}: BlogCtaProps) {
  const override = PAGE_OFFER_OVERRIDES[postSlug]
  const targetHref = override?.href ?? href
  const ctaTool = override?.toolId ?? tool ?? "unknown"
  const signupHref = `/login?redirect=${encodeURIComponent(targetHref)}`

  return (
    <div className="p-5 bg-[#141414] text-white rounded-2xl space-y-3 shadow-md border border-neutral-800">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono text-[#ff734a] font-bold uppercase tracking-wider">
          {override?.eyebrow ?? eyebrow}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-neutral-200">
          FREE
        </span>
      </div>
      <h4 className="text-base font-bold leading-snug text-white">{override?.headline ?? headline}</h4>
      <p className="text-xs text-neutral-300 leading-relaxed">{override?.body ?? body}</p>
      <Link
        href={targetHref}
        onClick={() =>
          trackFunnelEvent("blog_sidebar_cta_clicked", {
            post: postSlug,
            tool: ctaTool,
            location: "sidebar",
            href: targetHref,
          })
        }
        className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] text-white font-bold text-xs uppercase tracking-wider transition-colors mt-1"
      >
        <span>{override?.button ?? button}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
      <Link
        href={signupHref}
        onClick={() =>
          trackFunnelEvent("blog_sidebar_signup_clicked", {
            post: postSlug,
            tool: ctaTool,
            location: "sidebar",
            href: signupHref,
          })
        }
        className="block text-center text-[11px] font-medium text-neutral-300 hover:text-white transition-colors pt-0.5"
      >
        Free account · {FREE.accountCreditsPerMonth} credits/mo →
      </Link>
    </div>
  )
}

/**
 * Secondary sticky sidebar card linking to the full Pre-Upload Packaging Audit Studio.
 */
export function BlogSidebarEcosystemCta({ postSlug }: { postSlug: string }) {
  return (
    <div className="p-5 bg-white border border-neutral-200 rounded-2xl shadow-xs space-y-2.5">
      <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500">
        <Layers className="w-3.5 h-3.5 text-[#e5381b]" />
        <span>Pre-Upload Check</span>
      </div>
      <h4 className="text-sm font-bold text-neutral-950 leading-snug">
        Test title + thumbnail together
      </h4>
      <p className="text-xs text-neutral-600 leading-relaxed">
        See mobile cutoffs, safe zones, and contrast in one quick check.
      </p>
      <Link
        href="/tools/packaging-audit"
        onClick={() =>
          trackFunnelEvent("blog_sidebar_audit_clicked", {
            post: postSlug,
            location: "sidebar_secondary",
            href: "/tools/packaging-audit",
          })
        }
        className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs transition-colors"
      >
        <span>Open Packaging Audit</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  )
}
