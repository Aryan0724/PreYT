import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { IntentOffer } from "@/components/conversion/intent-offer"
import { NewsletterSignup } from "@/components/conversion/newsletter-signup"
import { RelatedToolLinks } from "@/components/blog/related-tool-links"
import { TitleAnalyzer } from "@/components/tools/title-analyzer"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Will Your YouTube Title Get Cut Off? Test It Before You Publish",
  description:
    "Why mobile feeds cut titles mid-sentence, how to test your exact title in seconds, and the tail rules that keep the payoff visible. Free checker embedded in the guide.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/blog/youtube-title-cut-off",
  },
  openGraph: {
    title: "Will Your YouTube Title Get Cut Off? Test It Before You Publish",
    description:
      "Paste your title, see exactly where a phone screen cuts it — plus the three tail rules that keep the hook visible.",
    url: "https://preyt.integralgroups.in/blog/youtube-title-cut-off",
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

export default function TitleCutOffPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          {
            name: "Will Your YouTube Title Get Cut Off?",
            url: "/blog/youtube-title-cut-off",
          },
        ]}
      />
      <FaqSchema items={FAQS} />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono uppercase tracking-wider">
            <span>[ GUIDE + INSTANT CHECKER ]</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            Will Your YouTube Title Get Cut Off? Test It Before You Publish
          </h1>
          <p className="text-neutral-600 text-lg leading-relaxed">
            The mobile feed shows roughly two lines — everything after that disappears. Paste
            your title below to see exactly where the cut lands, then use the tail rules to make
            sure the payoff survives it.
          </p>
        </header>

        <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-700 leading-relaxed mb-10">
          <strong className="text-neutral-950">The honest short answer:</strong> there is no
          official character limit — the cut depends on the device and font. Around 54
          characters is a practical working boundary for the first visible sentence, and the
          checker below previews that worst realistic case. If your hook or payoff sits after
          it, most viewers never see it.
        </div>

        {/* The checker is the guide. */}
        <section aria-label="YouTube title analyzer" className="mb-14">
          <TitleAnalyzer />
        </section>

        <article className="space-y-12">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              What Actually Gets Cut Off on Mobile
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Mobile feeds render titles at a fixed line count, not a fixed character count. The
              visible portion shrinks as you add words, and depends on character widths — narrow
              letters fit more than wide ones, and spaces decide where the ellipsis lands. That
              is why two titles of equal length can truncate at very different words.
            </p>
            <p className="text-neutral-600 leading-relaxed">
              The practical consequence: design the <em>first sentence</em> to stand alone. If
              the visible part already sets up tension, the hidden tail is a bonus rather than a
              load-bearing part of the hook.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Why the Cut Matters More Than the Count
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Creators often treat truncation as a cosmetic warning in Studio. It is closer to a
              copywriting failure: the half of the title that would have closed the loop —
              the twist, the number, the consequence — is exactly the half most commonly placed
              last. The viewer sees an incomplete thought and keeps scrolling, not because the
              video is weak, but because the promise was cut in half.
            </p>
            <p className="text-neutral-600 leading-relaxed">
              The companion explainer on{" "}
              <Link href="/blog/mobile-viewport-truncation-youtube-titles" className="text-red-600 underline underline-offset-2">
                mobile viewport truncation
              </Link>{" "}
              covers the mechanics; this page is about checking your own title and fixing it.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">The Three Tail Rules</h2>
            <ol className="list-decimal list-inside space-y-3 text-neutral-600 leading-relaxed">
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

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Title Length Is a Range, Not a Number
            </h2>
            <p className="text-neutral-600 leading-relaxed">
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

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-neutral-950">
              Test the Pair, Not Just the Title
            </h2>
            <p className="text-neutral-600 leading-relaxed">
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
            [ BEFORE YOU PUBLISH ]
          </div>
          <h2 className="text-xl font-bold">Check the card before you film.</h2>
          <p className="text-sm text-neutral-400 leading-relaxed max-w-xl">
            The full title analyzer tests truncation across viewports and scores the hook. Pair
            it with the thumbnail analyzer so both halves of the card are checked in one sitting.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/youtube-title-analyzer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Open Title Analyzer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/youtube-thumbnail-analyzer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-700 hover:border-neutral-400 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Thumbnail Analyzer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <NewsletterSignup source={`blog:youtube-title-cut-off`} />
        </div>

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
      </main>

      <IntentOffer
        toolId="title-analyzer"
        postSlug="youtube-title-cut-off"
        intent="Will my YouTube title get cut off on mobile?"
      />

      <RelatedToolLinks postSlug="youtube-title-cut-off" />
      <Footer />
    </>
  )
}
