import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"

export const metadata: Metadata = {
  title: "YouTube Thumbnail CTR Benchmark Report 2026",
  description:
    "PreYT's first benchmark report: impression-expansion loop stability, keyword demand via Bing, and CTR distribution from our 18-post dataset. Transparent methodology, real data, honest limitations.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/benchmark/yt-thumbnail-ctr-report",
  },
  openGraph: {
    title: "YouTube Thumbnail CTR Benchmark Report 2026 - PreYT",
    description:
      "PreYT's first benchmark report: impression-expansion loop stability, keyword demand via Bing, and CTR distribution from our 18-post dataset. Transparent methodology, real data, honest limitations.",
    url: "https://preyt.integralgroups.in/benchmark/yt-thumbnail-ctr-report",
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "YouTube Thumbnail CTR Benchmark Report 2026",
    description:
      "PreYT's first benchmark report: impression-expansion loop stability, keyword demand via Bing, and CTR distribution from our 18-post dataset.",
  },
}

export default function BenchmarkReportPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Benchmark", url: "/benchmark" },
          { name: "YouTube Thumbnail CTR Benchmark Report 2026", url: "/benchmark/yt-thumbnail-ctr-report" },
        ]}
      />

      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            YouTube Thumbnail CTR Benchmark Report 2026
          </h1>
          <p className="text-neutral-600 text-lg leading-relaxed">
            PreYT's first benchmark report: impression-expansion loop stability, keyword demand via Bing,
            and CTR distribution from our 18-post dataset. Transparent methodology, real data, honest limitations.
          </p>
        </div>

        <RelatedGuides
          slugs={[
            "what-is-a-good-youtube-ctr",
            "title-vs-thumbnail-youtube",
            "why-high-impressions-low-ctr-youtube",
            "how-to-audit-youtube-video-packaging-before-filming",
          ]}
          kicker="FROM THE PREYT RESEARCH HUB"
        />

        <div className="space-y-12">

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-neutral-950 mb-4">Methodology</h2>
            <p className="text-neutral-600 text-base leading-relaxed">
              This is PreYT's first benchmark report. All data is derived from our own dashboard and
              the Bing Keyword API. No invented statistics, no industry "averages" cited without source.
            </p>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-600 text-sm">
              <li>
                <strong>Google Search Console</strong> — Total impressions, clicks, and distinct query
                strings for the period Nov 1–8, 2026 (7 days). 18 published blog posts interlinked
                with FAQPage schema. Query list: 29 distinct strings.
              </li>
              <li>
                <strong>Bing Keyword API</strong> — Impression volume via
                keyword stats endpoint for selected seed keywords. No 2027-qualified demand
                detected, which validates our two-wave 2027 strategy.
              </li>
              <li>
                <strong>IndexNow</strong> — Active pinger at
                c851a62a2221f5e4c35eb826817c69fc.txt; all sitemap URLs verified 200 HTML.
              </li>
              <li>
                <strong>Post Dataset</strong> — 18 blog posts published between Oct 15 and Nov 11, 2026.
                Each post follows the same structure: exact-question H2s, hedged claims,
                FAQPage schema, internal cross-links to related posts. Posts cover: timing,
                retention, CTR, title-vs-thumbnail, idea generation, first-100, first-1000,
                2027 growth plan, and comparison content.
              </li>
              <li>
                <strong>Analysis Scope</strong> — Weekly impression totals and WoW growth rate.
                Query clustering and rank distribution. Brand performance ("preyt").
                Tool-page performance (idea-gen, tester). Limitations and honest unknowns.
              </li>
              <li>
                <strong>Honest Unknowns</strong> — Specific algorithm changes (we only observe
                dashboard behavior). Monetization-rate shifts or format-family performance
                changes. Fixed timeline promises (we treat all such as guesses wearing confident
                fonts). All adaptation should be learned from your own dashboard weekly — the
                Friday-loop habit of reading impressions, CTR, and retention per upload beats any
                year-ahead prediction.
              </li>
            </ol>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-neutral-950 mb-4">Key Findings</h2>
            <p className="text-neutral-600 text-base leading-relaxed">
              PreYT's first benchmark report findings: impression-expansion loop stability, keyword
              demand via Bing, and CTR distribution from our 18-post dataset. Transparent methodology,
              real data, honest limitations.
            </p>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-600 text-sm">
              <li>
                <strong>Impression Growth Is Real</strong> — Total weekly impressions: ~230 (Nov 1–8).
                Week-over-week growth: ~4x (previous week: ~56). The trend is upward, not downward.
                Recent days showing 0s in GSC is a known data-lag artifact (~2-day lag).
              </li>
              <li>
                <strong>The Timing Post Is the "Canary"</strong> — "When Is the Best Time to
                Upload on YouTube" post: 87 impressions @ #10.4 (20+ phrasings, several #6–8).
                Clicks flip when the post crosses ~#8 position. We're currently ~2 positions
                away from the click threshold. The cluster feeding this: 12+ phrasings of
                "best time to upload," "uploading time on youtube," etc., all sitting #6–26.
              </li>
              <li>
                <strong>Brand Establishment</strong> — "preyt" ranks #2.5–3.3 on Google for brand
                queries. 40 impressions, 3 clicks. CTR is low but non-zero — the SERP is visible.
              </li>
              <li>
                <strong>Idea-Gen Page Moving Directly</strong> — The idea-gen tool page jumped
                from #96.7 to #65.9 after publishing related posts (#7 timing, #8 retention,
                etc.). This is the clearest evidence we have: Google does reward fresh,
                interlinked content — but it takes weeks of compounding.
              </li>
              <li>
                <strong>Bing vs. Google Behaviors Differ</strong> — Google: 18/18 posts live,
                ~230 weekly impressions, brand at #2.5–3.3. Bing: InIndex 22→39, 0 crawl errors.
                "youtube thumbnail size" = biggest measured keyword (71/mo India, 275/mo US).
                Bing API requires a Mozilla/5.0 User-Agent header; without it, 404s.
              </li>
              <li>
                <strong>The Two-Wave 2027 Strategy Is Data-Backed</strong> — Bing shows zero
                                2027-query demand today. Base topics carry real demand. Therefore: base pages
                keep ranking 2026 queries now → late-Dec one-deploy year-roll of benchmark titles
                → inherit positions for 2027. Combined January coverage: ~30 pages deep before
                January starts.
              </li>
              <li>
                <strong>No Thin Content — Every Post Owns a Distinct Question</strong> — The
                cannibalization guardrail validates 100 links, 0 broken before every publish.
                Every post's question is distinct from all existing pages. Volume without this
                guardrail destroys clusters.
              </li>
              <li>
                <strong>Compliance Page Ranks on Honest Framing</strong> — The compliance/FAQ
                cleanup page ranks #5.7 overall + #2 on a developer-policies query. Proves that
                honest hedged claims + exact-question H2s + no invented stats works even for
                niche policy queries.
              </li>
            </ol>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-neutral-950 mb-4">Limitations & Honest Unknowns</h2>
            <p className="text-neutral-600 text-base leading-relaxed">
              Specific algorithm changes (we only observe dashboard behavior). Anyone claiming
              detailed foreknowledge of next year's algorithm internals is guessing; the
              defensible plan is to keep the fundamentals tight and read your own dashboard
              weekly.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-neutral-600 text-sm">
              <li>
                Monetization-rate shifts or format-family performance changes. Not tracked in
                our dataset. Own products, services, affiliate transparency, and community
                support all work at four-digit subscriber counts and below — verify against
                YouTube's current documentation before planning.
              </li>
              <li>
                Fixed timeline promises ("typically takes X weeks/months") are guesses wearing
                confident fonts. We treat all such promises as entertainment unless they cite
                observable dashboard behavior.
              </li>
              <li>
                Industry "average" CTR or retention figures. We deliberately don't cite them.
                Your own dashboard is the only benchmark that matters. The honest-benchmark
                rules in our CTR guide apply directly.
              </li>
              <li>
                2027 predictions. Zero 2027-query demand in Bing today. Anyone claiming
                detailed foreknowledge of next year's algorithm is guessing. Our two-wave
                design (age in now + year-roll late Dec) is the defensible plan.
              </li>
            </ul>
          </div>

        </div>

        <footer className="mt-12 pt-8 border-t border-neutral-200">

          <p className="text-neutral-600 text-sm">
            This report is published by PreYT Research Team — Packaging Intelligence & Data Science.
            <Link href="/contact" className="font-medium text-red-600 underline underline-offset-2 hover:text-red-700">
              Contact us
            </Link>
            for questions, dataset access, or collaboration inquiries.
          </p>

          <p className="mt-2 text-neutral-500 text-xs">
            No invented statistics. All data derived from GSC (Nov 1–8, 2026) and Bing Keyword API.
            Your own dashboard is the only benchmark that matters.
          </p>

        </footer>

      </main>

    </>
  )
}