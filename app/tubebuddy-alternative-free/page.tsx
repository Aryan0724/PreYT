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
  title: "Free TubeBuddy Alternative for Titles & Thumbnails",
  description:
    "Compare PreYT vs TubeBuddy for free thumbnail previewing, safe zones, mobile title cutoffs, and pre-upload checks without installing a browser extension.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/tubebuddy-alternative-free",
  },
  openGraph: {
    title: "Free TubeBuddy Alternative for Titles & Thumbnails | PreYT",
    description:
      "Check YouTube titles and thumbnails before publishing without upgrading to TubeBuddy Legend or connecting OAuth.",
    url: "https://preyt.integralgroups.in/tubebuddy-alternative-free",
    siteName: "PreYT",
    type: "website",
  },
};

const TUBEBUDDY_ALT_FAQS = [
  {
    question: "Can PreYT replace TubeBuddy for thumbnail testing without paying?",
    answer: `For pre-upload visual and cutoff checks, yes. PreYT gives you ${FREE.noLoginChecks} checks without an account and ${FREE.accountCreditsPerMonth} credits/month free to preview two thumbnail drafts side by side, check dark-mode contrast, and verify the duration badge safe zone before publishing.`,
  },
  {
    question: "Which TubeBuddy plan includes A/B testing?",
    answer:
      "Checked Dec 3, 2026 on tubebuddy.com/pricing: TubeBuddy's Thumbnail & Title A/B Testing is included in the higher-tier Legend plan (not Pro), and checkout prices vary by region/localization. PreYT lets you check drafts pre-upload for free.",
  },
  {
    question: "What does TubeBuddy do that PreYT does not?",
    answer:
      "TubeBuddy includes in-Studio browser workflows such as bulk end-screen updates, card templates, comment filtering, and post-publish traffic A/B splits inside your YouTube account.",
  },
  {
    question: "Is my YouTube account safe testing drafts on PreYT?",
    answer:
      "PreYT runs title and thumbnail checks without requiring YouTube channel OAuth credentials or a browser extension.",
  },
];

export default function TubeBuddyAlternativeFreePage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Comparisons", url: "/comparisons/preyt-vs-vidiq-tubebuddy" },
          { name: "Free TubeBuddy Alternative", url: "/tubebuddy-alternative-free" },
        ]}
      />
      <FaqSchema items={TUBEBUDDY_ALT_FAQS} />
      <SoftwareAppSchema
        name="PreYT"
        applicationCategory="MultimediaApplication"
        description="Free pre-upload YouTube title and thumbnail tester with no extension required."
      />
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
        <nav className="text-xs text-neutral-500 mb-4 font-mono">
          Home / Comparisons / Free TubeBuddy Alternative
        </nav>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-950 leading-tight">
          Free TubeBuddy Alternative for Titles &amp; Thumbnails
        </h1>
        <p className="mt-4 text-neutral-600 text-base sm:text-lg leading-relaxed max-w-3xl">
          TubeBuddy locks its Title &amp; Thumbnail A/B Testing inside its higher Legend tier and runs
          through a Studio Chrome extension. PreYT lets you check titles, contrast, and safe zones
          before you ever upload.
        </p>

        <h2 className="mt-10 text-2xl font-bold text-neutral-950">PreYT vs TubeBuddy Side by Side</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Public competitor features verified on tubebuddy.com/pricing — Checked Dec 3, 2026.
        </p>

        <div className="mt-4 overflow-x-auto border border-neutral-200 rounded-2xl">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left border-b border-neutral-200 bg-neutral-50">
                <th className="p-4 font-bold text-neutral-950">Dimension</th>
                <th className="p-4 font-bold text-red-600">PreYT</th>
                <th className="p-4 font-bold text-neutral-950">TubeBuddy (Checked Dec 3, 2026)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-neutral-700">
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Free access</td>
                <td className="p-4">
                  <CheckCircle2 className="w-4 h-4 inline text-green-600 mr-1" />
                  {FREE.noLoginChecks} checks no signup · {FREE.accountCreditsPerMonth} credits/mo free
                </td>
                <td className="p-4">Limited starter tools; Pro (50% off under 1K subs) &amp; Legend localize by region</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Paid pricing</td>
                <td className="p-4">Pro ₹1,299/mo · Pro Max ₹2,499/mo</td>
                <td className="p-4">Pro &amp; Legend tiers localized at tubebuddy.com/pricing (~20% annual discount)</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Thumbnail &amp; title checks</td>
                <td className="p-4">Pre-upload mobile cutoff (50 chars), contrast &amp; safe zone</td>
                <td className="p-4">Post-upload Title &amp; Thumbnail A/B Testing requires Legend plan</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Browser extension required?</td>
                <td className="p-4">No — runs in any browser without Studio access</td>
                <td className="p-4">Yes — Chrome extension inside YouTube Studio</td>
              </tr>
              <tr>
                <td className="p-4 font-semibold text-neutral-950">Bulk catalog management</td>
                <td className="p-4">Not included (focused on pre-upload packaging)</td>
                <td className="p-4">Included on Legend for bulk cards, end screens, descriptions</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-8 p-6 rounded-2xl bg-neutral-950 text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">Test your title &amp; thumbnail before you publish</h3>
              <p className="text-xs text-neutral-400 mt-1">
                {FREE.noLoginChecks} free checks without creating an account.
              </p>
            </div>
            <Link
              href="/start"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 transition-colors"
            >
              Start free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <TitleChecker source="tubebuddy_alternative_free" />
        </div>

        <section className="mt-14 space-y-4 max-w-3xl">
          <h2 className="text-2xl font-bold text-neutral-950">When PreYT fits best</h2>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
            If your goal is catching clipped headlines, dark-mode blending, and obscured thumbnail
            corners <strong>before</strong> spending initial upload impressions, PreYT covers that
            step free with zero channel OAuth setup. Keep TubeBuddy if you manage hundreds of older
            videos needing bulk card and description edits inside YouTube Studio. Also check our{" "}
            <Link href="/vidiq-alternative-free" className="text-red-600 underline font-medium">
              free vidIQ alternative
            </Link>{" "}
            and{" "}
            <Link href="/comparisons/preyt-vs-vidiq-tubebuddy" className="text-red-600 underline font-medium">
              PreYT vs vidIQ &amp; TubeBuddy guide
            </Link>
            .
          </p>
        </section>

        <section className="mt-14 pt-10 border-t border-neutral-200 max-w-3xl space-y-4">
          <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
          {TUBEBUDDY_ALT_FAQS.map((faq) => (
            <div key={faq.question} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
              <h3 className="text-sm font-bold text-neutral-950">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-1.5">{faq.answer}</p>
            </div>
          ))}
        </section>

        <RelatedGuides
          slugs={["is-my-youtube-thumbnail-good", "youtube-thumbnail-blurry-on-mobile", "youtube-title-cut-off"]}
          kicker="From the PreYT Blog"
        />
      </main>
      <Footer />
    </div>
  );
}
