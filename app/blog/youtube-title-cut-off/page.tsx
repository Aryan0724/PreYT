import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "youtube-title-cut-off"

export const metadata: Metadata = {
  title: "Will Your YouTube Title Get Cut Off? Test It Before You Publish",
  description:
    "Why mobile feeds cut titles mid-sentence, how to test your exact title in seconds, and the tail rules that keep the payoff visible. Free checker embedded in the guide.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "Will Your YouTube Title Get Cut Off? Test It Before You Publish",
    description:
      "Paste your title, see exactly where a phone screen cuts it — plus the three tail rules that keep the hook visible.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Will Your YouTube Title Get Cut Off? Test It Before You Publish",
    description:
      "A free truncation checker plus the tail rules that keep your hook visible on mobile feeds.",
  },
}

const FAQS = [
  {
    question: "How many characters before a YouTube title gets cut off?",
    answer:
      "There is no single official number — what gets cut depends on the device, font size, and where spaces fall. In practice, the mobile feed shows about two lines, and around 54 characters is a useful working boundary for the first visible sentence. The checker on this page previews the cut at that boundary so you can see the worst realistic case.",
  },
  {
    question: "Does YouTube show the full title on desktop?",
    answer:
      "Often yes — desktop surfaces have more room. That is exactly why truncation surprises creators: the title looks complete while editing and on desktop, then loses its payoff on the device where most impressions happen. Design for the cut, and the full version is a bonus.",
  },
  {
    question: "Should I put keywords at the end of the title?",
    answer:
      "Front-load both the search phrase and the hook. Anything placed after the mobile cut is effectively invisible to scrolling viewers, even though it still counts for search matching. The useful compromise is a readable first sentence that carries the query language naturally.",
  },
  {
    question: "Does title truncation affect rankings?",
    answer:
      "Not directly — YouTube does not rank cut titles lower. It affects clicks, which affect everything downstream. A title whose payoff disappears on mobile competes badly against neighbors whose hook is fully visible.",
  },
  {
    question: "Is a shorter title always better?",
    answer:
      "No. Too-short titles often lack enough context to earn a click from cold audiences. The working range is roughly 40–54 characters — long enough to set up tension, short enough that the setup survives the mobile cut. The title-length guide covers the trade-off in detail.",
  },
]

