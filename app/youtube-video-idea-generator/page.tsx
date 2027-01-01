import type { Metadata } from "next"
import Link from "next/link"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import { RelatedGuides } from "@/components/landing/related-guides"
import { IdeaGenerator } from "@/components/tools/idea-generator"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Lightbulb, Target } from "lucide-react"

export const metadata: Metadata = {
  title: "Free YouTube Video Idea Generator",
  description: "Generate YouTube video ideas with paired thumbnail briefs and titles to test. Runs in your browser, free and no signup needed.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-video-idea-generator",
  },
  openGraph: {
    title: "Free YouTube Video Idea Generator | PreYT",
    description: "Generate video ideas with paired thumbnail briefs and titles across Tech, Finance, Gaming, and Video Essays.",
    url: "https://preyt.integralgroups.in/youtube-video-idea-generator",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free YouTube Video Idea Generator | PreYT",
    description: "Generate video ideas with paired thumbnail briefs and titles across Tech, Finance, Gaming, and Video Essays.",
  }
}

const IDEA_GENERATOR_FAQS = [
  {
    question: "How does a YouTube video idea generator work?",
    answer: "A video idea generator suggests topics and angles, then pairs each idea with a draft title and thumbnail direction you can test before writing a script or filming."
  },
  {
    question: "What makes a YouTube video idea go viral?",
    answer: "There is no guaranteed formula. A video tends to travel when the idea interests a broad audience, the title and thumbnail make that idea obvious at a glance, and the video delivers on the promise so viewers keep watching."
  },
  {
    question: "Why should you design thumbnails before filming?",
    answer: "If an idea cannot be summed up in a short title and one clear visual, it is hard to package later. Drafting both before filming makes a weak concept obvious before you spend hours producing it."
  },
  {
    question: "What are common YouTube video archetypes?",
    answer: "Four archetypes show up often in packaging: 1) The Contrarian Truth ('Why [X] is Actually Ruining Your [Y]'), 2) The Extreme Case Study ('How I [Achieved Result] in [Timeframe]'), 3) The David vs Goliath Rivalry ('The Tool That Will Kill [Giant]'), and 4) The Industry Exposé ('How [Industry] Secretly Scams You'). They are starting points, not formulas that guarantee views."
  }
]

export default function YouTubeVideoIdeaGeneratorPage() {
  return (
    <StandaloneToolShell
      badge="AI Title Ideas & Real Video Breakdown"
      title="YouTube Video Idea"
      accentTitle="& Hook Generator"
      description="Enter any topic keyword to get natural, phone-friendly titles paired with real YouTube reference breakdowns showing what works and why."
    >
      <SoftwareAppSchema
        name="PreYT YouTube Video Idea Generator"
        description="Free online YouTube video idea generator producing video ideas with paired thumbnail briefs and hooks to test."
        applicationCategory="BusinessApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: "YouTube Video Idea Generator", url: "/youtube-video-idea-generator" }
        ]}
      />
      <FaqSchema items={IDEA_GENERATOR_FAQS} />

      {/* Interactive Idea Generator Tool */}
      <IdeaGenerator />

        {/* Technical Deep Dive */}
        <section className="mt-24 pt-16 border-t border-neutral-200 space-y-12">
          <div className="max-w-3xl space-y-3">
            <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">
              [ PACKAGING-FIRST FRAMEWORK ]
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
              Why the Idea Comes Before the Edit
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed font-normal">
              Most creators spend hours filming and editing, then draft the title and thumbnail minutes before uploading. It is easier to spot a weak idea before filming:
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold font-mono text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-neutral-950">The Idea Bottleneck</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                If the core concept does not trigger curiosity or stakes, no thumbnail contrast or camera quality can save it. Packaging is one of the signals that shapes early testing; the exact signals YouTube uses are not published.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-neutral-950">The Visual Hook Check</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Before filming, ask: "Can this video's stakes be visually communicated in a single static frame?" If your concept requires a paragraph of explanation to grasp, it cannot succeed on smartphone recommendation feeds.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center text-neutral-900 font-bold font-mono text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-neutral-950">Avoiding Saturation Traps</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Replicating an idea that went viral months ago usually runs into viewer fatigue and more competition on the same angle. Use familiar patterns with a fresh angle or new context.
              </p>
            </div>
          </div>
        </section>

        {/* Cross-Link Cluster */}
        <section className="mt-16 p-8 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-base font-bold text-neutral-950">Have a title ready? Test its mobile truncation limit</h3>
            <p className="text-xs text-neutral-600">
              Run your draft title through our free Title Analyzer to check the 50-character mobile cutoff and get title angles to test.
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
              <p className="text-xs text-neutral-500 font-mono">[ YOUTUBE PACKAGING-FIRST IDEATION ]</p>
            </div>

            <div className="space-y-4">
              {IDEA_GENERATOR_FAQS.map((faq, i) => (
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
            "how-to-find-youtube-content-gaps",
            "reverse-engineering-competitor-comment-demand-gaps",
            "how-to-audit-youtube-video-packaging-before-filming",
            "why-is-my-youtube-video-flopping"
          ]}
          kicker="From the PreYT Blog"
        />
    </StandaloneToolShell>
  )
}
