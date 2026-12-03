import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "is-my-youtube-thumbnail-good"

export const metadata: Metadata = {
  title: "Is My YouTube Thumbnail Good? How to Tell in 30 Seconds",
  description:
    "An honest, practical way to judge a YouTube thumbnail before uploading: feed-size legibility, focal contrast, dark-mode separation, and the timestamp safe zone. Test yours free, right here.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "Is My YouTube Thumbnail Good? How to Tell in 30 Seconds",
    description:
      "Run the five checks that actually predict thumbnail legibility — contrast at feed size, dark-mode separation, and the timestamp danger zone. Free, no signup.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Is My YouTube Thumbnail Good? How to Tell in 30 Seconds",
    description:
      "The five checks that reveal whether your thumbnail works at feed size — plus a free analyzer embedded in the guide.",
  },
}

const FAQS = [
  {
    question: "What is a good thumbnail score?",
    answer:
      "A score is a legibility heuristic, not a YouTube metric. Treat 80+ as 'the card survives feed-size viewing', 65–79 as 'fix the flagged item before uploading', and anything below 65 as 'the composition is fighting the viewer'. The direction matters more than the number: improve the score on the same image, then compare your own CTR medians over several uploads.",
  },
  {
    question: "Can I test a thumbnail before uploading the video?",
    answer:
      "Yes. The analyzer on this page evaluates your image locally in the browser before the video exists. For real A/B evidence, use YouTube's Test & Compare feature where it is available to your channel — the guide on testing thumbnails before publishing covers that workflow.",
  },
  {
    question: "Does the analyzer upload my thumbnail to a server?",
    answer:
      "No. The image is drawn to a canvas in your browser and measured locally. Nothing is uploaded. If you request the emailed report, only your email address and the computed scores are sent — the image itself is only embedded in the email when it is a public https URL.",
  },
  {
    question: "Is 1280x720 the right thumbnail size?",
    answer:
      "YouTube's documented recommendation is 1280×720 pixels (16:9), under 2 MB, as JPG, PNG, GIF, or BMP. That resolution is necessary but not sufficient — a technically correct 1280×720 image can still fail at the 120-pixel feed size where most impressions happen. The size and safe zones guide covers the technical spec in full.",
  },
  {
    question: "Does a better thumbnail guarantee more views?",
    answer:
      "No. A thumbnail decides whether an impression converts into a click; it cannot fix a weak topic, the wrong audience, or poor retention. Treat thumbnails as one lever among several, and judge changes against your own dashboards rather than absolute thresholds.",
  },
]