const TOC = [
  { id: "live-title-checker", title: "Test Your Title Cutoff Live", level: 2 },
  { id: "what-gets-cut-off", title: "What Actually Gets Cut Off on Mobile", level: 2 },
  { id: "why-cut-matters", title: "Why the Cut Matters More Than the Count", level: 2 },
  { id: "three-tail-rules", title: "The Three Tail Rules", level: 2 },
  { id: "title-length-range", title: "Title Length Is a Range, Not a Number", level: 2 },
  { id: "test-the-pair", title: "Test the Pair, Not Just the Title", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function TitleCutOffPage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-12"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "BEFORE YOU PUBLISH",
    headline: "Check your title and thumbnail together",
    body: `Test mobile truncation across viewports and score the hook — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
    href: "/youtube-title-analyzer",
    button: "Open Title Analyzer",
    tool: "title-analyzer",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/blog" },
          {
            name: "Will Your YouTube Title Get Cut Off?",
            url: `/blog/${SLUG}`,
          },
        ]}
      />
      <ArticleSchema
        headline="Will Your YouTube Title Get Cut Off? Test It Before You Publish"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="Will Your YouTube Title Get Cut Off? Test It Before You Publish"
        description="The mobile feed shows roughly two lines — everything after that disappears. Paste your title below to see exactly where the cut lands, then use the tail rules to make sure the payoff survives it."
        tldr="Mobile feeds cut titles by line width rather than an exact character cap, with ~54 characters as the safe working boundary for your first visible hook. Front-load the payoff so the cut never hides why the viewer should click."
        category={post?.category ?? "YouTube SEO"}
        categorySlug={post?.categorySlug ?? "youtube-seo"}
        readTime={post?.readTime ?? "6 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="Will my YouTube title get cut off on mobile?"
        offerToolId="title-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["YouTube Titles", "Mobile Truncation", "CTR", "Title Length"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="live-title-checker" aria-label="YouTube title analyzer" className="scroll-mt-24">
            <BlogCompactToolCard
              toolId="title-analyzer"
              postSlug={SLUG}
              caption="Test Your Title Cutoff Now · Free"
            />
          </section>

          <section id="what-gets-cut-off" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What Actually Gets Cut Off on Mobile
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Mobile feeds render titles at a fixed line count, not a fixed character count. The
              visible portion shrinks as you add words, and depends on character widths — narrow
              letters fit more than wide ones, and spaces decide where the ellipsis lands. That
              is why two titles of equal length can truncate at very different words.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              The practical consequence: design the <em>first sentence</em> to stand alone. If
              the visible part already sets up tension, the hidden tail is a bonus rather than a
              load-bearing part of the hook.
            </p>
          </section>

          <BlogToolCta
            href="/tools/packaging-audit"
            eyebrow="TITLE + THUMBNAIL TOGETHER"
            headline="Audit your title cutoff next to your thumbnail"
            body="See how your title and thumbnail read together at phone feed width before publishing."
            button="Run Packaging Audit"
            postSlug={SLUG}
            tool="packaging-audit"
            variant="early"
          />

          <section id="why-cut-matters" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Why the Cut Matters More Than the Count
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Creators often treat truncation as a cosmetic warning in Studio. It is closer to a
              copywriting failure: the half of the title that would have closed the loop —
              the twist, the number, the consequence — is exactly the half most commonly placed
              last. The viewer sees an incomplete thought and keeps scrolling, not because the
              video is weak, but because the promise was cut in half.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              The companion explainer on{" "}
              <Link href="/blog/mobile-viewport-truncation-youtube-titles" className="text-red-600 underline underline-offset-2">
                mobile viewport truncation
              </Link>{" "}
              covers the mechanics; this page is about checking your own title and fixing it.
            </p>
          </section>

          <section id="three-tail-rules" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              The Three Tail Rules
            </h2>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Front-load the hook.</strong> The first
                visible clause should create the open loop on its own. Test: cover everything
                after the cut — does the remaining text still demand an answer?
              </li>
              <li>
                <strong className="text-neutral-950">Put specifics early, not last.</strong>{" "}
                Numbers, stakes, and contrasts lose their power in the hidden tail. &ldquo;I
                tested 12 thumbnails&rdquo; beats &ldquo;What happened next will surprise
                you&rdquo; — and it survives the cut.
              </li>
              <li>
                <strong className="text-neutral-950">Treat parentheses defensively.</strong>{" "}
                Bracketed qualifiers commonly land in the truncated zone. If the bracket carries
                meaning, move it forward; if it is decoration, cut it.
              </li>
            </ol>
          </section>

          <section id="title-length-range" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Title Length Is a Range, Not a Number
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Short titles risk lacking context for cold viewers; long titles risk losing their
              payoff to the cut. The working range for most channels sits around 40–54
              characters — enough setup to earn attention, short enough to keep the setup
              visible. The{" "}
              <Link href="/blog/what-is-the-best-youtube-title-length" className="text-red-600 underline underline-offset-2">
                title length guide
              </Link>{" "}
              walks through the reasoning without inventing a magic number.
            </p>
          </section>

          <section id="test-the-pair" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Test the Pair, Not Just the Title
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              A title is read next to a thumbnail, in one glance, against a shelf of competitors.
              Testing the title in isolation hides the most common failure: both surfaces saying
              the same thing. The{" "}
              <Link href="/blog/title-vs-thumbnail-youtube" className="text-red-600 underline underline-offset-2">
                title vs. thumbnail split
              </Link>{" "}
              explains the division of labor, and the{" "}
              <Link href="/blog/is-my-youtube-thumbnail-good" className="text-red-600 underline underline-offset-2">
                thumbnail quality test
              </Link>{" "}
              covers the other half of the card.
            </p>
          </section>

          <BlogFaqAccordion items={FAQS} />

          <RelatedGuides
            slugs={[
              "what-is-the-best-youtube-title-length",
              "mobile-viewport-truncation-youtube-titles",
              "title-vs-thumbnail-youtube",
              "is-my-youtube-thumbnail-good",
              "what-is-a-good-youtube-ctr",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </div>
      </BlogArticleShell>
    </>
  )
}
