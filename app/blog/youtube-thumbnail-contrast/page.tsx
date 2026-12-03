import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "youtube-thumbnail-contrast"

export const metadata: Metadata = {
  title: "What Is a Good Contrast Ratio for a YouTube Thumbnail?",
  description:
    "Contrast is the cheapest click lever you control. What a usable subject-to-background ratio looks like, why dark mode changes the answer, and how to measure yours free in the browser.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "What Is a Good Contrast Ratio for a YouTube Thumbnail?",
    description:
      "A practical contrast target for thumbnails, why dark mode breaks otherwise-fine cards, and a free in-browser measurement.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "What Is a Good Contrast Ratio for a YouTube Thumbnail?",
    description:
      "The contrast target that survives feed size, and the dark-mode trap most thumbnails fall into.",
  },
}

const FAQS = [
  {
    question: "What contrast ratio should a YouTube thumbnail have?",
    answer:
      "There is no official YouTube threshold. A useful working target is roughly 4.5:1 between the focal subject and its immediate background — a number borrowed from accessibility practice, where it describes text that stays readable for most people. For thumbnails it functions as a legibility floor: below it, the subject starts blending into the background once the image is shrunk to feed size.",
  },
  {
    question: "Why does my thumbnail look fine on desktop but flat on mobile?",
    answer:
      "Downscaling averages neighboring pixels. At feed size, a subject that separated from its background by subtle shading loses that separation, while a subject with a hard luminance gap keeps it. The desktop preview shows detail the feed cannot carry, so contrast problems appear on phones first.",
  },
  {
    question: "Does high contrast always mean a better thumbnail?",
    answer:
      "No. Contrast is legibility, not persuasion. A card can be perfectly readable and still be boring, off-topic, or indistinguishable from its neighbors. Treat contrast as the floor that lets the idea be seen — not the idea itself.",
  },
  {
    question: "What about dark mode?",
    answer:
      "Dark feeds add a second background: the app's own surface. A thumbnail with dark edges dissolves into it, so the card looks smaller and less defined than it does on a light page. A bright rim, a light background panel, or a clear edge treatment keeps the silhouette visible in both themes.",
  },
  {
    question: "Can I measure contrast without design software?",
    answer:
      "Yes. The analyzer embedded in this guide samples your image in the browser, reports a focal contrast ratio and luminance figures, and previews the result at feed scale. The image is drawn to a local canvas and is never uploaded.",
  },
]

