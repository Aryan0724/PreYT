import type { Metadata } from "next"
import Link from "next/link"
import { ArticleSchema, BreadcrumbSchema, FaqSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { BlogCTA } from "@/components/blog/BlogCTA"
import { getStaticBlogMeta } from "@/lib/blog-helpers"
import { FREE } from "@/lib/plans"

const SLUG = "why-high-impressions-low-ctr-youtube"
const TITLE = "High Impressions, Low CTR on YouTube? What to Fix"
const DESCRIPTION =
  "High impressions with low CTR on YouTube means viewers see your video but do not click. Here is how to read the traffic sources and fix your thumbnail or title."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: `https://preyt.integralgroups.in/blog/${SLUG}`,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `https://preyt.integralgroups.in/blog/${SLUG}`,
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
}

const FAQS = [
  {
    question: "What does high impressions and low CTR mean on YouTube?",
    answer:
      "YouTube is showing your video to a broad audience, but that audience is not clicking. Impressions confirm the topic is being offered to viewers; low CTR says your thumbnail and title are not convincing enough of them to choose your video.",
  },
  {
    question: "Does high impressions with low CTR mean YouTube stopped promoting my video?",
    answer:
      "Not initially. High impressions mean YouTube found an audience for the topic and surfaced the card. Low CTR means the packaging failed to earn the click at scale, which eventually slows that expansion unless the thumbnail or title improves.",
  },
  {
    question: "Should I change the thumbnail or the title first?",
    answer:
      "Read the traffic-source breakdown first. When browse or suggested impressions dominate, fix the thumbnail first because that is the surface viewers judge in a glance. When search impressions dominate and CTR is low, the title is the surface that failed to match the query.",
  },
  {
    question: "Is a low CTR always caused by a bad thumbnail?",
    answer:
      "No. Sometimes YouTube tests a video with a broader, colder audience where a lower CTR is normal. Compare your CTR with your own recent videos for the same traffic source and format before changing the packaging.",
  },
]

const TOC = [
  { id: "verdict", title: "High Impressions, Low CTR on YouTube: What It Means", level: 2 },
  { id: "what-it-does-not-mean", title: "What It Does Not Mean", level: 2 },
  { id: "diagnose-the-card", title: "Step 1: Read Your Traffic Sources in YouTube Studio", level: 2 },
  { id: "fix-sequence", title: "Step 2: Fix the Card in Order", level: 2 },
  { id: "when-low-ctr-is-normal", title: "When Low CTR Is Normal", level: 2 },
  { id: "frequently-asked-questions", title: "Frequently Asked Questions", level: 2 },
]

const linkClass = "font-medium text-red-600 underline underline-offset-2"

