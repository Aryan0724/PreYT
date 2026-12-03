import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "youtube-thumbnail-score-meaning"

export const metadata: Metadata = {
  title: "What Does Your YouTube Thumbnail Score Actually Mean?",
  description:
    "A thumbnail score is a checklist converted into a number, not a CTR forecast. What the 78/100 is built from, why two tools disagree, and which differences are noise.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "What Does Your YouTube Thumbnail Score Actually Mean?",
    description:
      "The rubric behind a thumbnail score, why two tools give two answers, and how to use the number without over-reading it.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "What Does Your YouTube Thumbnail Score Actually Mean?",
    description:
      "A score is arithmetic on a rubric, not a prediction of clicks. Here is exactly what goes into one.",
  },
}

const FAQS = [
  {
    question: "Is a thumbnail score a prediction of click-through rate?",
    answer:
      "No. A score is a rubric converted into a number: specific properties of the image are measured, weighted, and added up. Click-through rate depends on the idea, the title, the audience, the competition in the feed, and timing — none of which an image-only checker can see. The score describes the image, not the outcome.",
  },
  {
    question: "Why do two thumbnail testers give me different scores?",
    answer:
      "Because there is no shared standard. Each tool chooses its own checks, weights, and rounding, and some use a trained model instead of fixed rules. A 78 in one tool and a 64 in another usually means the two rubrics disagree about what matters, not that one is wrong. Compare versions of your own thumbnail inside one tool.",
  },
  {
    question: "What is a good YouTube thumbnail score?",
    answer:
      "Only your tool's own bands are meaningful. In PreYT's analyzer, 80 and above means the measured checks are satisfied; 65–79 means at least one check is borderline; below 65 means a measurable property failed. A high score still cannot rescue a weak idea, and a low score does not guarantee a bad video.",
  },
  {
    question: "Does a higher score mean more views?",
    answer:
      "Not reliably. The score covers legibility properties that make a thumbnail readable at feed size. Whether the promise is interesting, and whether the video keeps it, are separate questions. A readable thumbnail for a video nobody wants still loses.",
  },
  {
    question: "How much score movement is meaningful?",
    answer:
      "Treat small moves as noise. The rubric uses thresholds, so a two- or three-point change often means one property crossed a boundary rather than a real improvement. Change one thing, re-run, and look for a change large enough to move a band — or for the specific recommendation to disappear.",
  },
]