const TOC = [
  { id: "contrast-analyzer", title: "Measure Thumbnail Contrast Live", level: 2 },
  { id: "what-contrast-does", title: "What Contrast Actually Does in a Feed", level: 2 },
  { id: "working-target", title: "The 4.5:1 Working Target, and Its Honest Limits", level: 2 },
  { id: "why-dark-mode-breaks", title: "Why Dark Mode Breaks Cards That Pass on a Light Page", level: 2 },
  { id: "three-ways-to-raise", title: "Three Ways to Raise Contrast Without Redesigning", level: 2 },
  { id: "what-contrast-cannot-fix", title: "What Contrast Cannot Fix", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function ThumbnailContrastPage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-12"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "MEASURE, THEN DECIDE",
    headline: "Stop guessing about contrast — measure it",
    body: `Check subject-to-background ratio, average luminance, and dark-mode edge separation in 30 seconds. ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
    href: "/youtube-thumbnail-analyzer",
    button: "Open Contrast Analyzer",
    tool: "thumbnail-analyzer",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/blog" },
          {
            name: "What Is a Good Contrast Ratio for a YouTube Thumbnail?",
            url: `/blog/${SLUG}`,
          },
        ]}
      />
      <ArticleSchema
        headline="What Is a Good Contrast Ratio for a YouTube Thumbnail?"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="What Is a Good Contrast Ratio for a YouTube Thumbnail?"
        description="Contrast is the one packaging property you can measure instead of argue about. Here is the working target, why dark mode changes it, and a free way to check your own image in about 30 seconds."
        tldr="Aim for roughly a 4.5:1 luminance contrast ratio between your focal subject and its immediate background, then verify the outer edges in dark mode at feed size."
        category={post?.category ?? "Titles & Thumbnails"}
        categorySlug={post?.categorySlug ?? "titles-thumbnails"}
        readTime={post?.readTime ?? "6 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="Does my thumbnail have enough contrast to read in the feed?"
        offerToolId="thumbnail-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["Thumbnail Contrast", "Dark Mode", "Luminance", "CTR"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="contrast-analyzer" aria-label="YouTube thumbnail contrast analyzer" className="scroll-mt-24">
            <BlogCompactToolCard
              toolId="thumbnail-analyzer"
              postSlug={SLUG}
              caption="Test Thumbnail Contrast Now · Free"
            />
          </section>

          <section id="what-contrast-does" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What Contrast Actually Does in a Feed
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              In a scrolling feed, a viewer is not reading your thumbnail — they are detecting it.
              Detection runs on edges and luminance differences. When the subject and background
              share a similar brightness, the boundary between them is weak, and the card reads as
              a single flat rectangle. When the difference is large, the subject pops before the
              viewer has decided to look.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              That is why contrast fixes often feel disproportionate: the composition has not
              changed, but the card suddenly becomes visible in motion. It is also why contrast
              problems are easy to miss in an editor — at full size, you are looking at detail the
              feed will discard.
            </p>
          </section>

          <BlogToolCta
            href="/tools/youtube-feed-preview"
            eyebrow="DARK MODE FEED TEST"
            headline="See if your edges disappear in YouTube Dark Mode"
            body="Preview your thumbnail inside a realistic mobile feed in both light and dark themes before you upload."
            button="Preview in Dark Mode"
            postSlug={SLUG}
            tool="public-feed-previewer"
            variant="early"
          />

          <section id="working-target" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              The 4.5:1 Working Target, and Its Honest Limits
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              The 4.5:1 figure comes from accessibility guidance for text legibility, where it
              describes a contrast level most people can read comfortably. It transfers to
              thumbnails as a rough floor: below it, subject-to-background separation is fragile
              once the image is scaled down.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              Two caveats matter. First, the measurement depends entirely on <em>which two regions</em>{" "}
              you compare — a bright sky behind a dark subject can score well while the actual
              focal point sits on a mid-tone background. Second, contrast is directional: a light
              subject on a dark ground and a dark subject on a light ground both work, while a
              mid-tone subject on a mid-tone ground fails regardless of how bold the design is.
            </p>
            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-neutral-50 text-neutral-950 border-b border-neutral-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-bold">Ratio</th>
                    <th className="text-left px-4 py-3 font-bold">What it tends to look like at feed size</th>
                  </tr>
                </thead>
                <tbody className="text-neutral-700">
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3 font-mono text-xs">Below 3:1</td>
                    <td className="px-4 py-3">Subject and ground merge; the card reads as one shape.</td>
                  </tr>
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3 font-mono text-xs">3:1 – 4.4:1</td>
                    <td className="px-4 py-3">Visible up close, soft in a moving feed.</td>
                  </tr>
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3 font-mono text-xs">4.5:1 – 7:1</td>
                    <td className="px-4 py-3">Reliable separation at thumbnail scale.</td>
                  </tr>
                  <tr className="border-t border-neutral-200">
                    <td className="px-4 py-3 font-mono text-xs">Above 7:1</td>
                    <td className="px-4 py-3">Very hard edge; can look cut out if unmanaged.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed">
              These bands describe this analyzer&rsquo;s heuristic behavior, not a published
              YouTube standard. Use them to compare versions of your own thumbnail, not to score
              yourself against other channels.
            </p>
          </section>

          <section id="why-dark-mode-breaks" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Why Dark Mode Breaks Cards That Pass on a Light Page
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              A meaningful share of feed viewing happens against a dark app surface, and that
              surface becomes part of your thumbnail&rsquo;s effective background. A card with a
              dark vignette, a black border, or a night-time scene has low contrast against the
              surrounding UI — the edge disappears and the card looks smaller than its neighbors.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              The usual fixes are cheap: brighten the outer edge, add a subtle light rim, or shift
              the background panel brighter than the subject&rsquo;s immediate surroundings. The
              point is not decoration — it is preserving the rectangle so the card occupies the
              space it paid for.
            </p>
          </section>

          <section id="three-ways-to-raise" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Three Ways to Raise Contrast Without Redesigning
            </h2>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Separate by brightness, not color.</strong>{" "}
                A hue shift alone often collapses to the same grey in a downscaled feed. Light
                subject on dark ground (or the reverse) survives the shrink.
              </li>
              <li>
                <strong className="text-neutral-950">Add an edge the feed can carry.</strong> A
                soft outline or rim light around the subject creates a boundary that survives
                averaging, where internal detail does not.
              </li>
              <li>
                <strong className="text-neutral-950">Simplify the ground.</strong> Busy
                backgrounds compete with the subject at every scale. Blurring, darkening, or
                replacing it usually raises measured contrast more than brightening the subject
                does.
              </li>
            </ol>
            <p className="text-neutral-700 leading-relaxed">
              The broader set of visual heuristics — salience, scroll velocity, colour temperature
              — is covered in the{" "}
              <Link href="/blog/how-to-improve-youtube-thumbnail-ctr" className="text-red-600 underline underline-offset-2">
                thumbnail CTR guide
              </Link>
              . This page is deliberately narrower: one measurable property, checked properly.
            </p>
          </section>

          <section id="what-contrast-cannot-fix" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What Contrast Cannot Fix
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">A weak idea.</strong> Maximum contrast on a
                video nobody wants still loses.
              </li>
              <li>
                <strong className="text-neutral-950">A covered focal point.</strong> The
                bottom-right corner carries YouTube&rsquo;s duration badge — see the{" "}
                <Link href="/blog/youtube-thumbnail-size-and-safe-zones" className="text-red-600 underline underline-offset-2">
                  safe zones guide
                </Link>
                .
              </li>
              <li>
                <strong className="text-neutral-950">Over-promising.</strong> A card that earns
                the click and loses the session damages the channel — the{" "}
                <Link href="/blog/what-is-a-good-audience-retention-rate-on-youtube" className="text-red-600 underline underline-offset-2">
                  retention guide
                </Link>{" "}
                covers that trade.
              </li>
            </ul>
            <p className="text-neutral-700 leading-relaxed">
              If you want the full quality bar rather than the single property, the{" "}
              <Link href="/blog/is-my-youtube-thumbnail-good" className="text-red-600 underline underline-offset-2">
                five-check thumbnail test
              </Link>{" "}
              walks through legibility, focal contrast, dark mode, the timestamp zone, and title
              pairing in order.
            </p>
          </section>

          <BlogFaqAccordion items={FAQS} />

          <RelatedGuides
            slugs={[
              "is-my-youtube-thumbnail-good",
              "how-to-improve-youtube-thumbnail-ctr",
              "youtube-thumbnail-size-and-safe-zones",
              "youtube-thumbnail-blurry-on-mobile",
              "title-vs-thumbnail-youtube",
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
