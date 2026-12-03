import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "youtube-thumbnail-blurry-on-mobile"

export const metadata: Metadata = {
  title: "Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)",
  description:
    "It usually isn't blur — it's detail density collapsing at feed size. The three real causes of soft-looking thumbnails on phones, the fixes for each, and a free 30-second check.",
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: "Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)",
    description:
      "Over-detailed text, wrong source files, and fine patterns that vanish at feed size — the three causes, with fixes you can apply in minutes.",
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)",
    description:
      "The three real causes of soft-looking thumbnails at feed size — plus a free analyzer to check yours.",
  },
}

const FAQS = [
  {
    question: "Why does my thumbnail look blurry on my phone but sharp on desktop?",
    answer:
      "Because the phone feed renders the same file much smaller, and at that size fine detail averages together. What your desktop preview shows at full size is not what a viewer sees in a scrolling feed. Check the image at roughly 120 pixels wide — if the subject and text stop reading, the detail density is the problem, not the upload.",
  },
  {
    question: "What resolution should I upload for a sharp thumbnail?",
    answer:
      "YouTube's documented recommendation is 1280×720 (16:9), under 2 MB, as JPG, PNG, GIF, or BMP. Uploading larger than 1280×720 does not reliably improve feed sharpness, because YouTube re-encodes and resizes for display anyway — and heavy sharpening or noise can look worse after that processing.",
  },
  {
    question: "Why does small text on my thumbnail look pixelated?",
    answer:
      "Small text demands more detail than the feed size can carry. At smartphone scale, thin fonts and multi-line sentences collapse into mush. The fix is compositional, not technical: three to five words maximum, very large, heavy weight, and high contrast against an uncluttered area.",
  },
  {
    question: "Does exporting at higher quality help?",
    answer:
      "It helps remove one cause (compression artifacts) but not the common one (detail density). Export at high quality, avoid re-saving screenshots repeatedly, and then judge the result at feed size — that is where the decision happens.",
  },
]

