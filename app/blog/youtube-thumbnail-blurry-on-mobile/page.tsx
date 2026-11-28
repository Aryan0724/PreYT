import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { IntentOffer } from "@/components/conversion/intent-offer"
import { NewsletterSignup } from "@/components/conversion/newsletter-signup"
import { RelatedToolLinks } from "@/components/blog/related-tool-links"
import { ThumbnailAnalyzer } from "@/components/tools/thumbnail-analyzer"
import { ArrowRight, Image as ImageIcon } from "lucide-react"

export const metadata: Metadata = {
  title: "Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)",
  description:
    "It usually isn't blur — it's detail density collapsing at feed size. The three real causes of soft-looking thumbnails on phones, the fixes for each, and a free 30-second check.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/blog/youtube-thumbnail-blurry-on-mobile",
  },
  openGraph: {
    title: "Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)",
    description:
      "Over-detailed text, wrong source files, and fine patterns that vanish at feed size — the three causes, with fixes you can apply in minutes.",
    url: "https://preyt.integralgroups.in/blog/youtube-thumbnail-blurry-on-mobile",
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

export default function BlurryOnMobilePage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          {
            name: "Why Your YouTube Thumbnail Looks Blurry on Mobile",
            url: "/blog/youtube-thumbnail-blurry-on-mobile",
          },
        ]}
      />
      <FaqSchema items={FAQS} />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono uppercase tracking-wider">
            <span>[ FEED-SIZE DIAGNOSTIC ]</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            Why Your YouTube Thumbnail Looks Blurry on Mobile (and How to Fix It)
          </h1>
          <p className="text-neutral-600 text-lg leading-relaxed">
            In most cases it isn&rsquo;t blur at all — it&rsquo;s detail density collapsing when
            the feed shrinks your card. Here are the three real causes, the fix for each, and
            a 30-second check you can run right now.
          </p>
        </header>

        <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-700 leading-relaxed mb-10">
          <strong className="text-neutral-950">The honest short answer:</strong> a phone feed
          shows your thumbnail at a fraction of its upload size. Anything that depends on
          fine detail — small text, thin lines, busy textures — averages away in that downscale
          and reads as &ldquo;blurry.&rdquo; Fix the composition, not just the file: fewer elements,
          bigger shapes, heavier text.
        </div>

        <article className="space-y-12">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Why Mobile Makes Detail Disappear
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              A thumbnail is uploaded at 1280×720, but a feed impression renders it at a small
              fraction of that width — roughly phone-thumbnail scale before any tap. When an
              image is reduced that far, neighboring pixels blend: dense text becomes a grey
              smear, thin outlines vanish, and textured backgrounds turn into noise. The file
              is technically sharp; the <em>viewing size</em> is what makes it look soft.
            </p>
            <p className="text-neutral-600 leading-relaxed">
              That is why checking your thumbnail on a desktop editor full-size tells you so
              little. The only preview that matters is the one at feed scale — which is exactly
              what the analyzer below reproduces, using the mini preview and the contrast
              measurements together.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Cause 1: Text That&rsquo;s Too Small or Too Thin
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              The most common cause by far. A sentence that looks elegant at 1280 pixels wide
              is unreadable at feed size, and the viewer reads the resulting mush as poor
              image quality. The fix is disciplined typography:
            </p>
            <ul className="list-disc list-inside space-y-2 text-neutral-600 leading-relaxed">
              <li>Three to five words maximum — one idea, not a caption.</li>
              <li>Large size and a heavy weight; thin and light fonts lose first.</li>
              <li>High contrast against a clean area, not over busy detail.</li>
              <li>Store the thumbnail as its own design, not a shrunken screenshot.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Cause 2: The Wrong Source File or Heavy Re-Compression
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Upload YouTube&rsquo;s documented spec: 1280×720 pixels, 16:9, under 2 MB, saved as
              JPG, PNG, GIF, or BMP. Beyond that, two habits create false blur:
            </p>
            <ul className="list-disc list-inside space-y-2 text-neutral-600 leading-relaxed">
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
            <p className="text-neutral-600 leading-relaxed">
              The technical spec in full — dimensions, aspect ratio, and the duration badge
              overlay — lives in the{" "}
              <Link href="/blog/youtube-thumbnail-size-and-safe-zones" className="text-red-600 underline underline-offset-2">
                thumbnail size and safe zones guide
              </Link>
              .
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Cause 3: Fine Patterns That Collapse at Feed Size
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Noise textures, thin grids, small repeated shapes, and busy collages all share a
              property: their visual information lives in details smaller than a feed pixel.
              Shrink the card and they average into flat grey. The fix is to replace detail
              with structure — bold shapes, strong silhouettes, simple gradients — so the
              composition survives the downscale instead of depending on what it loses.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-neutral-950">
              The 30-Second Check: Test Your Own Thumbnail
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Upload your file below. The analyzer renders it at feed scale, measures focal
              contrast and luminance, flags the timestamp corner, and lets you email yourself
              the score and fix list — no signup, and the image never leaves your browser.
            </p>
            <ThumbnailAnalyzer />
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">The Fix Checklist</h2>
            <ol className="list-decimal list-inside space-y-3 text-neutral-600 leading-relaxed">
              <li>Reduce the design to one subject and one idea.</li>
              <li>Cut text to three to five large, heavy words.</li>
              <li>Replace textures and thin patterns with bold shapes.</li>
              <li>Increase subject-to-background contrast until it reads at 120 pixels wide.</li>
              <li>Keep the bottom-right timestamp corner empty.</li>
              <li>Export once at 1280×720, high quality, without over-sharpening.</li>
              <li>Re-run the analyzer and compare scores before and after.</li>
            </ol>
            <p className="text-neutral-600 leading-relaxed">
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

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {FAQS.map((faq) => (
                <div key={faq.question} className="space-y-2">
                  <h3 className="font-bold text-neutral-950">{faq.question}</h3>
                  <p className="text-neutral-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </article>

        <div className="mt-16 p-8 rounded-3xl bg-neutral-950 text-white space-y-4">
          <div className="text-[10px] font-mono font-bold text-red-500 uppercase tracking-widest">
            [ BEFORE YOU UPLOAD ]
          </div>
          <h2 className="text-xl font-bold">Sharp at full size, readable at feed size.</h2>
          <p className="text-sm text-neutral-400 leading-relaxed max-w-xl">
            The mobile feed simulator shows your card at real display dimensions next to the
            measured contrast numbers — the two views that decide whether a scrolling viewer
            stops.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tools/youtube-feed-preview"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Open Feed Preview <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/youtube-thumbnail-analyzer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-700 hover:border-neutral-400 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Thumbnail Analyzer <ImageIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <NewsletterSignup source={`blog:youtube-thumbnail-blurry-on-mobile`} />
        </div>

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
      </main>

      <IntentOffer
        toolId="thumbnail-analyzer"
        postSlug="youtube-thumbnail-blurry-on-mobile"
        intent="Why does my thumbnail look blurry on mobile?"
      />

      <RelatedToolLinks postSlug="youtube-thumbnail-blurry-on-mobile" />
      <Footer />
    </>
  )
}
