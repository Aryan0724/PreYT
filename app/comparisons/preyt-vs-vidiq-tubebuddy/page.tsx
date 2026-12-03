import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { CheckCircle2, ArrowRight } from "lucide-react"
import TitleChecker from "@/components/TitleChecker"
import { FREE } from "@/lib/plans"

export const metadata: Metadata = {
  title: "PreYT vs vidIQ & TubeBuddy: Which YouTube Tool Do You Need?",
  description: "An honest comparison: vidIQ and TubeBuddy optimize videos after upload; PreYT diagnoses packaging before upload. What each does well, where they overlap, and whether you need both.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/comparisons/preyt-vs-vidiq-tubebuddy",
  },
  openGraph: {
    title: "PreYT vs vidIQ & TubeBuddy: The Honest Comparison",
    description: "One fixes packaging before you publish; the others optimize after. What each tool does well, and which fits your workflow.",
    url: "https://preyt.integralgroups.in/comparisons/preyt-vs-vidiq-tubebuddy",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT vs vidIQ & TubeBuddy",
    description: "Pre-upload packaging diagnostics vs post-upload optimization — what each does well.",
  }
}

const COMPARISON_FAQS = [
  {
    question: "Is PreYT a vidIQ or TubeBuddy alternative?",
    answer: "Partially — they overlap on a few features but are built for different moments. vidIQ and TubeBuddy are primarily in-Studio optimization suites (keyword research, tag suggestions, post-upload analytics, bulk editing). PreYT is a pre-upload packaging suite: it diagnoses titles, thumbnails, and content gaps before you publish. Many creators use one optimization suite plus PreYT's pre-upload checks."
  },
  {
    question: "Can I use PreYT and vidIQ/TubeBuddy together?",
    answer: "Yes, and they don't conflict. PreYT works on the files and titles you're about to publish, without YouTube login; optimization suites work inside your YouTube account on published and draft videos. The typical combined workflow: research the idea and packaging with PreYT's tools, publish, then let the optimization suite handle tags, end screens, and post-upload analytics."
  },
  {
    question: "Is PreYT really free?",
    answer: `Yes — PreYT gives you ${FREE.noLoginChecks} checks without an account and ${FREE.accountCreditsPerMonth} credits/month with a free account. vidIQ and TubeBuddy are freemium products with paid tiers for their advanced features; check their current pricing pages for exact numbers, as plans change.`
  },
  {
    question: "Which tool is better for a beginner?",
    answer: "If your main problem is 'my videos don't get clicked,' start with pre-upload packaging diagnostics (PreYT) — packaging is the lever beginners control most directly and it needs no YouTube connection. If your main problem is keyword and tag workflow inside an already-growing channel, an optimization suite fits better. Both problems eventually need both tools; start with the one aimed at your current bottleneck."
  }
]