export default function HighImpressionsLowCTRPage() {
  const { post, relatedPosts } = getStaticBlogMeta(SLUG)
  const publishedAt = post?.publishedAt ?? "2026-11-11"
  const updatedAt = post?.updatedAt ?? publishedAt

  const cta = {
    eyebrow: "HIGH IMPRESSIONS, LOW CLICKS?",
    headline: "Find the card element costing you the click",
    body: `Run the thumbnail through the analyzer for focal contrast, luminance, and feed-size checks — ${FREE.noLoginChecks} checks without an account, or ${FREE.accountCreditsPerMonth} credits/month with a free account.`,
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
          { name: TITLE, url: `/blog/${SLUG}` },
        ]}
      />
      <ArticleSchema
        headline={TITLE}
        description={DESCRIPTION}
        url={`https://preyt.integralgroups.in/blog/${SLUG}`}
        datePublished={publishedAt}
        dateModified={updatedAt}
      />
      <FaqSchema items={FAQS} />

      <BlogArticleShell
        slug={SLUG}
        title={TITLE}
        description={DESCRIPTION}
        tldr="High impressions with low CTR means YouTube is still offering your video to new audiences, but your thumbnail and title are not converting those impressions into clicks. Check impressions by traffic source in Studio, fix the thumbnail for browse and suggested, and fix the title for search."
        category={post?.category ?? "Video Strategy"}
        categorySlug={post?.categorySlug ?? "video-strategy"}
        readTime={post?.readTime ?? "7 min read"}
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
              High Impressions, Low CTR on YouTube: What It Means
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              High impressions with low CTR together mean one thing: YouTube is showing your video to a broad
              audience, but the people who see it are not clicking. Impressions are the reach system saying the
              topic is relevant enough to test; CTR is how many of those tests your card turns into clicks. When
              the first number is high and the second is low, the video is being offered and the packaging is
              losing the choice.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              That makes this a packaging problem before it is a content problem — and the cheapest moment to fix
              it is now, while impressions are still arriving. A low-CTR video whose impressions keep accumulating
              is one card revision away from a better curve; the same video left alone becomes the{" "}
              <Link href="/blog/why-are-my-youtube-views-dropping" className={linkClass}>
                coasting shelf pattern
              </Link>{" "}
              over time.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2.5">
                <h3 className="font-bold text-neutral-950 text-base">The system is still offering your video</h3>
                <ul className="list-disc pl-5 text-neutral-700 text-sm space-y-1.5">
                  <li>
                    The reach machinery keeps surfacing your video to new impression audiences — the expansion
                    gates described in{" "}
                    <Link href="/blog/why-is-my-youtube-video-not-getting-impressions" className={linkClass}>
                      the impressions model
                    </Link>
                    .
                  </li>
                  <li>
                    It will keep showing it longer, but the widening stalls because the per-impression click rate
                    stays low.
                  </li>
                </ul>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-2.5">
                <h3 className="font-bold text-neutral-950 text-base">The click is being lost in the card</h3>
                <ul className="list-disc pl-5 text-neutral-700 text-sm space-y-1.5">
                  <li>
                    Thumbnail composition: the subject does not separate from the background at phone size, or the
                    visual hierarchy has no single focal point.
                  </li>
                  <li>
                    Title truncation on mobile: the hook or punchline is cut off before the viewer reaches it. Check
                    yours in the{" "}
                    <Link href="/youtube-title-analyzer" className={linkClass}>
                      title analyzer
                    </Link>
                    .
                  </li>
                  <li>
                    A title and thumbnail that repeat each other instead of splitting the job — one carrying the
                    hook, the other the specificity.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section id="what-it-does-not-mean" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              What It Does Not Mean
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              It does not mean YouTube has shadowbanned or penalized the video. There is no separate punishment
              switch to look for: a card that earns few clicks from many impressions simply stops earning wider
              distribution over time. The traffic effect is real — reach stops growing — but the cause is the
              card&rsquo;s conversion rate, not a hidden penalty.
            </p>
            <p className="text-neutral-700 leading-relaxed">
              It also does not automatically mean the idea is bad. High impressions are evidence that YouTube
              found an audience for the topic. The packaging may simply be losing to the videos beside it in that
              feed. Treat it as an idea–audience mismatch only after the packaging checks below have been run and
              the numbers still lag — that is the diagnosis in the{" "}
              <Link href="/blog/why-is-my-youtube-video-flopping" className={linkClass}>
                flop playbook
              </Link>
              .
            </p>
          </section>

          <section id="diagnose-the-card" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Step 1: Read Your Traffic Sources in YouTube Studio
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Before changing anything, aim the diagnosis. Open YouTube Studio, go to Analytics &rarr; Reach, and
              look at the impressions card broken down by traffic source. Each source fails differently:
            </p>
            <ul className="list-disc pl-6 text-neutral-700 space-y-2.5 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Browse and suggested impressions are high, CTR is low.</strong>{" "}
                The card is losing in a shelf of competing videos. That points at thumbnail legibility at phone
                size and a title that does not stand out in a mixed feed. Run the thumbnail through the{" "}
                <Link href="/youtube-thumbnail-analyzer" className={linkClass}>
                  thumbnail analyzer
                </Link>{" "}
                and compare two versions side by side in the{" "}
                <Link href="/youtube-thumbnail-tester" className={linkClass}>
                  thumbnail tester
                </Link>
                .
              </li>
              <li>
                <strong className="text-neutral-950">Suggested impressions are high, CTR is low.</strong> The
                pairing with neighbouring videos is the likely leak: your card may be copying the local aesthetic,
                or the previous video set an expectation this one does not meet. See{" "}
                <Link href="/blog/title-vs-thumbnail-youtube" className={linkClass}>
                  how the title and thumbnail split the job
                </Link>
                .
              </li>
              <li>
                <strong className="text-neutral-950">Search impressions are high, CTR is low.</strong> Search
                impressions have already matched a query, so a weak CTR there usually means the title does not
                deliver the promise the query implies. Paste the title into the{" "}
                <Link href="/youtube-title-analyzer" className={linkClass}>
                  title analyzer
                </Link>{" "}
                to see where it reads clearly and where it cuts off.
              </li>
            </ul>
            <p className="text-neutral-700 leading-relaxed">
              Write down total impressions and CTR for each source over the same date range. Compare them with
              your own recent videos of the same format and source — not with a universal benchmark. One
              drill-down replaces a week of guessing.
            </p>
          </section>

          <section id="fix-sequence" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              Step 2: Fix the Card in Order
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              The order matters because each change is easier to evaluate when it is made alone. Work through this
              list from the top:
            </p>
            <ol className="list-decimal pl-6 text-neutral-700 space-y-3 leading-relaxed">
              <li>
                <strong className="text-neutral-950">Fix the thumbnail first when browse or suggested leads.</strong>{" "}
                Compose the new card against the same promise at feed scale, with one subject and text that stays
                readable in a small phone preview. The analyzer reports contrast, luminance and feed-size
                legibility in one pass.
              </li>
              <li>
                <strong className="text-neutral-950">Fix the title next, especially when search leads.</strong>{" "}
                Front-load the words that carry the promise, keep the title inside a working mobile range, and
                avoid repeating what the thumbnail already says. The{" "}
                <Link href="/blog/what-is-the-best-youtube-title-length" className={linkClass}>
                  title length guide
                </Link>{" "}
                covers the working ranges and how to test them.
              </li>
              <li>
                <strong className="text-neutral-950">Use Test &amp; Compare where your Studio tier offers it.</strong>{" "}
                Multi-variant thumbnail testing separates the card change from everything else that changed at
                the same time. Read{" "}
                <Link href="/blog/how-to-test-a-youtube-title" className={linkClass}>
                  how to test titles before upload
                </Link>{" "}
                for the pre-publish half.
              </li>
              <li>
                <strong className="text-neutral-950">Re-read the numbers after days, not hours.</strong> Early CTR
                is noisy. Compare the post-change window with your own similar-format median in the{" "}
                <Link href="/blog/what-is-a-good-youtube-ctr" className={linkClass}>
                  CTR benchmark guide
                </Link>
                . See{" "}
                <Link href="/blog/change-youtube-thumbnail-after-upload" className={linkClass}>
                  what changes after upload
                </Link>{" "}
                before swapping anything.
              </li>
              <li>
                <strong className="text-neutral-950">Only then test the idea–audience match.</strong> If a legible
                thumbnail and a clear title both hold and CTR still trails your own median for the same surface,
                the audience being offered may be the mismatch.
              </li>
            </ol>
            <BlogCTA position="inline" slug={SLUG} category="Titles & Thumbnails" />
          </section>

          <section id="when-low-ctr-is-normal" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
              When Low CTR Is Normal
            </h2>
            <p className="text-neutral-700 leading-relaxed">
              Some configurations should read low, and redesigning there wastes effort:
            </p>
            <ul className="list-disc pl-6 text-neutral-700 space-y-2.5 leading-relaxed">
              <li>
                <strong className="text-neutral-950">New uploads in the first hours.</strong> The early sample is
                small by design; day-one CTR jumps around for reasons that have nothing to do with the card.
              </li>
              <li>
                <strong className="text-neutral-950">Search-dominant impression mixes.</strong> Matched-intent
                queries often click at modest rates even when the match is good. Do not benchmark a search-led
                video against a browse-led one.
              </li>
              <li>
                <strong className="text-neutral-950">Subscriber-notification surfaces.</strong> Notifications
                usually deliver a different CTR baseline from the home feed; the surface changed, not the card.
              </li>
              <li>
                <strong className="text-neutral-950">Small, high-trust channels.</strong> Returning viewers click
                at the rate the next video warrants. Compare against your own catalog, not a universal target.
              </li>
            </ul>
            <p className="text-neutral-700 leading-relaxed">
              In every case, &ldquo;low&rdquo; is relative to the right baseline: your own catalog, matched by
              surface and format.
            </p>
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