const TOC = [
  { id: "live-thumbnail-analyzer", title: "Run the 30-Second Thumbnail Check", level: 2 },
  { id: "what-good-actually-means", title: "What \"Good\" Actually Means for a Thumbnail", level: 2 },
  { id: "five-checks-in-order", title: "The 30-Second Test: Five Checks, In Order", level: 2 },
  { id: "what-to-fix-first", title: "What to Fix First, Based on Your Score", level: 2 },
  { id: "three-things-check-cannot-tell", title: "Three Things a Thumbnail Check Cannot Tell You", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function IsMyThumbnailGoodPage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-12"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "THUMBNAIL PROBLEM?",
    headline: "Fix the card before you film or upload",
    body: `Run your thumbnail through the analyzer for contrast, dark-mode separation, and bottom-right timestamp safety — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
    href: "/youtube-thumbnail-analyzer",
    button: "Open Full Analyzer",
    tool: "thumbnail-analyzer",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/blog" },
          { name: "Is My YouTube Thumbnail Good?", url: `/blog/${SLUG}` },
        ]}
      />
      <ArticleSchema
        headline="Is My YouTube Thumbnail Good? How to Tell in 30 Seconds"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="Is My YouTube Thumbnail Good? How to Tell in 30 Seconds"
        description="Not with opinions. With the five checks that decide whether a card works at the size viewers actually see it — plus a free 30-second analyzer for the mechanical checks."
        tldr="A thumbnail is good when three things hold: the subject reads at roughly 120px feed width, the edges separate on both light and dark themes, and the bottom-right corner stays clear of YouTube's duration badge."
        category={post?.category ?? "Titles & Thumbnails"}
        categorySlug={post?.categorySlug ?? "titles-thumbnails"}
        readTime={post?.readTime ?? "6 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="Is my YouTube thumbnail good enough to publish?"
        offerToolId="thumbnail-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["Thumbnail Check", "Feed Legibility", "Contrast", "Safe Zones"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="live-thumbnail-analyzer" aria-label="YouTube thumbnail analyzer" className="scroll-mt-24">
            <BlogCompactToolCard
              toolId="thumbnail-analyzer"
              postSlug={SLUG}
              caption="Test Your Thumbnail Now · Free"
            />
          </section>

          <section id="what-good-actually-means" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What &ldquo;Good&rdquo; Actually Means for a Thumbnail
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              A thumbnail has one job: convert an impression into a click without misleading
              the viewer. That makes &ldquo;good&rdquo; contextual — the same card can be strong on
              one channel and invisible on another, because it competes with the shelves it
              appears on, not in isolation.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              What <em>is</em> mechanical is legibility. Before a viewer can be persuaded, the
              image has to be readable at feed size, on both themes, with YouTube&rsquo;s overlay
              furniture in place. Those are measurable properties, and you can check them in seconds
              with the analyzer above.
            </p>
          </section>

          {/* Beat 2: Mid-article callout */}
          <BlogToolCta
            href="/youtube-thumbnail-tester"
            eyebrow="TWO THUMBNAILS?"
            headline="Compare two thumbnails side by side"
            body="See which draft wins at phone size in light and dark feeds before you publish."
            button="Compare thumbnails"
            postSlug={SLUG}
            tool="thumbnail-tester"
            variant="inline"
          />

          <section id="five-checks-in-order" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              The 30-Second Test: Five Checks, In Order
            </h2>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Feed-size legibility.</strong> Shrink the
                image to smartphone-feed width or squint at it. If you cannot name the subject
                in about a second, no caption will rescue it.
              </li>
              <li>
                <strong className="text-neutral-950">Focal contrast.</strong> The subject should
                separate from the background by a clear luminance gap. As a working target,
                aim for roughly a 4.5:1 contrast ratio between focal subject and background —
                it is a guideline borrowed from accessibility practice, not a YouTube rule.
              </li>
              <li>
                <strong className="text-neutral-950">Dark-mode separation.</strong> A large share
                of feed time happens in dark themes. Dark cards with dark edges dissolve into
                the background; a rim light or bright edge keeps the silhouette visible.
              </li>
              <li>
                <strong className="text-neutral-950">The timestamp zone.</strong> YouTube stamps
                duration in the bottom-right corner of the thumbnail. Faces, punchlines, prices,
                and logos placed there get covered. Keep that corner quiet — the{" "}
                <Link href="/blog/youtube-thumbnail-size-and-safe-zones" className="text-red-600 underline underline-offset-2">
                  safe zones guide
                </Link>{" "}
                shows the exact region.
              </li>
              <li>
                <strong className="text-neutral-950">Title pairing.</strong> The thumbnail should
                add tension the title does not already state. If the card simply repeats the
                headline, the two surfaces waste each other — see the{" "}
                <Link href="/blog/title-vs-thumbnail-youtube" className="text-red-600 underline underline-offset-2">
                  title-vs-thumbnail split
                </Link>
                .
              </li>
            </ol>
          </section>

          <section id="what-to-fix-first" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What to Fix First, Based on Your Score
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2">
                <div className="font-mono text-xs font-bold text-red-600 uppercase tracking-wider">45–64</div>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  Rebuild the composition before uploading. Pick one subject, one background,
                  one readable gap. Cosmetic tweaks will not move a card in this band.
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2">
                <div className="font-mono text-xs font-bold text-amber-600 uppercase tracking-wider">65–79</div>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  Fix the flagged item only — usually contrast or the timestamp corner. One
                  targeted change beats a redesign you cannot verify.
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2">
                <div className="font-mono text-xs font-bold text-emerald-600 uppercase tracking-wider">80+</div>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  Legibility passes. From here, differentiation is about the idea and the
                  shelf — compare against the neighbors you will actually appear beside.
                </p>
              </div>
            </div>
            <p className="text-neutral-700 leading-relaxed">
              These bands are this tool&rsquo;s heuristics, not YouTube thresholds. Their value is
              relative: same image, better score, then watch your own click-through rate over
              a handful of uploads — the{" "}
              <Link href="/blog/what-is-a-good-youtube-ctr" className="text-red-600 underline underline-offset-2">
                CTR benchmarks guide
              </Link>{" "}
              explains why your own median is the only honest bar.
            </p>
          </section>

          <section id="three-things-check-cannot-tell" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Three Things a Thumbnail Check Cannot Tell You
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Being honest about the limits is the difference between a tool and a horoscope:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Whether the idea deserves the click.</strong>{" "}
                No composition fixes a video the audience did not want.
              </li>
              <li>
                <strong className="text-neutral-950">How it performs against neighbors.</strong>{" "}
                Shelf context changes everything; screenshot the feed you will appear in.
              </li>
              <li>
                <strong className="text-neutral-950">Retention and satisfaction.</strong> A card
                that over-promises earns the click and loses the session — the{" "}
                <Link href="/blog/what-is-a-good-audience-retention-rate-on-youtube" className="text-red-600 underline underline-offset-2">
                  retention guide
                </Link>{" "}
                covers that feedback loop.
              </li>
            </ul>
          </section>

          <BlogFaqAccordion items={FAQS} />

          <RelatedGuides
            slugs={[
              "youtube-thumbnail-size-and-safe-zones",
              "how-to-improve-youtube-thumbnail-ctr",
              "how-to-test-thumbnails-before-publishing",
              "title-vs-thumbnail-youtube",
              "what-is-a-good-youtube-ctr",
              "youtube-thumbnail-score-meaning",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </div>
      </BlogArticleShell>
    </>
  )
}
