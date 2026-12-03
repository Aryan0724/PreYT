import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "why-high-impressions-low-ctr-youtube"

export const metadata: Metadata = {
  title: "Why High Impressions + Low CTR Actually Means",
  description:
    "Understanding the clear verdict from YouTube's analytics: the system trusts your video, but your thumbnail and title are failing to convince enough viewers to click.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "Why High Impressions + Low CTR + YouTube",
    description:
      "Understanding the clear verdict from YouTube's analytics: the system trusts your video, but your thumbnail and title are failing to convince enough viewers to click.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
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

const FAQS = [
  {
    question: "Does high impressions with low CTR mean YouTube stopped promoting my video?",
    answer:
      "Not initially. High impressions mean YouTube found an audience interested in the topic and surfaced the card. Low CTR means the packaging failed to earn the click at scale, which eventually slows expansion unless the thumbnail or title improves.",
  },
  {
    question: "Should I change the thumbnail or the title first?",
    answer:
      "Fix whichever fails first at feed size. Check whether your title hook gets cut off around 54 characters on mobile, and check whether your thumbnail subject separates cleanly from the background with a clear bottom-right timestamp corner.",
  },
  {
    question: "Is a low CTR always caused by a bad thumbnail?",
    answer:
      "No. Sometimes YouTube tests your video with a broader cold audience where a naturally lower CTR is normal. Compare your CTR against your own channel's recent median for similar topics before redesigning.",
  },
]

const TOC = [
  { id: "verdict", title: "Verdict: System Trust vs. Card Failure", level: 2 },
  { id: "why-this-matters", title: "Why This Matters", level: 2 },
  { id: "diagnose-the-card", title: "Find the Element Costing You the Click", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function HighImpressionsLowCTRPage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-10-25"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "HIGH IMPRESSIONS, LOW CLICKS?",
    headline: "Find the card element costing you the click",
    body: `Run the thumbnail through the analyzer for focal contrast, luminance, and timestamp-corner checks — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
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
          { name: "Why High Impressions + Low CTR Actually Means", url: `/blog/${SLUG}` },
        ]}
      />
      <ArticleSchema
        headline="Why High Impressions + Low CTR Actually Means"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="Why High Impressions + Low CTR Actually Means"
        description="Understanding the clear verdict from YouTube's analytics: the system trusts your video, but your thumbnail and title are failing to convince enough viewers to click."
        tldr="High impressions with low CTR means YouTube's distribution system found an audience for your topic, but your packaging (thumbnail contrast, mobile title cutoff, or hook clarity) is losing the click in the feed."
        category={post?.category ?? "Video Strategy"}
        categorySlug={post?.categorySlug ?? "video-strategy"}
        readTime={post?.readTime ?? "6 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="High impressions but low CTR: which card element is costing the click?"
        offerToolId="thumbnail-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["YouTube CTR", "Impressions", "Packaging", "Analytics"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="verdict" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Verdict
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              This combination is one of the clearest signals the analytics system offers, and the honest
              reading is precise:{" "}
              <strong className="text-neutral-950">
                the system believes your video is relevant to a wide audience, and your card is failing to
                convince enough of that audience to click.
              </strong>
            </p>
            <p className="text-neutral-700 leading-relaxed">
              That&rsquo;s a specific verdict, not a generic &ldquo;bad channel&rdquo;:
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2.5">
                <h3 className="font-bold text-neutral-950 text-base">The system trusts your video</h3>
                <ul className="list-disc pl-5 text-neutral-700 text-sm space-y-1.5">
                  <li>
                    The reach machinery keeps surfacing your video to new impression audiences — the
                    expansion gates described in{" "}
                    <Link
                      href="/blog/why-is-my-youtube-video-not-getting-impressions"
                      className="font-medium text-red-600 underline underline-offset-2"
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
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2.5">
                <h3 className="font-bold text-neutral-950 text-base">The failure is in the card</h3>
                <ul className="list-disc pl-5 text-neutral-700 text-sm space-y-1.5">
                  <li>
                    Thumbnail composition: contrast, color balance, or visual hierarchy issues that
                    prevent the viewer from connecting with the hook.
                  </li>
                  <li>
                    Title truncation on mobile: your curiosity hook or punchline gets cut off at 48–54
                    characters on standard mobile viewports.
                  </li>
                  <li>
                    The bottom-right timestamp danger zone: viewers scrolling at high thumb speed
                    miss elements hidden by the duration badge.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <BlogToolCta
            href="/youtube-title-analyzer"
            eyebrow="CHECK TITLE TRUNCATION"
            headline="Is mobile truncation hiding your title's hook?"
            body="Paste your title to see where mobile feeds cut it off so you can move the promise before the ellipsis."
            button="Test my title"
            postSlug={SLUG}
            tool="title-analyzer"
            variant="early"
          />

          <section id="why-this-matters" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Why This Matters
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              This is not a &ldquo;bad channel&rdquo; verdict. Even successful channels experience high impressions
              + low CTR. What varies is whether the creator reads the verdict correctly and fixes the
              card, or ignores it and keeps uploading underperforming packaging.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              The good news: because the verdict is so specific, the fix is usually straightforward
              once you identify which card element is obscuring the curiosity hook or punchline.
            </p>
          </section>

          <section id="diagnose-the-card" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Find the Element Costing You the Click
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Run your thumbnail through the analyzer to check focal contrast, luminance, and
              how the card reads at phone size. Fix the weakest item first.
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
              "what-is-a-good-youtube-ctr",
              "title-vs-thumbnail-youtube",
              "when-is-the-best-time-to-upload-on-youtube",
              "how-to-audit-youtube-video-packaging-before-filming",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </div>
      </BlogArticleShell>
    </>
  )
}