const TOC = [
  { id: "why-mobile-makes-detail-disappear", title: "Why Mobile Makes Detail Disappear", level: 2 },
  { id: "cause-1-text", title: "Cause 1: Text That's Too Small or Too Thin", level: 2 },
  { id: "cause-2-compression", title: "Cause 2: The Wrong Source File or Heavy Re-Compression", level: 2 },
  { id: "cause-3-patterns", title: "Cause 3: Fine Patterns That Collapse at Feed Size", level: 2 },
  { id: "test-your-own-thumbnail", title: "The 30-Second Check: Test Your Own Thumbnail", level: 2 },
  { id: "the-fix-checklist", title: "The Fix Checklist", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

export default function BlurryOnMobilePage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-12"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "FEED-SIZE DIAGNOSTIC",
    headline: "Sharp at full size, readable at feed size",
    body: `The mobile feed simulator and analyzer show your card at real display dimensions next to measured contrast — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
    href: "/tools/youtube-feed-preview",
    button: "Open Feed Preview",
    tool: "thumbnail-analyzer",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/blog" },
          {
            name: "Why Your YouTube Thumbnail Looks Blurry on Mobile",
            url: `/blog/${SLUG}`,
          },
        ]}
      />
      <ArticleSchema
        headline="Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)"
        description={metadata.description as string}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title="Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)"
        description="In most cases it isn't blur at all — it's detail density collapsing when the feed shrinks your card. Here are the three real causes, the fix for each, and a 30-second check you can run right now."
        tldr="Mobile feeds shrink your 1280×720 upload down to roughly 120px wide, averaging small text, thin outlines, and busy textures into mush. Fix the composition first: fewer elements, larger shapes, and 3–5 heavy words."
        category={post?.category ?? "Titles & Thumbnails"}
        categorySlug={post?.categorySlug ?? "titles-thumbnails"}
        readTime={post?.readTime ?? "6 min read"}
        publishedAt={publishedAt}
        updatedAt={updatedAt}
        tableOfContents={TOC}
        cta={cta}
        intent="Why does my thumbnail look blurry on mobile?"
        offerToolId="thumbnail-analyzer"
        relatedPosts={relatedPosts}
        tags={post?.tags ?? ["Mobile Legibility", "Thumbnail Resolution", "Detail Density", "CTR"]}
      >
        <div className="space-y-8 text-neutral-800 leading-relaxed text-base sm:text-[17px]">
          <section id="why-mobile-makes-detail-disappear" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Why Mobile Makes Detail Disappear
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              A thumbnail is uploaded at 1280×720, but a feed impression renders it at a small
              fraction of that width — roughly phone-thumbnail scale before any tap. When an
              image is reduced that far, neighboring pixels blend: dense text becomes a grey
              smear, thin outlines vanish, and textured backgrounds turn into noise. The file
              is technically sharp; the <em>viewing size</em> is what makes it look soft.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              That is why checking your thumbnail on a desktop editor full-size tells you so
              little. The only preview that matters is the one at feed scale — which is exactly
              what the analyzer below reproduces, using the mini preview and the contrast
              measurements together.
            </p>
          </section>

          <BlogToolCta
            href="/youtube-thumbnail-analyzer"
            eyebrow="MOBILE SQUINT TEST"
            headline="Preview your thumbnail at real phone feed scale"
            body="Drop your draft into the analyzer to see whether text and subject outlines survive downscaling to ~120px."
            button="Check feed legibility"
            postSlug={SLUG}
            tool="thumbnail-analyzer"
            variant="early"
          />

          <section id="cause-1-text" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Cause 1: Text That&rsquo;s Too Small or Too Thin
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              The most common cause by far. A sentence that looks elegant at 1280 pixels wide
              is unreadable at feed size, and the viewer reads the resulting mush as poor
              image quality. The fix is disciplined typography:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-neutral-700 leading-relaxed">
              <li>Three to five words maximum — one idea, not a caption.</li>
              <li>Large size and a heavy weight; thin and light fonts lose first.</li>
              <li>High contrast against a clean area, not over busy detail.</li>
              <li>Store the thumbnail as its own design, not a shrunken screenshot.</li>
            </ul>
          </section>

          <section id="cause-2-compression" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Cause 2: The Wrong Source File or Heavy Re-Compression
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Upload YouTube&rsquo;s documented spec: 1280×720 pixels, 16:9, under 2 MB, saved as
              JPG, PNG, GIF, or BMP. Beyond that, two habits create false blur:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-neutral-700 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Re-saving a screenshot repeatedly.</strong>{" "}
                Each JPEG save adds compression artifacts that show up as smudge at feed size.
                Export once from the original design file.
              </li>
              <li>
                <strong className="text-neutral-950">Aggressive sharpening.</strong> YouTube
                re-encodes every upload; heavy sharpening halos turn into noisy edges after
                that processing. A clean export beats a &ldquo;maximized&rdquo; one.
              </li>
            </ul>
            <p className="text-neutral-700 leading-relaxed">
              The technical spec in full — dimensions, aspect ratio, and the duration badge
              overlay — lives in the{" "}
              <Link href="/blog/youtube-thumbnail-size-and-safe-zones" className="text-red-600 underline underline-offset-2">
                thumbnail size and safe zones guide
              </Link>
              .
            </p>
          </section>

          <section id="cause-3-patterns" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Cause 3: Fine Patterns That Collapse at Feed Size
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Noise textures, thin grids, small repeated shapes, and busy collages all share a
              property: their visual information lives in details smaller than a feed pixel.
              Shrink the card and they average into flat grey. The fix is to replace detail
              with structure — bold shapes, strong silhouettes, simple gradients — so the
              composition survives the downscale instead of depending on what it loses.
            </p>
          </section>

          <section id="test-your-own-thumbnail" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              The 30-Second Check: Test Your Own Thumbnail
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Run your draft in the analyzer to preview it at phone feed scale, measure contrast,
              and flag the timestamp corner — no signup, and the image never leaves your browser.
            </p>
            <BlogCompactToolCard
              toolId="thumbnail-analyzer"
              postSlug={SLUG}
              caption="Test Your Thumbnail Now · Free"
            />
          </section>

          <section id="the-fix-checklist" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              The Fix Checklist
            </h2>
            <ol className="list-decimal pl-5 space-y-3 text-neutral-700 leading-relaxed">
              <li>Reduce the design to one subject and one idea.</li>
              <li>Cut text to three to five large, heavy words.</li>
              <li>Replace textures and thin patterns with bold shapes.</li>
              <li>Increase subject-to-background contrast until it reads at 120 pixels wide.</li>
              <li>Keep the bottom-right timestamp corner empty.</li>
              <li>Export once at 1280×720, high quality, without over-sharpening.</li>
              <li>Re-run the analyzer and compare scores before and after.</li>
            </ol>
            <p className="text-neutral-700 leading-relaxed">
              Want the full quality bar beyond sharpness? The{" "}
              <Link href="/blog/is-my-youtube-thumbnail-good" className="text-red-600 underline underline-offset-2">
                five-check thumbnail test
              </Link>{" "}
              goes deeper on what &ldquo;good&rdquo; actually means, and the{" "}
              <Link href="/blog/how-to-improve-youtube-thumbnail-ctr" className="text-red-600 underline underline-offset-2">
                thumbnail CTR heuristics
              </Link>{" "}
              cover click behavior specifically.
            </p>
          </section>

          <BlogFaqAccordion items={FAQS} />

          <RelatedGuides
            slugs={[
              "youtube-thumbnail-size-and-safe-zones",
              "is-my-youtube-thumbnail-good",
              "how-to-improve-youtube-thumbnail-ctr",
              "title-vs-thumbnail-youtube",
            ]}
            kicker="FROM THE PREYT RESEARCH HUB"
            heading="Related Guides"
          />
        </div>
      </BlogArticleShell>
    </>
  )
}