const TOC = [
  { id: "live-score-analyzer", title: "Test Your Thumbnail Score Live", level: 2 },
  { id: "what-number-built-from", title: "What the Number Is Actually Built From", level: 2 },
  { id: "why-two-tools-disagree", title: "Why Two Tools Give You Two Different Scores", level: 2 },
  { id: "what-score-can-tell", title: "What a Score Can Tell You", level: 2 },
  { id: "what-score-cannot-tell", title: "What a Score Cannot Tell You", level: 2 },
  { id: "how-to-raise-score", title: "How to Raise the Score Without Redesigning", level: 2 },
  { id: "compare-two-versions", title: "How to Compare Two Versions Fairly", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function ThumbnailScoreMeaningPage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-12"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "SCORE, THEN READ THE RECOMMENDATIONS",
    headline: "See which checks your thumbnail is failing",
    body: `The analyzer reports contrast, average luminance, timestamp-zone risk, and the specific fix for each — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
    href: "/youtube-thumbnail-analyzer",
    button: "Open the Analyzer",
    tool: "thumbnail-analyzer",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/blog" },
          {
            name: "What Does Your YouTube Thumbnail Score Actually Mean?",
            url: `/blog/${SLUG}`,
          },
        ]}
      />
      <ArticleSchema
        headline="What Does Your YouTube Thumbnail Score Actually Mean?"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="What Does Your YouTube Thumbnail Score Actually Mean?"
        description="You uploaded a thumbnail, a tool said 78/100, and now you have to decide whether that is good. The number is more useful than it looks — and less meaningful than most tools imply."
        tldr="A thumbnail score is a rubric converted into a number: it tells you which measurable legibility checks passed (contrast, exposure, safe zone). It does not forecast CTR, because an image-only score cannot see your idea, title, or feed neighbors."
        category={post?.category ?? "Titles & Thumbnails"}
        categorySlug={post?.categorySlug ?? "titles-thumbnails"}
        readTime={post?.readTime ?? "7 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="What does my thumbnail score actually mean?"
        offerToolId="thumbnail-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["Thumbnail Score", "CTR Rubric", "Contrast", "Safe Zones"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="live-score-analyzer" aria-label="YouTube thumbnail score analyzer" className="scroll-mt-24">
            <BlogCompactToolCard
              toolId="thumbnail-analyzer"
              postSlug={SLUG}
              caption="Check Your Thumbnail Score Now · Free"
            />
          </section>

          <section id="what-number-built-from" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What the Number Is Actually Built From
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              A score is only as honest as its rubric, so here is the one behind the analyzer
              above. It measures three properties of the image, adds them to a base, and clamps
              the result:
            </p>
            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-neutral-50 text-neutral-950 border-b border-neutral-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-bold">Check</th>
                    <th className="text-left px-4 py-3 font-bold">What counts as passing</th>
                    <th className="text-left px-4 py-3 font-bold">Effect</th>
                  </tr>
                </thead>
                <tbody className="text-neutral-700">
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3">Contrast</td>
                    <td className="px-4 py-3">Brightest-to-darkest luminance ratio of at least 4.5:1</td>
                    <td className="px-4 py-3 font-mono text-xs">+15</td>
                  </tr>
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3">Exposure</td>
                    <td className="px-4 py-3">Average luminance between 30 and 70 (of 255)</td>
                    <td className="px-4 py-3 font-mono text-xs">+10</td>
                  </tr>
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3">Timestamp zone</td>
                    <td className="px-4 py-3">Bottom-right area is visually calm</td>
                    <td className="px-4 py-3 font-mono text-xs">+10</td>
                  </tr>
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3">Timestamp zone</td>
                    <td className="px-4 py-3">Bottom-right area is busy</td>
                    <td className="px-4 py-3 font-mono text-xs">−15</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-neutral-700 leading-relaxed">
              The base is 70 and the result is clamped between 45 and 98. In practice the floor is
              never reached: the worst combination still scores 55, and the best is capped at 98.
              That is worth knowing before you read anything into the number.{" "}
              <strong className="text-neutral-950">The scale does not start at zero and does not reach 100.</strong>
            </p>
            <p className="text-neutral-700 leading-relaxed">
              It also means the rubric is coarse. One property crossing its threshold can move the
              score by ten points, while a real improvement that stays on the same side of the
              threshold changes nothing. The number is a summary of three pass/fail checks, not a
              continuous quality measure.
            </p>
          </section>

          <BlogToolCta
            href="/youtube-thumbnail-tester"
            eyebrow="COMPARE TWO CANDIDATES"
            headline="Put two thumbnail drafts side by side instead of guessing"
            body="Compare two genuinely different thumbnail compositions inside simulated mobile and desktop feeds."
            button="Compare two thumbnails"
            postSlug={SLUG}
            tool="thumbnail-tester"
            variant="early"
          />

          <section id="why-two-tools-disagree" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Why Two Tools Give You Two Different Scores
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              There is no industry standard for thumbnail scoring. Each tool picks its own checks
              and weights, and some replace fixed rules with a trained model whose reasoning is not
              published. Upload the same image to three tools and you can get three numbers that
              are not comparable to each other.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              The category is not always careful about this. One widely ranked checker states on
              its own page that its AI scores do not measure actual click-through rate — an honest
              disclaimer that most score screens do not repeat. If a tool presents a score as a
              CTR forecast without evidence, that is a marketing claim, not a measurement.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              The practical rule:{" "}
              <strong className="text-neutral-950">
                use one rubric to compare your own versions, never to compare yourself to someone else.
              </strong>{" "}
              A 78 from one tool and a 64 from another are answers to different questions.
            </p>
          </section>

          <section id="what-score-can-tell" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What a Score Can Tell You
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Whether the card survives downscaling.</strong>{" "}
                Contrast and exposure are measured on a 320×180 reduction, which is close to how
                the feed renders it. See{" "}
                <Link href="/blog/youtube-thumbnail-contrast" className="text-red-600 underline underline-offset-2">
                  the contrast guide
                </Link>{" "}
                for why this matters more than full-size appearance.
              </li>
              <li>
                <strong className="text-neutral-950">Whether the timestamp badge will cover something.</strong>{" "}
                A busy bottom-right corner loses information to YouTube&rsquo;s duration overlay —
                the{" "}
                <Link href="/blog/youtube-thumbnail-size-and-safe-zones" className="text-red-600 underline underline-offset-2">
                  safe zone guide
                </Link>{" "}
                maps the area.
              </li>
              <li>
                <strong className="text-neutral-950">Whether a revision improved or regressed.</strong>{" "}
                Same image, same rubric, one change at a time. That is the comparison the score is
                actually built for.
              </li>
            </ul>
          </section>

          <section id="what-score-cannot-tell" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What a Score Cannot Tell You
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Whether the idea is interesting.</strong> A
                perfectly legible card for a video nobody wants still loses.
              </li>
              <li>
                <strong className="text-neutral-950">Whether the title and thumbnail work together.</strong>{" "}
                They are read as one unit; a score sees only the image. The{" "}
                <Link href="/blog/title-vs-thumbnail-youtube" className="text-red-600 underline underline-offset-2">
                  title vs thumbnail split
                </Link>{" "}
                covers the pairing.
              </li>
              <li>
                <strong className="text-neutral-950">Whether the click is deserved.</strong> A card
                that over-promises earns the click and loses the session — the{" "}
                <Link href="/blog/what-is-a-good-audience-retention-rate-on-youtube" className="text-red-600 underline underline-offset-2">
                  retention guide
                </Link>{" "}
                explains the trade.
              </li>
              <li>
                <strong className="text-neutral-950">What your actual CTR is.</strong> That number
                exists only after publishing, in YouTube Studio, against real impressions.
              </li>
            </ul>
            <p className="text-neutral-700 leading-relaxed">
              For the broader quality check — legibility, focal contrast, dark mode, safe zones,
              and title pairing in order — the{" "}
              <Link href="/blog/is-my-youtube-thumbnail-good" className="text-red-600 underline underline-offset-2">
                five-check thumbnail test
              </Link>{" "}
              is the place to start.
            </p>
          </section>

          <section id="how-to-raise-score" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              How to Raise the Score Without Redesigning
            </h2>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Separate by brightness, not hue.</strong> A
                colour shift can collapse to the same grey after downscaling; a luminance gap
                survives it.
              </li>
              <li>
                <strong className="text-neutral-950">Move exposure toward the middle.</strong> Very
                dark cards dissolve into dark feeds; very bright ones lose text contrast on mobile.
              </li>
              <li>
                <strong className="text-neutral-950">Clear the bottom-right corner.</strong> Moving
                a face or a punchline out of the badge zone is usually a two-minute edit and the
                single largest score swing available.
              </li>
            </ol>
            <p className="text-neutral-700 leading-relaxed">
              If the card still looks soft after those fixes, the cause is usually detail density
              rather than blur —{" "}
              <Link href="/blog/youtube-thumbnail-blurry-on-mobile" className="text-red-600 underline underline-offset-2">
                why thumbnails look blurry on mobile
              </Link>{" "}
              covers the three real causes.
            </p>
          </section>

          <section id="compare-two-versions" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              How to Compare Two Versions Fairly
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Change one property at a time, re-run the same tool, and compare the recommendation
              list as well as the number. If the recommendation disappeared, the fix worked even
              when the score barely moved. If both versions pass every check, the score has nothing
              left to tell you — the decision is now about the idea and the title, which no
              image-only score can judge.
            </p>
          </section>

          <BlogFaqAccordion items={FAQS} />

          <RelatedGuides
            slugs={[
              "is-my-youtube-thumbnail-good",
              "youtube-thumbnail-contrast",
              "youtube-thumbnail-size-and-safe-zones",
              "youtube-thumbnail-blurry-on-mobile",
              "how-to-improve-youtube-thumbnail-ctr",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </div>
      </BlogArticleShell>
    </>
  )
}
