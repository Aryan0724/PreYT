import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld";
import TitleChecker from "@/components/TitleChecker";
import { RelatedGuides } from "@/components/landing/related-guides";
import { FREE } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Free vidIQ Alternative for Titles & Thumbnails",
  description:
    "Compare PreYT vs vidIQ for YouTube title length checks, thumbnail contrast, safe zones, and free monthly credits. Test without signing in.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/vidiq-alternative-free",
  },
  openGraph: {
    title: "Free vidIQ Alternative for Titles & Thumbnails | PreYT",
    description:
      "Need to test YouTube titles and thumbnails free without a browser extension? Compare PreYT vs vidIQ side by side.",
    url: "https://preyt.integralgroups.in/vidiq-alternative-free",
    siteName: "PreYT",
    type: "website",
  },
};

const VIDIQ_ALT_FAQS = [
  {
    question: "Is PreYT completely free as a vidIQ alternative?",
    answer: `Yes for title and thumbnail checks. PreYT includes ${FREE.noLoginChecks} checks without an account and ${FREE.accountCreditsPerMonth} credits per month with a free account. Paid Pro plans start at ₹1,299/month.`,
  },
  {
    question: "What does vidIQ include for free vs PreYT?",
    answer:
      "Checked Dec 3, 2026: vidIQ's Free plan offers 150 AI credits/month, 3 daily ideas, and basic extension metrics, while Boost costs $16.58/month billed annually ($39/month monthly). PreYT requires no browser extension or channel login for pre-upload title cutoff, contrast, and feed-preview checks.",
  },
  {
    question: "Does PreYT replace vidIQ keyword and tag tools?",
    answer:
      "No. vidIQ is built around in-Studio keyword research, tag recommendations, and post-upload channel stats. PreYT focuses on what viewers see before clicking: mobile title cutoffs at 50 chars, thumbnail contrast, and safe zones.",
  },
  {
    question: "Do I have to connect my YouTube channel to use PreYT?",
    answer:
      "No. You can check titles and preview thumbnails right from your browser without granting OAuth channel access or installing a Chrome extension.",
  },
];

export default function VidiqAlternativeFreePage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Comparisons", url: "/comparisons/preyt-vs-vidiq-tubebuddy" },
          { name: "Free vidIQ Alternative", url: "/vidiq-alternative-free" },
        ]}
      />
      <FaqSchema items={VIDIQ_ALT_FAQS} />
      <SoftwareAppSchema
        name="PreYT"
        applicationCategory="MultimediaApplication"
        description="Free YouTube title and thumbnail checker without browser extensions."
      />
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
        <nav className="text-xs text-neutral-500 mb-4 font-mono">
          Home / Comparisons / Free vidIQ Alternative
        </nav>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-950 leading-tight">
          Free vidIQ Alternative for Titles &amp; Thumbnails
        </h1>
        <p className="mt-4 text-neutral-600 text-base sm:text-lg leading-relaxed max-w-3xl">
          Looking for a lightweight way to test how your YouTube title cuts off on mobile and how
          your thumbnail reads in the feed without installing an extension or paying for Boost?
          Here is an honest breakdown of PreYT vs vidIQ.
        </p>

        <h2 className="mt-10 text-2xl font-bold text-neutral-950">PreYT vs vidIQ Side by Side</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Public competitor pricing verified on vidiq.com/pricing — Checked Dec 3, 2026.
        </p>

        <div className="mt-4 overflow-x-auto border border-neutral-200 rounded-2xl">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left border-b border-neutral-200 bg-neutral-50">
                <th className="p-4 font-bold text-neutral-950">Feature / Limit</th>
                <th className="p-4 font-bold text-red-600">PreYT</th>
                <th className="p-4 font-bold text-neutral-950">vidIQ (Checked Dec 3, 2026)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-neutral-700">
              <tr>
                <td className="p-4 font-semibold text-neutral-950">No-login testing</td>
                <td className="p-4">
                  <CheckCircle2 className="w-4 h-4 inline text-green-600 mr-1" />
                  {FREE.noLoginChecks} checks without an account
                </td>
                <td className="p-4">Account &amp; extension login required for workflows</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Free plan</td>
                <td className="p-4">{FREE.accountCreditsPerMonth} credits/month free</td>
                <td className="p-4">$0 plan with 150 AI credits/mo, 3 daily ideas, 3 competitors</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Paid entry tier</td>
                <td className="p-4">Pro at ₹1,299/month (2,000 credits/mo)</td>
                <td className="p-4">Boost at $16.58/mo annual ($199/yr) or $39/mo monthly</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Mobile 50-char title preview</td>
                <td className="p-4">Built-in mobile &amp; desktop truncation simulator</td>
                <td className="p-4">AI title suggestions; no live phone feed cutoff checker</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Thumbnail safe-zone &amp; contrast</td>
                <td className="p-4">Dark/light feed preview + 24%×26% timestamp check</td>
                <td className="p-4">AI thumbnail generator on paid plans</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Keyword &amp; tag SEO inside Studio</td>
                <td className="p-4">Topic volume &amp; content gap research outside Studio</td>
                <td className="p-4">Full Chrome extension &amp; tag scorecards inside Studio</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-8 p-6 rounded-2xl bg-neutral-950 text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">Try PreYT on your next title right now</h3>
              <p className="text-xs text-neutral-400 mt-1">
                {FREE.noLoginChecks} free checks without signing in. Zero channel permissions needed.
              </p>
            </div>
            <Link
              href="/start"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 transition-colors"
            >
              Start free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <TitleChecker source="vidiq_alternative_free" />
        </div>

        <section className="mt-14 space-y-4 max-w-3xl">
          <h2 className="text-2xl font-bold text-neutral-950">When to choose PreYT vs vidIQ</h2>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
            Use <strong>PreYT</strong> before you hit publish: verify your headline does not lose its
            punchline past character 50 on phones, make sure your thumbnail text clears YouTube&rsquo;s
            bottom-right duration badge, and confirm high contrast in dark mode. Keep{" "}
            <strong>vidIQ</strong> if you rely on their in-Studio Chrome sidebar for keyword scores,
            tag tracking, or coaching. You can also read our{" "}
            <Link href="/comparisons/preyt-vs-vidiq-tubebuddy" className="text-red-600 underline font-medium">
              full PreYT vs vidIQ &amp; TubeBuddy comparison
            </Link>{" "}
            or our{" "}
            <Link href="/tubebuddy-alternative-free" className="text-red-600 underline font-medium">
              free TubeBuddy alternative guide
            </Link>
            .
          </p>
        </section>

        <section className="mt-14 pt-10 border-t border-neutral-200 max-w-3xl space-y-4">
          <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
          {VIDIQ_ALT_FAQS.map((faq) => (
            <div key={faq.question} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
              <h3 className="text-sm font-bold text-neutral-950">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-1.5">{faq.answer}</p>
            </div>
          ))}
        </section>

        <RelatedGuides
          slugs={["youtube-title-cut-off", "youtube-thumbnail-contrast", "how-to-test-a-youtube-title"]}
          kicker="From the PreYT Blog"
        />
      </main>
      <Footer />
    </div>
  );
}
