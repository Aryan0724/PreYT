import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { FaqSchema, BreadcrumbSchema } from "@/components/seo/json-ld"
import { CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from "lucide-react"

export const metadata: Metadata = {
  title: "Pricing — Free During Early Access",
  description:
    "PreYT pricing explained: every research and pre-upload analysis tool is free during early access. No card required, no seat limits, and what future Creator Pro and Studio plans will cover.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/pricing",
  },
  openGraph: {
    title: "PreYT Pricing — Free During Early Access",
    description:
      "Every PreYT research and pre-upload packaging tool is free during early access. No card required. Creator Pro and Studio tiers will arrive later with clear limits.",
    url: "https://preyt.integralgroups.in/pricing",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT Pricing — Free During Early Access",
    description: "All PreYT tools are free during early access. No card required, no seat limits.",
  },
}

const PRICING_FAQS = [
  {
    question: "Is PreYT free to use?",
    answer:
      "Yes. During early access, every PreYT tool — including the thumbnail analyzer, thumbnail tester, title analyzer, video idea generator, content gap finder, and the pre-upload intelligence dashboard — is free to use. You do not need a payment card, and you are not asked to upgrade to access these tools."
  },
  {
    question: "What will paid PreYT plans cost?",
    answer:
      "Pricing for the future Creator Pro and Studio tiers has not been announced yet. Our terms of service describe future paid tiers so the billing framework is transparent, but no charges apply during early access. When paid plans launch, prices and limits will be published on this page first and announced in the changelog."
  },
  {
    question: "Do I need a YouTube channel to use PreYT?",
    answer:
      "No. PreYT works on any video concept, draft, title, or thumbnail without connecting a YouTube account or granting channel permissions. Some optional dashboard features can use public channel statistics, but they are never required to run a pre-upload analysis."
  },
  {
    question: "Can I cancel or delete my account?",
    answer:
      "Yes. You can cancel subscriptions, delete your account, and request data deletion at any time from your dashboard settings, with no long-term commitments."
  }
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900">
      <FaqSchema items={PRICING_FAQS} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Pricing", url: "/pricing" }
        ]}
      />
      <Navbar variant="light" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Editorial Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Early Access
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-950">
            One plan right now: <span className="text-red-600">free.</span>
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
            PreYT is free while the engine is in early access. There is no payment card required, no seat limit, and
            every research and pre-upload packaging tool is available to every creator.
          </p>
        </div>

        {/* Current Plan */}
        <div className="max-w-3xl mx-auto mb-14">
          <div className="rounded-3xl border border-neutral-200 bg-white shadow-xs p-8 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-red-600 font-bold mb-1">
                  Current plan
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-950">Early Access</h2>
              </div>
              <div className="text-right">
                <div className="text-4xl font-black text-neutral-950">$0</div>
                <div className="text-xs font-mono text-neutral-500">no card · no seats</div>
              </div>
            </div>
            <ul className="space-y-3 text-neutral-800 text-sm sm:text-base">
              {[
                "Full pre-upload packaging diagnostics: title analyzer, thumbnail analyzer, thumbnail tester, feed preview",
                "Video idea generation from real viewer-demand and competitor whitespace",
                "Content gap finding with underserved question extraction",
                "Dashboard research views: topic intelligence, radar, niche, channel history",
                "No YouTube OAuth required — public data only, privacy first",
                "Update notices and research articles from the PreYT resource hub"
              ].map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm uppercase tracking-wider transition-colors shadow-xs"
              >
                Start Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-neutral-300 hover:border-neutral-950 text-neutral-900 font-bold text-sm uppercase tracking-wider transition-colors"
              >
                See What&apos;s Included
              </Link>
            </div>
          </div>
        </div>

        {/* Future Tiers — honest hedge */}
        <div className="max-w-3xl mx-auto mb-14">
          <div className="rounded-3xl border border-neutral-200 bg-white shadow-xs p-8 sm:p-10">
            <div className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-bold mb-3">
              Future plans
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-950 mb-4">
              What the Creator Pro and Studio tiers will look like
            </h2>
            <p className="text-neutral-600 leading-relaxed text-sm sm:text-base mb-6">
              PreYT&apos;s terms of service already describe future paid tiers so the direction is transparent in
              writing. The exact prices are not announced yet — we will not publish a number before the product
              earns it. When paid tiers launch, this page is where they appear first.
            </p>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-neutral-200 p-6">
                <h3 className="font-bold text-neutral-950 mb-2">Creator Pro</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  For individual creators publishing weekly: expanded analysis runs, saved packaging reports, and
                  historical comparison of your draft performance against your own channel.
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 p-6">
                <h3 className="font-bold text-neutral-950 mb-2">Studio</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  For agencies and multi-channel teams: shared workspaces, bench time across managed channels, and
                  exportable reporting. Announced with pricing when available.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-950 mb-8">
            Pricing questions, answered honestly
          </h2>
          <div className="space-y-4">
            {PRICING_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-neutral-200 bg-white shadow-xs p-6"
              >
                <summary className="cursor-pointer font-bold text-neutral-950 text-sm sm:text-base list-none flex items-start justify-between gap-4">
                  {faq.question}
                  <span className="text-neutral-400 group-open:rotate-45 transition-transform text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-neutral-600 text-smleading-relaxed leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-neutral-500 mt-0.5 shrink-0" />
            <p className="text-xs text-neutral-600 leading-relaxed">
              Disclaimer: PreYT provides diagnostic heuristics, not guarantees of views, CTR, or channel growth. The
              free early-access period may introduce fair-use rate limits to prevent abuse; any such limits will be
              documented on this page before taking effect. See{" "}
              <Link href="/legal/terms" className="text-red-600 font-medium underline underline-offset-2">
                terms of service
              </Link>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
