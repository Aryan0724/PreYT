import type { Metadata } from "next"
import Link from "next/link"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { ThumbnailTester } from "@/components/tools/thumbnail-tester"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { ArrowRight, CheckCircle2, ShieldCheck, Trophy, Layers } from "lucide-react"

export const metadata: Metadata = {
  title: "YouTube Thumbnail Tester",
  description: "Preview and compare two YouTube thumbnail drafts on mobile and desktop feeds, check dark-mode contrast, and verify the bottom-right safe zone before you upload.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-thumbnail-tester",
  },
  openGraph: {
    title: "YouTube Thumbnail Tester | PreYT",
    description: "Compare thumbnail drafts side-by-side on mobile and desktop feeds with contrast and safe-zone checks.",
    url: "https://preyt.integralgroups.in/youtube-thumbnail-tester",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YouTube Thumbnail Tester | PreYT",
    description: "Compare thumbnail drafts side-by-side on mobile and desktop feeds with contrast and safe-zone checks.",
  }
}

const THUMBNAIL_TESTER_FAQS = [
  {
    question: "How do you test YouTube thumbnails before publishing?",
    answer: "You can test thumbnails before publishing by previewing them in a simulated mobile and desktop feed. That lets you check legibility against dark mode, the bottom-right duration badge area, and how the title truncates without uploading anything to your channel."
  },
  {
    question: "Does YouTube have built-in thumbnail A/B testing?",
    answer: "YouTube Studio's Test & Compare feature lets you test up to 3 thumbnails after publishing and picks a winner from real watch time. A feed previewer is different: it shows both drafts on a simulated mobile and desktop feed before upload so you can remove obvious legibility problems first. It cannot predict which one will win."
  },
  {
    question: "What is the difference between thumbnail variants?",
    answer: "Effective thumbnail variations test clearly different concepts (such as a close-up face versus a wide action scene, or bright neon versus minimal high-key lighting) rather than a small colour tweak. Different directions give you a clearer read on which idea earns clicks with your audience."
  },
  {
    question: "How much does a good thumbnail increase YouTube views?",
    answer: "There is no honest multiplier. A clearer thumbnail can earn more clicks when impressions exist, but the size of that change depends on your niche, your audience and the video itself. Use a tester to remove obvious problems before upload, then judge the result against your own channel baseline."
  }
]

export default function YouTubeThumbnailTesterPage() {
  return (
    <StandaloneToolShell
      compact
      badge="Thumbnail Previewer"
      title="Test your YouTube thumbnail"
      accentTitle="in the real feed before upload"
      description="Upload two drafts below to check mobile feed legibility, dark-mode contrast, and the bottom-right duration badge safe zone."
    >
      <SoftwareAppSchema
        name="PreYT YouTube Thumbnail Tester"
        description="Free online YouTube thumbnail tester for side-by-side previewing on mobile and desktop feeds."
        applicationCategory="DesignApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "YouTube Thumbnail Tester", url: "/youtube-thumbnail-tester" }
        ]}
      />
      <FaqSchema items={THUMBNAIL_TESTER_FAQS} />

      {/* Interactive Thumbnail Tester Tool (above the fold) */}
      <ThumbnailTester />

        {/* Technical Architecture Deep Dive */}
        <section className="mt-24 pt-16 border-t border-neutral-200 space-y-12">
          <div className="max-w-3xl space-y-3">
            <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">
              [ TESTING METHODOLOGY ]
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
              How to Set Up a Thumbnail Comparison
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed font-normal">
              Small tweaks like changing a font colour rarely teach you much. A useful comparison tests two clearly different directions:
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold font-mono text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-neutral-950">Micro vs Macro Composition</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Test a tight close-up facial emotion versus an expansive panoramic environment. Different audience segments react to human stakes versus environmental context.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-neutral-950">Text vs Zero Text</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Some thumbnails work with no text at all. Test whether two punchline words clarify the stakes or clutter the card at phone size.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-neutral-950">High-Key vs Low-Key Lighting</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Test bright saturated studio lighting against moody cinematic contrast with strong rim highlights. Which one earns more clicks depends on your niche and audience, so compare them on your own channel.
              </p>
            </div>
          </div>
        </section>

        {/* Cross-Link Cluster */}
        <section className="mt-16 p-8 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-base font-bold text-neutral-950">Want pixel-level checks on a single thumbnail?</h3>
            <p className="text-xs text-neutral-600">
              Run your leading variant through our free Thumbnail Analyzer for luminance, contrast, and duration-corner readouts.
            </p>
          </div>
          <Link
            href="/youtube-thumbnail-analyzer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
          >
            Open Thumbnail Analyzer <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* FAQ Section */}
        <section className="mt-20 pt-16 border-t border-neutral-200">
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
              <p className="text-xs text-neutral-500 font-mono">[ THUMBNAIL TESTING &amp; PREVIEW ]</p>
            </div>

            <div className="space-y-4">
              {THUMBNAIL_TESTER_FAQS.map((faq, i) => (
                <div key={i} className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2">
                  <h3 className="text-sm font-bold text-neutral-950">{faq.question}</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <RelatedGuides
          slugs={[
            "how-to-test-thumbnails-before-publishing",
            "why-high-impressions-low-ctr-youtube",
            "change-youtube-thumbnail-after-upload",
            "what-is-a-good-youtube-ctr"
          ]}
          kicker="From the PreYT Blog"
        />
    </StandaloneToolShell>
  )
}
