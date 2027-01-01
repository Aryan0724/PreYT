import type { Metadata } from "next"
import Link from "next/link"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { ThumbnailAnalyzer } from "@/components/tools/thumbnail-analyzer"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { ArrowRight, CheckCircle2, ShieldCheck, Eye, Layers, Smartphone } from "lucide-react"

export const metadata: Metadata = {
  title: "Free YouTube Thumbnail Analyzer: Contrast & Safe Zones",
  description: "Analyze your YouTube thumbnail for mobile glanceability, dark mode contrast, luminance separation, and the bottom-right timestamp danger zone before uploading.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-thumbnail-analyzer",
  },
  openGraph: {
    title: "Free YouTube Thumbnail Analyzer | PreYT Creator Intelligence",
    description: "Analyze YouTube thumbnail contrast, safe-zone duration badge overlays, and mobile squint visibility in under 30 seconds.",
    url: "https://preyt.integralgroups.in/youtube-thumbnail-analyzer",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free YouTube Thumbnail Analyzer | Check Contrast & Safe Zones",
    description: "Analyze YouTube thumbnail contrast, safe-zone duration badge overlays, and mobile squint visibility.",
  }
}

const THUMBNAIL_ANALYZER_FAQS = [
  {
    question: "What is a YouTube thumbnail analyzer?",
    answer: "A YouTube thumbnail analyzer checks measurable image properties — contrast between the brightest and darkest pixels, average brightness, and pixel activity in the bottom-right corner where the duration badge sits. It helps you spot legibility problems before publishing; it cannot predict clicks."
  },
  {
    question: "What is the optimal contrast ratio for a YouTube thumbnail?",
    answer: "The analyzer reports the ratio between the brightest and darkest pixels in the image and treats 4.5:1 and above as strong separation, flagging ratios under 4.0:1 for review. Clear separation helps the subject read on a small screen, but contrast is one legibility check, not a CTR forecast."
  },
  {
    question: "Where is the YouTube thumbnail danger zone located?",
    answer: "The bottom-right corner is where YouTube places the video duration badge (for example, '14:28'). The analyzer measures pixel activity in that corner box so you can keep faces, punchline text, key products, and logos clear of it."
  },
  {
    question: "Why does dark mode contrast matter for thumbnails?",
    answer: "Dark mode puts a dark thumbnail against a black interface. If the edges of a dark thumbnail have low luminance, the subject can blend into the background, so check the image on a dark background and add separation around the subject where needed."
  },
  {
    question: "What is the squint test?",
    answer: "Scale the thumbnail down to phone size, or squint at it. Can you still tell what the subject is and what emotion it carries? If you need fine detail to understand the image, simplify it until it reads at a glance."
  }
]

export default function YouTubeThumbnailAnalyzerPage() {
  return (
    <StandaloneToolShell
      badge="Thumbnail Forensics"
      title="YouTube Thumbnail Analyzer:"
      accentTitle="Contrast, Safe Zones & Glanceability"
      description="Test your thumbnail for mobile contrast, luminance separation, and bottom-right timestamp collisions before you hit upload."
    >
      <SoftwareAppSchema
        name="PreYT YouTube Thumbnail Analyzer"
        description="Free online YouTube thumbnail analyzer for contrast ratios, safe-zone timestamp detection, and mobile glanceability scoring."
        applicationCategory="DesignApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "YouTube Thumbnail Analyzer", url: "/youtube-thumbnail-analyzer" }
        ]}
      />
      <FaqSchema items={THUMBNAIL_ANALYZER_FAQS} />

      {/* Interactive Analyzer Tool */}
      <ThumbnailAnalyzer />

        {/* Technical Architecture Deep Dive */}
        <section className="mt-24 pt-16 border-t border-neutral-200 space-y-12">
          <div className="max-w-3xl space-y-3">
            <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">
              [ THUMBNAIL CHECKS ]
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
              Three Checkable Thumbnail Properties
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed font-normal">
              The analyzer does not judge artistic taste or predict clicks. It measures pixel luminance, contrast, and activity in the lower-right corner, and reports what those numbers say about legibility. Here is what each check means:
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold font-mono text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-neutral-950">Luminance Edge Contrast</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                When a user scrolls at high thumb velocity, the visual cortex processes brightness contrast first, before text or fine shapes. If your subject lacks rim lighting or luminance separation from the background, the eye never slows down.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-neutral-950">The Bottom-Right Safe Area</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                YouTube places the video duration badge in the lower-right corner. The analyzer measures pixel activity in that corner box; text, critical reactions, or key props placed there can be covered by the badge on phones.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-neutral-950">Small-Screen Legibility</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Most impressions happen on phones, where thumbnails are shown small. If your thumbnail needs desktop size to understand, simplify the subject or text until it reads at a glance.
              </p>
            </div>
          </div>
        </section>

        {/* Cross-Link Cluster */}
        <section className="mt-16 p-8 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-base font-bold text-neutral-950">Need to check your draft title as well?</h3>
            <p className="text-xs text-neutral-600">
              Run your video title through our free Title Analyzer to check the 50-character mobile cutoff and title angles to test.
            </p>
          </div>
          <Link
            href="/youtube-title-analyzer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
          >
            Open Title Analyzer <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* FAQ Section */}
        <section className="mt-20 pt-16 border-t border-neutral-200">
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
              <p className="text-xs text-neutral-500 font-mono">[ THUMBNAIL DIAGNOSTICS &amp; SAFE ZONES ]</p>
            </div>

            <div className="space-y-4">
              {THUMBNAIL_ANALYZER_FAQS.map((faq, i) => (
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
            "youtube-thumbnail-size-and-safe-zones",
            "how-to-test-thumbnails-before-publishing",
            "why-high-impressions-low-ctr-youtube",
            "what-is-a-good-youtube-ctr"
          ]}
          kicker="From the PreYT Blog"
        />
    </StandaloneToolShell>
  )
}