export default function ComparisonPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Comparisons", url: "/comparisons/preyt-vs-vidiq-tubebuddy" },
          { name: "PreYT vs vidIQ & TubeBuddy", url: "/comparisons/preyt-vs-vidiq-tubebuddy" }
        ]}
      />
      <FaqSchema items={COMPARISON_FAQS} />
      <SoftwareAppSchema
        name="PreYT"
        applicationCategory="MultimediaApplication"
        operatingSystem="Web Browser"
        description="Free pre-upload YouTube packaging diagnostics: title truncation checks, thumbnail contrast and safe-zone analysis, feed preview, content-gap and idea research."
        price="0"
        priceCurrency="USD"
      />
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
          <nav className="text-xs text-neutral-500 mb-4 font-mono">
            Home / Comparisons / PreYT vs vidIQ &amp; TubeBuddy
          </nav>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-950 leading-tight">
            PreYT vs vidIQ &amp; TubeBuddy: Which YouTube Tool Do You Actually Need?
          </h1>
          <p className="mt-4 text-neutral-600 text-lg leading-relaxed max-w-3xl">
            The short, honest answer: <strong>they solve different problems at different moments.</strong> vidIQ and
            TubeBuddy are optimization suites that work on videos <em>after</em> upload, inside your YouTube account.
            PreYT is a pre-upload packaging suite that works on your titles and thumbnails <em>before</em> you publish —
            free, no login. This page compares them fairly, including what the optimization suites do better.
          </p>

          {/* TL;DR */}
          <div className="mt-8 p-6 rounded-2xl bg-neutral-950 text-white">
            <p className="text-[11px] font-mono uppercase tracking-wider text-red-500 font-bold mb-2">TL;DR</p>
            <ul className="space-y-2 text-sm leading-relaxed">
              <li>→ Worried your videos don't get <strong>clicked</strong>? Start with pre-upload packaging checks (PreYT).</li>
              <li>→ Need keyword research, tags, and bulk analytics <strong>inside YouTube Studio</strong>? That's vidIQ/TubeBuddy territory.</li>
              <li>→ They're complementary, not competing: packaging first, optimization second.</li>
              <li>→ PreYT's core diagnostics are free with no account. vidIQ/TubeBuddy are freemium with paid tiers.</li>
            </ul>
          </div>

          {/* Comparison table */}
          <h2 className="mt-12 text-2xl font-bold text-neutral-950">Side by Side</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b-2 border-neutral-950">
                  <th className="py-3 pr-4 font-bold text-neutral-950">Dimension</th>
                  <th className="py-3 pr-4 font-bold text-neutral-950">PreYT</th>
                  <th className="py-3 font-bold text-neutral-950">vidIQ / TubeBuddy</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700">
                <tr className="border-b border-neutral-200">
                  <td className="py-3 pr-4 font-semibold text-neutral-950">Core moment</td>
                  <td className="py-3 pr-4">Before upload — while changes are free</td>
                  <td className="py-3">Inside Studio — drafts, published videos, analytics</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-3 pr-4 font-semibold text-neutral-950">Primary job</td>
                  <td className="py-3 pr-4">Packaging diagnosis: title truncation, thumbnail contrast &amp; safe zones, feed preview, content gaps, idea research</td>
                  <td className="py-3">Optimization workflow: keyword scores, tag suggestions, SEO checklists, bulk operations, competitor tracking</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-3 pr-4 font-semibold text-neutral-950">YouTube login needed?</td>
                  <td className="py-3 pr-4"><CheckCircle2 className="w-4 h-4 inline text-green-600" /> No — works from files and text alone</td>
                  <td className="py-3"><CheckCircle2 className="w-4 h-4 inline text-green-600" /> Yes — browser extension / account connection</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-3 pr-4 font-semibold text-neutral-950">Free access</td>
                  <td className="py-3 pr-4">{FREE.noLoginChecks} checks without an account · {FREE.accountCreditsPerMonth} credits/mo free</td>
                  <td className="py-3">Freemium tiers; advanced features behind paid plans (check their pricing pages)</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-3 pr-4 font-semibold text-neutral-950">Thumbnail testing</td>
                  <td className="py-3 pr-4">Pre-upload: contrast, legibility at feed size, timestamp safe zones — before the impression is spent</td>
                  <td className="py-3">Post-upload analytics and (per-plan) A/B testing inside Studio</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="py-3 pr-4 font-semibold text-neutral-950">Content research</td>
                  <td className="py-3 pr-4">Content-gap finder built on comment demand; idea generator with packaging feasibility checks</td>
                  <td className="py-3">Keyword volumes and trending-topic research inside the suite</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-neutral-950">Data model</td>
                  <td className="py-3 pr-4">Works from what you paste/upload — no channel connection</td>
                  <td className="py-3">Reads your channel data via YouTube&apos;s official API connection</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Try PreYT + Start free CTA right after first table */}
          <div className="mt-8 p-6 rounded-2xl bg-neutral-950 text-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">Test your title &amp; thumbnail in 10 seconds</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  No YouTube login or extension required. {FREE.noLoginChecks} free checks, no signup.
                </p>
              </div>
              <Link
                href="/start"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 transition-colors"
              >
                Start free <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <TitleChecker source="comparison_vidiq_tubebuddy" />
          </div>

          {/* What they do well */}
          <h2 className="mt-12 text-2xl font-bold text-neutral-950">What vidIQ &amp; TubeBuddy Do Well (Fair Credit)</h2>
          <ul className="mt-4 space-y-2 text-neutral-700 leading-relaxed max-w-3xl list-disc pl-5">
            <li><strong>Keyword and tag workflow:</strong> searching scores and tag suggestions inside Studio is genuinely faster than manual research.</li>
            <li><strong>Bulk operations:</strong> updating descriptions, end screens, or cards across a whole catalog is a real time-saver.</li>
            <li><strong>Competitor tracking:</strong> watching other channels' upload patterns and stats inside one dashboard.</li>
            <li><strong>In-Studio SEO checklists:</strong> a step-by-step optimization pass over each upload.</li>
          </ul>

          <h2 className="mt-10 text-2xl font-bold text-neutral-950">What PreYT Does That They Don't</h2>
          <ul className="mt-4 space-y-2 text-neutral-700 leading-relaxed max-w-3xl list-disc pl-5">
            <li><strong>The pre-upload gate:</strong> every check runs while the thumbnail and title are still free to change — before the first impression is spent.</li>
            <li><strong>Feed-condition rendering:</strong> your card tested at feed scale, dark mode, and the timestamp-overlay danger zone — the conditions viewers actually see.</li>
            <li><strong>Title truncation preview:</strong> where your title gets cut off on mobile and desktop surfaces, before publishing.</li>
            <li><strong>No-login diagnostics:</strong> paste a title or drop an image; no account, no extension, no connection.</li>
            <li><strong>Free core:</strong> {FREE.noLoginChecks} checks without an account, and {FREE.accountCreditsPerMonth} credits/month with a free account.</li>
          </ul>

          {/* Who should use which */}
          <h2 className="mt-10 text-2xl font-bold text-neutral-950">Which Should You Use?</h2>
          <div className="mt-4 grid sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border-2 border-neutral-200">
              <h3 className="font-bold text-neutral-950">Videos get shown but not clicked</h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">Your bottleneck is packaging. Start with PreYT's <Link href="/youtube-thumbnail-analyzer" className="text-red-600 font-medium underline underline-offset-2">thumbnail analyzer</Link> and <Link href="/youtube-title-analyzer" className="text-red-600 font-medium underline underline-offset-2">title checks</Link> before your next upload.</p>
            </div>
            <div className="p-5 rounded-2xl border-2 border-neutral-200">
              <h3 className="font-bold text-neutral-950">Growing channel, workflow friction</h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">Keyword, tag, and bulk-edit work inside Studio is the optimization suites' home turf. Pick whichever suite's interface fits you and check their current pricing.</p>
            </div>
            <div className="p-5 rounded-2xl border-2 border-neutral-200">
              <h3 className="font-bold text-neutral-950">Both problems</h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">Most channels eventually run both: packaging diagnostics before upload, optimization suite after. They don't conflict — one owns the pre-upload moment, the other owns in-Studio work.</p>
            </div>
          </div>

          {/* Pricing honesty */}
          <h2 className="mt-10 text-2xl font-bold text-neutral-950">Pricing — Stated Honestly</h2>
          <p className="mt-4 text-neutral-700 leading-relaxed max-w-3xl">
            PreYT offers a Free plan ({FREE.noLoginChecks} checks without an account, {FREE.accountCreditsPerMonth} credits/month free), Pro (₹1,299/month), and Pro Max (₹2,499/month). vidIQ offers a Free tier (150 AI credits/month) and Boost at $16.58/month billed annually ($39/month monthly); TubeBuddy offers localized Pro and Legend tiers plus Enterprise with A/B testing on Legend (Checked Dec 3, 2026). See our dedicated{" "}
            <Link href="/vidiq-alternative-free" className="text-red-600 font-medium underline underline-offset-2">
              free vidIQ alternative
            </Link>{" "}
            and{" "}
            <Link href="/tubebuddy-alternative-free" className="text-red-600 font-medium underline underline-offset-2">
              free TubeBuddy alternative
            </Link>{" "}
            breakdowns for details.
          </p>

          {/* CTA */}
          <div className="mt-12 p-8 rounded-2xl bg-neutral-950 text-white text-center">
            <h2 className="text-2xl font-bold">Test your packaging before you publish — free</h2>
            <p className="mt-2 text-neutral-300 text-sm">No account. No extension. Paste a title or drop a thumbnail.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/youtube-thumbnail-analyzer" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-sm uppercase tracking-wider transition-colors">
                Analyze a Thumbnail <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/youtube-title-analyzer" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-neutral-950 hover:bg-neutral-200 font-bold text-sm uppercase tracking-wider transition-colors">
                Check a Title <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <RelatedGuides
            slugs={[
              "what-is-a-good-youtube-ctr",
              "title-vs-thumbnail-youtube",
              "why-high-impressions-low-ctr-youtube",
              "how-to-audit-youtube-video-packaging-before-filming"
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
          />
        </main>
        <Footer />
      </div>
    </>
  )
}
