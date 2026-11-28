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
import { ArrowRight, Mail } from "lucide-react"

export const metadata: Metadata = {
  title: "Is My YouTube Thumbnail Good? How to Tell in 30 Seconds",
  description:
    "An honest, practical way to judge a YouTube thumbnail before uploading: feed-size legibility, focal contrast, dark-mode separation, and the timestamp safe zone. Test yours free, right here.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/blog/is-my-youtube-thumbnail-good",
  },
  openGraph: {
    title: "Is My YouTube Thumbnail Good? How to Tell in 30 Seconds",
    description:
      "Run the five checks that actually predict thumbnail legibility — contrast at feed size, dark-mode separation, and the timestamp danger zone. Free, no signup.",
    url: "https://preyt.integralgroups.in/blog/is-my-youtube-thumbnail-good",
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

export default function IsMyThumbnailGoodPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "Is My YouTube Thumbnail Good?", url: "/blog/is-my-youtube-thumbnail-good" },
        ]}
      />
      <FaqSchema items={FAQS} />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono uppercase tracking-wider">
            <span>[ GUIDE + INSTANT TOOL ]</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            Is My YouTube Thumbnail Good? How to Tell in 30 Seconds
          </h1>
          <p className="text-neutral-600 text-lg leading-relaxed">
            Not with opinions. With the five checks that decide whether a card works at the
            size viewers actually see it — and a free analyzer embedded below that runs the
            mechanical checks for you.
          </p>
        </header>

        <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-700 leading-relaxed mb-10">
          <strong className="text-neutral-950">The honest short answer:</strong> a thumbnail is
          &ldquo;good&rdquo; when three things are true — the subject reads at roughly 120 pixels
          wide, the composition survives both light and dark feeds, and the bottom-right corner
          stays clear of YouTube&rsquo;s duration badge. Everything else is taste and context.
          Test those three in the analyzer below; it runs locally, with no signup.
        </div>

        {/* The tool IS the guide — conversion happens here, not in a sidebar link. */}
        <section aria-label="YouTube thumbnail analyzer" className="mb-14">
          <ThumbnailAnalyzer />
        </section>

        <article className="space-y-12">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              What &ldquo;Good&rdquo; Actually Means for a Thumbnail
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              A thumbnail has one job: convert an impression into a click without misleading
              the viewer. That makes &ldquo;good&rdquo; contextual — the same card can be strong on
              one channel and invisible on another, because it competes with the shelves it
              appears on, not in isolation.
            </p>
            <p className="text-neutral-600 leading-relaxed">
              What <em>is</em> mechanical is legibility. Before a viewer can be persuaded, the
              image has to be readable at feed size, on both themes, with YouTube&rsquo;s overlay
              furniture in place. Those are measurable properties, and they are what the
              analyzer below checks.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              The 30-Second Test: Five Checks, In Order
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-neutral-600 leading-relaxed">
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

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              What to Fix First, Based on Your Score
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-neutral-200 bg-white space-y-2">
                <div className="font-mono text-xs font-bold text-red-600 uppercase tracking-wider">45–64</div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Rebuild the composition before uploading. Pick one subject, one background,
                  one readable gap. Cosmetic tweaks will not move a card in this band.
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200 bg-white space-y-2">
                <div className="font-mono text-xs font-bold text-amber-600 uppercase tracking-wider">65–79</div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Fix the flagged item only — usually contrast or the timestamp corner. One
                  targeted change beats a redesign you cannot verify.
                </p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200 bg-white space-y-2">
                <div className="font-mono text-xs font-bold text-emerald-600 uppercase tracking-wider">80+</div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Legibility passes. From here, differentiation is about the idea and the
                  shelf — compare against the neighbors you will actually appear beside.
                </p>
              </div>
            </div>
            <p className="text-neutral-600 leading-relaxed">
              These bands are this tool&rsquo;s heuristics, not YouTube thresholds. Their value is
              relative: same image, better score, then watch your own click-through rate over
              a handful of uploads — the{" "}
              <Link href="/blog/what-is-a-good-youtube-ctr" className="text-red-600 underline underline-offset-2">
                CTR benchmarks guide
              </Link>{" "}
              explains why your own median is the only honest bar.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Three Things a Thumbnail Check Cannot Tell You
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Being honest about the limits is the difference between a tool and a horoscope:
            </p>
            <ul className="list-disc list-inside space-y-2 text-neutral-600 leading-relaxed">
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

        {/* Closing conversion block: email capture lives inside the tool above;
            this block routes readers who scrolled past it back into the loop. */}
        <div className="mt-16 p-8 rounded-3xl bg-neutral-950 text-white space-y-4">
          <div className="text-[10px] font-mono font-bold text-red-500 uppercase tracking-widest">
            [ KEEP THE LOOP ]
          </div>
          <h2 className="text-xl font-bold">Fix the card before you film.</h2>
          <p className="text-sm text-neutral-400 leading-relaxed max-w-xl">
            Run the analyzer on every thumbnail before upload, email yourself the score, and
            re-check after fixes. The six-step pre-upload audit puts this into a full workflow.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/youtube-thumbnail-analyzer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Open the Full Analyzer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/blog/how-to-audit-youtube-video-packaging-before-filming"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-700 hover:border-neutral-400 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              The Pre-Upload Audit <Mail className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <NewsletterSignup source={`blog:is-my-youtube-thumbnail-good`} />
        </div>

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
      </main>

      <IntentOffer
        toolId="thumbnail-analyzer"
        postSlug="is-my-youtube-thumbnail-good"
        intent="Is my YouTube thumbnail good enough to publish?"
      />

      <RelatedToolLinks postSlug="is-my-youtube-thumbnail-good" />
      <Footer />
    </>
  )
}
