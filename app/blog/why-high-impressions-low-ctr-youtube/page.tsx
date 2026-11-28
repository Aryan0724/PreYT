import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { IntentOffer } from "@/components/conversion/intent-offer"
import { NewsletterSignup } from "@/components/conversion/newsletter-signup"
import { RelatedToolLinks } from "@/components/blog/related-tool-links"
import { ThumbnailAnalyzer } from "@/components/tools/thumbnail-analyzer"

export const metadata: Metadata = {
  title: "Why High Impressions + Low CTR Actually Means",
  description:
    "Understanding the clear verdict from YouTube's analytics: the system trusts your video, but your thumbnail and title are failing to convince enough viewers to click.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/blog/why-high-impressions-low-ctr-youtube",
  },
  openGraph: {
    title: "Why High Impressions + Low CTR + YouTube",
    description:
      "Understanding the clear verdict from YouTube's analytics: the system trusts your video, but your thumbnail and title are failing to convince enough viewers to click.",
    url: "https://preyt.integralgroups.in/blog/why-high-impressions-low-ctr-youtube",
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Why High Impressions + Low CTR Actually Means",
    description:
      "Understanding the clear verdict from YouTube's analytics: the system trusts your video, but your thumbnail and title are failing to convince enough viewers to click.",
  },
}

export default function HighImpressionsLowCTRPage() {
  return (
    < >
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "Why High Impressions + Low CTR Actually Means", url: "/blog/why-high-impressions-low-ctr-youtube" },
        ]}
      />

      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            Why High Impressions + Low CTR Actually Means
          </h1>
          <p className="text-neutral-600 text-lg leading-relaxed">
            Understanding the clear verdict from YouTube's analytics: the system trusts your video, but
            your thumbnail and title are failing to convince enough viewers to click.
          </p>
        </div>

        <RelatedGuides
          slugs={[
            "what-is-a-good-youtube-ctr",
            "title-vs-thumbnail-youtube",
            "when-is-the-best-time-to-upload-on-youtube",
            "how-to-audit-youtube-video-packaging-before-filming",
          ]}
          kicker="FROM THE PREYT RESEARCH HUB"
        />

        <div className="space-y-12">

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-neutral-950 mb-4">Verdict</h2>
            <p className="text-neutral-600 text-base leading-relaxed">
              This combination is one of the clearest signals the analytics system offers, and the honest
              reading is precise: <strong className="text-neutral-900">the system believes your video is
              relevant to a wide audience, and your card is failing to convince enough of that audience to
              click.</strong>
            </p>
            <p className="text-neutral-600 text-base leading-relaxed">
              That's a specific verdict, not a generic "bad channel":
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div>
              <h3 className="font-bold text-neutral-900">The System trusts your video</h3>
              <ul className="list-disc list-inside text-neutral-600 text-sm">
                <li>
                  The reach machinery keeps surfacing your video to new impression audiences — the
                  expansion gates described in{" "}
                  <Link
                    href="/blog/why-is-my-youtube-video-not-getting-impressions"
                    className="font-medium text-red-600 underline"
                  >
                    the impressions model
                  </Link>
                  .
                </li>
                <li>
                  It will keep showing it longer, but the widening stalls because the per-impression
                  click rate stays low.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900">The failure is in the card</h3>
              <ul className="list-disc list-inside text-neutral-600 text-sm">
                <li>
                  Thumbnail composition: contrast, color balance, or visual hierarchy issues that
                  prevent the viewer from connecting with the hook.
                </li>
                <li>
                  Title truncation on mobile: your curiosity hook or punchline gets cut off at 48-54
                  characters on standard mobile viewports.
                </li>
                <li>
                  The bottom-right timestamp danger zone: viewers scrolling at high thumb speed
                  never see your ending screen elements.
                </li>
              </ul>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-bold text-neutral-950 mb-4">Why This Matters</h3>
            <p className="text-neutral-600 text-base leading-relaxed">
              This is not a "bad channel" verdict. Even successful channels experience high impressions
              + low CTR. What varies is whether the creator reads the verdict correctly and fixes the
              card, or ignores it and keeps uploading underperforming packaging.
            </p>
            <p className="text-neutral-600 text-base leading-relaxed">
              The good news: because the verdict is so specific, the fix is usually straightforward
              once you identify which card element is obscuring the curiosity hook or punchline.
            </p>
          </div>

          <div className="my-10 p-6 sm:p-8 rounded-2xl bg-neutral-50 border border-neutral-200">
            <div className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider mb-2">
              HIGH IMPRESSIONS, LOW CLICKS?
            </div>
            <h2 className="text-xl font-bold text-neutral-950 mb-2">
              Find the element that is costing you the click
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed mb-6">
              Run the thumbnail through the analyzer. It reports focal contrast, average luminance and
              how the card reads at phone size, then names the weakest of the three. Fix that one first;
              a score is a checklist, not a verdict. Free during early access, no card.
            </p>
            <ThumbnailAnalyzer />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-neutral-950 mb-4">Related Guides</h2>
            <ul className="list-disc list-inside text-neutral-600 text-sm">
              <li>
                <a href="/blog/what-is-a-good-youtube-ctr" className="font-medium text-red-600 underline">
                  What Is a Good YouTube CTR? (and how to beat the median)
                </a>
              </li>
              <li>
                <a href="/blog/title-vs-thumbnail-youtube" className="font-medium text-red-600 underline">
                  Title vs. Thumbnail: Which Has More Impact on CTR?
                </a>
              </li>
              <li>
                <a href="/blog/when-is-the-best-time-to-upload-on-youtube" className="font-medium text-red-600 underline">
                  When Is the Best Time to Upload on YouTube? (the #10.4 canary)
                </a>
              </li>
              <li>
                <a href="/blog/how-to-audit-youtube-video-packaging-before-filming" className="font-medium text-red-600 underline">
                  How to Audit YouTube Video Packaging Before Filming
                </a>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12">
          <NewsletterSignup source={`blog:why-high-impressions-low-ctr-youtube`} />
        </div>

        <RelatedToolLinks postSlug="why-high-impressions-low-ctr-youtube" />

        <footer className="mt-12 pt-8 border-t border-neutral-200">

          <p className="text-neutral-600 text-sm">
            This report is published by PreYT Research Team — Packaging Intelligence & Data Science.
            <Link href="/contact" className="font-medium text-red-600 underline underline-offset-2 hover:text-red-700">
              Contact us
            </Link>
            for questions or feedback.
          </p>

          <p className="mt-2 text-neutral-500 text-xs">
            No invented statistics. Your own dashboard is the only benchmark that matters.
          </p>

        </footer>

      <IntentOffer
        toolId="thumbnail-analyzer"
        postSlug="why-high-impressions-low-ctr-youtube"
        intent="High impressions but low CTR: which card element is costing the click?"
      />

      </main>

    </>
  )
}