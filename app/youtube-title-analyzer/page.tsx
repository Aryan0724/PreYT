import type { Metadata } from "next"
import Link from "next/link"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { TitleAnalyzer } from "@/components/tools/title-analyzer"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { ArrowRight, CheckCircle2, ShieldCheck, Smartphone, Sparkles, BookOpen } from "lucide-react"

export const metadata: Metadata = {
  title: "Free YouTube Title Analyzer: Mobile Cutoff & Score",
  description: "Check whether your title fits the 50-character mobile cutoff, see where it would clip, and get title angles to test. Free, no signup.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-title-analyzer",
  },
  openGraph: {
    title: "Free YouTube Title Analyzer | PreYT",
    description: "Check your title against the 50-character mobile cutoff and get title angles to test.",
    url: "https://preyt.integralgroups.in/youtube-title-analyzer",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free YouTube Title Analyzer | Mobile Cutoff & Score",
    description: "Check your title against the 50-character mobile cutoff and get title angles to test.",
  }
}

const TITLE_ANALYZER_FAQS = [
  {
    question: "What is the best title length for a YouTube video?",
    answer: "Aim for 40 to 50 characters (roughly 6 to 9 words) so the whole title and hook stay visible on a phone. The exact cutoff varies with letter width."
  },
  {
    question: "Where does YouTube cut off titles on mobile?",
    answer: "On iOS and Android, phone feeds usually clip titles around 50 characters, depending on letter width. Anything after that point is hidden behind an ellipsis until the viewer opens the video."
  },
  {
    question: "What is a 'curiosity gap' in a YouTube title?",
    answer: "A curiosity gap is a title that gives enough context to understand the topic while holding back the outcome, so the viewer clicks to find out."
  },
  {
    question: "Do numbers in YouTube titles increase CTR?",
    answer: "Numbers can make a promise concrete ('3 Mistakes', '48 Hours'), which gives viewers a clearer reason to click than vague advice. There is no fixed CTR lift for every title, so test the result on your own videos."
  },
  {
    question: "Should I include keywords in my YouTube title for SEO?",
    answer: "Include the words people search for, but write for the viewer first. Browse and Suggested feeds usually drive more impressions than search for most channels, and those feeds judge the title on whether it earns a click."
  }
]

export default function YouTubeTitleAnalyzerPage() {
  return (
    <StandaloneToolShell
      badge="Mobile Cutoff & Hook Check"
      title="YouTube Title Analyzer:"
      accentTitle="Mobile Cutoff & Title Score"
      description="Check whether your title fits the 50-character mobile cutoff, see where it would clip, and get title angles to test."
    >
      <SoftwareAppSchema
        name="PreYT YouTube Title Analyzer"
        description="Free online YouTube title analyzer for the 50-character mobile cutoff, hook checks, and title alternatives to test."
        applicationCategory="BusinessApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "YouTube Title Analyzer", url: "/youtube-title-analyzer" }
        ]}
      />
      <FaqSchema items={TITLE_ANALYZER_FAQS} />

      {/* Interactive Analyzer Tool */}
      <TitleAnalyzer />

        {/* Technical Architecture Deep Dive */}
        <section className="mt-24 pt-16 border-t border-neutral-200 space-y-12">
          <div className="max-w-3xl space-y-3">
            <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">
              [ TITLE ANATOMY ]
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
              The Anatomy of a Title That Earns Clicks
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed font-normal">
              There is no single formula, but three habits show up in titles that earn clicks in a feed:
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold font-mono text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-neutral-950">The Front-Loaded Hook</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Put your stakes and primary subject in the first 4 words. If your title starts with "In Today's Video We Are Exploring...", the viewer has already scrolled to the next creator before learning what the video is about.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-neutral-950">Specific Data Points</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Specificity makes a promise concrete. Compare "How to Build a Startup" with "How I Built a $10M Startup With 0 Employees". A number gives the viewer a clearer reason to click.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-neutral-950">Title-Thumbnail Synergy</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Avoid repeating the exact title text inside the thumbnail. The thumbnail can establish the reaction or visual conflict, while the title explains the stakes or premise. Together they give the viewer a reason to stop and a reason to click.
              </p>
            </div>
          </div>
        </section>

        {/* Cross-Link Cluster */}
        <section className="mt-16 p-8 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-base font-bold text-neutral-950">Now test your thumbnail image contrast</h3>
            <p className="text-xs text-neutral-600">
              Run your draft thumbnail through our free Thumbnail Analyzer to evaluate safe areas and dark mode edge separation.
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
              <p className="text-xs text-neutral-500 font-mono">[ YOUTUBE TITLE OPTIMIZATION &amp; CTR ]</p>
            </div>

            <div className="space-y-4">
              {TITLE_ANALYZER_FAQS.map((faq, i) => (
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
            "youtube-title-cut-off",
            "youtube-title-first-word",
            "youtube-seo-vs-suggested-browse-algorithm",
            "why-high-impressions-low-ctr-youtube"
          ]}
          kicker="From the PreYT Blog"
        />
    </StandaloneToolShell>
  )
}
