"use client"

import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"
import { trackFunnelEvent } from "@/lib/analytics/events"
import { PAGE_OFFER_OVERRIDES } from "@/lib/conversion/offer-tools"
import { QueryIntentPanel } from "@/components/conversion/query-intent-panel"

type BlogCtaProps = {
  href: string
  eyebrow: string
  headline: string
  body: string
  button: string
  postSlug: string
  tool?: string
  /** `inline` is the mid-article band; `card` is the full article-end callout. */
  variant?: "card" | "inline"
}

/**
 * The article-end callout. It exists to turn a reader who just recognised their
 * own problem into a tool visit, so the copy is the cluster's problem, not the
 * product's feature list.
 *
 * Kept as a client component only for the click event: the page itself is a
 * server component and cannot pass an onClick handler down.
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
  // Some posts have a pinned offer that answers their actual question. Apply it
  // here so the inline band, article-end callout and sidebar never contradict
  // the article's H1 or the query that ranks for it.
  const override = PAGE_OFFER_OVERRIDES[postSlug]
  const copy = {
    href: override?.href ?? href,
    eyebrow: override?.eyebrow ?? eyebrow,
    headline: override?.headline ?? headline,
    body: override?.body ?? body,
    button: override?.button ?? button,
  }
  const ctaTool = override?.toolId ?? tool

  if (variant === "inline") {
    return (
      <div className="my-8 rounded-2xl border border-red-200 bg-red-50/60 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-red-600">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </div>
            <h4 className="text-base font-bold leading-snug text-neutral-950">{copy.headline}</h4>
            <p className="max-w-xl text-xs leading-relaxed text-neutral-600">{copy.body}</p>
          </div>
          <Link
            href={copy.href}
            onClick={() =>
              trackFunnelEvent("blog_inline_cta_clicked", {
                post: postSlug,
                tool: ctaTool ?? "unknown",
                location: "inline",
                href: copy.href,
              })
            }
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-red-500"
          >
            {copy.button} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="my-8 p-6 sm:p-8 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-600 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-red-600" />
          <span>{copy.eyebrow}</span>
        </div>
        <h4 className="text-xl font-bold text-neutral-950 tracking-tight">{copy.headline}</h4>
        <p className="text-sm text-neutral-600 leading-relaxed">{copy.body}</p>
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <Link
            href={copy.href}
            onClick={() =>
              trackFunnelEvent("blog_tool_cta_clicked", {
                post: postSlug,
                tool: ctaTool ?? "unknown",
                location: "article",
                href: copy.href,
              })
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-xs"
          >
            {copy.button} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <span className="text-[11px] font-mono text-neutral-500">
            Free during early access · no card
          </span>
        </div>
      </div>
      <QueryIntentPanel postSlug={postSlug} toolId={ctaTool} />
    </>
  )
}

/**
 * The sticky sidebar version. Same problem, less space, visible for the whole
 * read rather than only at the end.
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
  return (
    <div className="p-6 bg-neutral-950 text-white rounded-2xl space-y-3 shadow-md">
      <span className="text-[11px] font-mono text-red-500 font-bold uppercase tracking-wider">
        {override?.eyebrow ?? eyebrow}
      </span>
      <h4 className="text-base font-bold leading-snug">{override?.headline ?? headline}</h4>
      <p className="text-xs text-neutral-300 leading-relaxed">{override?.body ?? body}</p>
      <Link
        href={override?.href ?? href}
        onClick={() =>
          trackFunnelEvent("blog_sidebar_cta_clicked", {
            post: postSlug,
            tool: override?.toolId ?? tool ?? "unknown",
            location: "sidebar",
            href: override?.href ?? href,
          })
        }
        className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors mt-2"
      >
        <span>{override?.button ?? button}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  )
}
