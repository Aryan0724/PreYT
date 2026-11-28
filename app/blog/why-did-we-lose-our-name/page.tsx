import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { ThumbnailAnalyzer } from "@/components/tools/thumbnail-analyzer"
import { IntentOffer } from "@/components/conversion/intent-offer"
import { NewsletterSignup } from "@/components/conversion/newsletter-signup"
import { RelatedToolLinks } from "@/components/blog/related-tool-links"

export const metadata: Metadata = {
  title: "Why Did We Lose Our Name as a Keyword? Check and Fix It",
  description:
    "When a channel or brand name stops appearing in YouTube search, it is usually a branding or metadata issue. This post walks through the checks so your name stays findable.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/blog/why-did-we-lose-our-name",
  },
  openGraph: {
    title: "Why Did We Lose Our Name as a Keyword? Check and Fix It",
    description:
      "When a channel or brand name stops appearing in YouTube search, it is usually a branding or metadata issue. This post walks through the checks so your name stays findable.",
    url: "https://preyt.integralgroups.in/blog/why-did-we-lose-our-name",
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Why Did We Lose Our Name as a Keyword? Check and Fix It",
    description:
      "When a channel or brand name stops appearing in YouTube search, it is usually a branding or metadata issue. This post walks through the checks so your name stays findable.",
  },
}

const FAQS = [
  {
    question: "Why did my channel name stop appearing in YouTube search?",
    answer:
      "If your channel name or handle stopped showing up in search results, it is usually because YouTube changed how it matches brand names to search queries. The most common causes are: an outdated or missing channel handle, a recent rebrand that Google has not re-indexed, or your name being buried under keywords in your description and tags rather than front‑loaded in your metadata.",
  },
  {
    question: "Do I need a logo on every thumbnail for brand recognition?",
    answer:
      "Not necessarily. The search intent data shows that creators want their channel to be recognisable without a logo covering the whole frame. The fix is consistency: use a small, consistent watermark, a signature color palette, and the same placement (e.g., bottom‑right corner) across uploads so the viewer's brain learns to associate the visual style with your channel.",
  },
  {
    question: "How do I fix my name so it shows up in YouTube search?",
    answer:
      "1. Claim a custom handle @YourChannelName in YouTube settings. 2. Front‑load your channel name in the first 60 characters of your About section. 3. Add your name to the video title front, not just the end. 4. Use the same name spelling everywhere — handle, description, tags, and thumbnail watermark. 5. Re‑submit your channel for indexing in Google Search Console after making changes.",
  },
]

export default function WhyDidWeLoseOurNamePage() {
  return (
    < >
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "Why Did We Lose Our Name as a Keyword? Check and Fix It", url: "/blog/why-did-we-lose-our-name" },
        ]}
      />
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            Why Did We Lose Our Name as a Keyword? Check and Fix It
          </h1>
          <p className="text-neutral-600 text-lg leading-relaxed">
            When a channel or brand name stops appearing in YouTube search, it is usually a
            branding or metadata issue. Walk through the checks below so your name stays
            findable.
          </p>
        </div>

        <ThumbnailAnalyzer />

        <article className="space-y-12">
          <section className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.question} className="space-y-2">
                <h3 className="font-bold text-neutral-950">{faq.question}</h3>
                <p className="text-neutral-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </section>

          <div className="my-10 p-6 sm:p-8 rounded-2xl bg-neutral-50 border border-neutral-200">
            <div className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider mb-2">
              FREE TOOL
            </div>
            <h2 className="text-xl font-bold text-neutral-950 mb-2">
              Make your channel recognisable in the feed
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed mb-6">
              Run your thumbnail through the analyzer. It reports contrast, luminance and a
              feed-size score, then tells you which of those is costing you the click. Pair
              it with a consistent watermark and placement so viewers recognise your channel
              at a glance.
            </p>
            <ThumbnailAnalyzer />
          </div>

          <RelatedGuides
            slugs={[
              "title-truncation",
              "title-curiosity",
              "title-specificity",
              "thumbnail-branding",
              "thumbnail-contrast",
              "thumbnail-safe-zones",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </article>

        {/* Newsletter signup at the bottom of the post */}
        <NewsletterSignup source={`blog:why-did-we-lose-our-name`} />

        {/* Intent offer: problem-matched tool for this article's topic */}
        <IntentOffer
          toolId="thumbnail-analyzer"
          postSlug="why-did-we-lose-our-name"
          intent="Why did we lose our name as a keyword? Check and fix it"
        />

        <RelatedToolLinks postSlug="why-did-we-lose-our-name" />
        <Footer />
      </main>
    </ >
  )
}