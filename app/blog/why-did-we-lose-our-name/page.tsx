import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "why-did-we-lose-our-name"

export const metadata: Metadata = {
  title: "Why Did We Lose Our Name as a Keyword? Check and Fix It",
  description:
    "When a channel or brand name stops appearing in YouTube search, it is usually a branding or metadata issue. This post walks through the checks so your name stays findable.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "Why Did We Lose Our Name as a Keyword? Check and Fix It",
    description:
      "When a channel or brand name stops appearing in YouTube search, it is usually a branding or metadata issue. This post walks through the checks so your name stays findable.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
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
      "If your channel name or handle stopped showing up in search results, it is usually because YouTube changed how it matches brand names to search queries. The most common causes are: an outdated or missing channel handle, a recent rebrand that Google has not re-indexed, or your name being buried under keywords in your description and tags rather than front-loaded in your metadata.",
  },
  {
    question: "Do I need a logo on every thumbnail for brand recognition?",
    answer:
      "Not necessarily. Viewers recognize a channel faster from consistent framing, a signature color palette, and clean subject separation than from a heavy logo stamped in the corner. If you use a small mark, keep it out of the bottom-right duration badge zone.",
  },
  {
    question: "How do I fix my name so it shows up in YouTube search?",
    answer:
      "1. Claim a custom handle @YourChannelName in YouTube settings. 2. Front-load your channel name in the first 60 characters of your About section. 3. Keep the exact same spelling across handle, channel keywords, descriptions, and external links. 4. Avoid mixing unrelated niche terms into your channel name.",
  },
]

const TOC = [
  { id: "why-brand-names-disappear", title: "Why Brand Names Drop Out of Search", level: 2 },
  { id: "five-metadata-checks", title: "Five Metadata & Consistency Checks", level: 2 },
  { id: "visual-recognition-analyzer", title: "Check Visual Consistency in the Feed", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function WhyDidWeLoseOurNamePage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-28"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "MAKE YOUR CHANNEL RECOGNISABLE",
    headline: "Check how your thumbnail reads in the feed",
    body: `Run your thumbnail through the analyzer for contrast, luminance, and feed-size legibility — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
    href: "/youtube-thumbnail-analyzer",
    button: "Analyze my thumbnail",
    tool: "thumbnail-analyzer",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/blog" },
          { name: "Why Did We Lose Our Name as a Keyword? Check and Fix It", url: `/blog/${SLUG}` },
        ]}
      />
      <ArticleSchema
        headline="Why Did We Lose Our Name as a Keyword? Check and Fix It"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="Why Did We Lose Our Name as a Keyword? Check and Fix It"
        description="When a channel or brand name stops appearing in YouTube search, it is usually a branding or metadata issue. Walk through the checks below so your name stays findable."
        tldr="Brand names usually lose search visibility when a custom @handle is inconsistent, your name is buried below generic keywords in About/descriptions, or search engines treat an uncommon spelling as a typo without external citations."
        category={post?.category ?? "YouTube SEO"}
        categorySlug={post?.categorySlug ?? "youtube-seo"}
        readTime={post?.readTime ?? "5 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="Why did we lose our name as a keyword? Check and fix it"
        offerToolId="thumbnail-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["Brand Search", "YouTube SEO", "Channel Handle", "Metadata"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="why-brand-names-disappear" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Why Brand Names Drop Out of Search
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              When viewers type your channel name and get unrelated results—or an autocorrected
              common word—search systems do not yet have strong enough entity confidence connecting
              that exact spelling to your channel. This happens most often after a rebrand, when
              handles and channel titles diverge, or when generic niche keywords crowd out your
              brand name in descriptions.
            </p>
          </section>

          <BlogToolCta
            href="/tools/channel-audit"
            eyebrow="CHANNEL PACKAGING AUDIT"
            headline="Inspect how your channel's packaging shows up live"
            body="Check upload averages, subscriber benchmarks, and title patterns across your recent videos without connecting OAuth."
            button="Audit a channel"
            postSlug={SLUG}
            tool="channel-audit"
            variant="early"
          />

          <section id="five-metadata-checks" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Five Metadata &amp; Consistency Checks
            </h2>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Lock in an exact custom @handle.</strong>{" "}
                Make sure your YouTube handle matches your channel name without extra numbers or underscores.
              </li>
              <li>
                <strong className="text-neutral-950">Front-load your name in your About section.</strong>{" "}
                Put a clear one-sentence channel definition starting with your exact brand name in the first 60 characters.
              </li>
              <li>
                <strong className="text-neutral-950">Unify spelling across external profiles.</strong>{" "}
                Consistent linking from your website, social profiles, and video descriptions strengthens brand entity signals.
              </li>
              <li>
                <strong className="text-neutral-950">Avoid stuffing unrelated modifiers into your channel name.</strong>{" "}
                Keep the channel name clean so search queries match the brand cleanly.
              </li>
              <li>
                <strong className="text-neutral-950">Build visual recognition in the feed.</strong>{" "}
                Consistent typography, framing, and subject contrast let returning viewers spot your uploads even before reading the channel line.
              </li>
            </ol>
          </section>

          <section id="visual-recognition-analyzer" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Check Visual Consistency in the Feed
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Run your thumbnail through the analyzer below to verify contrast, luminance, and
              bottom-right safe-zone clearance before publishing. For more on logo placement, see{" "}
              <Link href="/blog/should-your-logo-be-on-every-youtube-thumbnail" className="text-red-600 underline underline-offset-2">
                whether your logo belongs on every thumbnail
              </Link>
              .
            </p>
            <BlogCompactToolCard
              toolId="thumbnail-analyzer"
              postSlug={SLUG}
              caption="Test Your Thumbnail Now · Free"
            />
          </section>

          <BlogFaqAccordion items={FAQS} />

          <RelatedGuides
            slugs={[
              "what-is-preyt",
              "youtube-title-keyword-stuffing",
              "youtube-channel-packaging-audit",
              "youtube-title-cut-off",
              "youtube-thumbnail-contrast",
              "youtube-thumbnail-size-and-safe-zones",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </div>
      </BlogArticleShell>
    </>
  )
}
