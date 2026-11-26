import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Type,
} from "lucide-react"

export const metadata: Metadata = {
  title: "How PreYT Checks Packaging",
  description:
    "How PreYT inspects YouTube titles and thumbnails before upload: mobile truncation, feed-size contrast, safe zones, and content-gap research from public signals.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/intelligence",
  },
  openGraph: {
    title: "How PreYT Checks Packaging",
    description:
      "Pre-upload checks for YouTube titles and thumbnails: truncation, contrast, safe zones, and public-signal research. No CTR predictions or fabricated benchmarks.",
    url: "https://preyt.integralgroups.in/intelligence",
    siteName: "PreYT",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "How PreYT Checks Packaging",
    description:
      "Honest pre-upload checks for YouTube titles and thumbnails: truncation, contrast, safe zones, and public-signal research.",
  },
}

const FAQS = [
  {
    question: "Does PreYT predict YouTube CTR?",
    answer:
      "No. PreYT runs pre-upload checks such as mobile title truncation, feed-size contrast and safe-zone overlap. It does not claim a guaranteed CTR, confidence interval, or algorithm prediction. Use your own YouTube Analytics after publishing to measure the outcome.",
  },
  {
    question: "What does the thumbnail check measure?",
    answer:
      "The browser-side thumbnail check samples the image at feed size and reports heuristics like focal contrast, luminance, edge density, colour distribution and lower-right timestamp overlap. These are legibility checks, not YouTube ranking signals.",
  },
  {
    question: "What does the title check measure?",
    answer:
      "The title check looks at length, mobile truncation, word count, power words and clarifier patterns. It helps you see whether the promise survives on a phone screen before you publish.",
  },
  {
    question: "Where does content-gap research come from?",
    answer:
      "Content-gap and idea tools use public YouTube/search signals and visible metadata to surface recurring questions and underserved angles. They are research aids, not guarantees that a topic will perform.",
  },
]

const CHECKS = [
  {
    icon: Type,
    title: "Title truncation",
    detail:
      "Shows how a title renders at mobile width and flags when the promise falls after the likely ellipsis cut-off. Character counts are a working range, not a universal rule.",
    evidence: "Browser-side preview",
  },
  {
    icon: ImageIcon,
    title: "Thumbnail legibility",
    detail:
      "Samples focal contrast, luminance, edge density and colour distribution at feed size. Highlights the lower-right timestamp area so critical detail is not hidden.",
    evidence: "Canvas pixel sampling",
  },
  {
    icon: Eye,
    title: "Feed preview",
    detail:
      "Places the draft title and thumbnail in a simulated YouTube feed context so you can judge the card as a viewer would see it on mobile or desktop.",
    evidence: "UI simulation",
  },
  {
    icon: Search,
    title: "Public-signal research",
    detail:
      "Idea and gap tools scan public search and video metadata for recurring questions, adjacent angles and visible whitespace. Results depend on available public data.",
    evidence: "Public metadata",
  },
]

export default function IntelligencePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900">
      <Navbar variant="light" />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "How PreYT Checks Packaging", url: "/intelligence" },
        ]}
      />
      <SoftwareAppSchema />
      <FaqSchema items={FAQS} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
        <header className="space-y-5 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-neutral-200 text-[10px] font-mono font-bold text-red-600 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-red-500" />
            <span>Method, not prediction</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-950 leading-[1.1]">
            How PreYT checks a draft before you publish.
          </h1>

          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-3xl">
            PreYT is a pre-upload packaging workbench. It measures things you can inspect in a draft
            — title truncation, thumbnail legibility, safe zones and public research signals — and it
            labels them as heuristics. It does not predict CTR, assign confidence intervals, or claim
            proprietary benchmark lifts.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/youtube-thumbnail-analyzer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Test a thumbnail <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/youtube-title-analyzer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-900 font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Test a title
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHECKS.map((check) => {
            const Icon = check.icon
            return (
              <article
                key={check.title}
                className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-red-600" />
                    </div>
                    <h2 className="text-lg font-bold text-neutral-950">{check.title}</h2>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                    {check.evidence}
                  </span>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">{check.detail}</p>
              </article>
            )
          })}
        </section>

        <section className="p-8 rounded-3xl bg-white border border-neutral-200 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">
              [ WHAT WE DO NOT CLAIM ]
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-950">
              Clear boundaries
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="font-bold text-neutral-900 mb-1">No CTR prediction</div>
              <p className="text-neutral-600 leading-relaxed">
                Scores and warnings are pre-upload heuristics. Your YouTube Analytics is the source of
                truth after publishing.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="font-bold text-neutral-900 mb-1">No invented benchmarks</div>
              <p className="text-neutral-600 leading-relaxed">
                We do not publish dataset sizes, lift percentages or confidence intervals unless they
                can be reproduced from verifiable evidence.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="font-bold text-neutral-900 mb-1">No account access required</div>
              <p className="text-neutral-600 leading-relaxed">
                Core checks run on drafts and public signals. Optional connected features should be
                clearly labeled when present.
              </p>
            </div>
          </div>
        </section>

        <section className="p-8 rounded-3xl bg-neutral-950 text-white space-y-5">
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4" />
            <span>Evidence rule</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">How to read a PreYT result</h2>
          <ul className="space-y-3 text-sm text-neutral-300">
            <li className="flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <span><strong className="text-white">Use checks as diagnostics.</strong> A contrast warning means the card is hard to read at feed size, not that YouTube will suppress it by a specific percentage.</span>
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <span><strong className="text-white">Compare variants.</strong> Run two drafts through the same check and fix the clearest weakness before publishing.</span>
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <span><strong className="text-white">Verify with your own data.</strong> After publishing, compare impressions, CTR and retention in YouTube Studio over comparable uploads.</span>
            </li>
          </ul>
        </section>

        <section className="p-8 sm:p-12 rounded-3xl bg-neutral-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <div className="text-[10px] font-mono font-bold text-red-500 uppercase tracking-widest">
              [ TRY A CHECK ]
            </div>
            <h3 className="text-2xl font-bold tracking-tight">Run a draft through the real tools</h3>
            <p className="text-xs text-neutral-400">
              Start with the thumbnail analyzer, title analyzer, or feed preview. Free during early access.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/tools/youtube-feed-preview"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
            >
              Open Feed Preview <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
            >
              Sign Up Free
            </Link>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-neutral-950">Common questions</h2>
          <div className="grid gap-3">
            {FAQS.map((item) => (
              <details key={item.question} className="p-4 rounded-xl bg-white border border-neutral-200">
                <summary className="font-semibold text-neutral-900 cursor-pointer">{item.question}</summary>
                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
