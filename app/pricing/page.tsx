import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { FaqSchema, BreadcrumbSchema } from "@/components/seo/json-ld"
import { ShieldCheck, Sparkles } from "lucide-react"
import { PricingCheckoutView } from "@/components/pricing/pricing-checkout-view"
import { FREE, PLANS } from "@/lib/plans"

export const metadata: Metadata = {
  title: {
    absolute: "Pricing | PreYT",
  },
  description:
    `PreYT plans: Free (${FREE.noLoginChecks} checks without an account, ${FREE.accountCreditsPerMonth} credits/month), Pro (₹1,299/mo India · $29/mo US), and Pro Max (₹2,499/mo India · $59/mo US).`,
  alternates: {
    canonical: "https://preyt.integralgroups.in/pricing",
  },
  openGraph: {
    title: "Pricing | PreYT",
    description:
      `PreYT plans: Free (${FREE.accountCreditsPerMonth} credits/month), Pro (₹1,299/mo India · $29/mo US), and Pro Max (₹2,499/mo India · $59/mo US).`,
    url: "https://preyt.integralgroups.in/pricing",
    siteName: "PreYT",
    type: "website",
  },
}

const PRICING_FAQS = [
  {
    question: "How do PreYT Credits (PC) work?",
    answer:
      `Every plan includes a monthly allowance of PreYT Credits (${FREE.accountCreditsPerMonth} on ${PLANS[0].name}, 2,000 on ${PLANS[1].name}, 5,000 on ${PLANS[2].name}). Simple title checks cost 5 PC, thumbnail analyses cost 10 PC, full packaging audits cost 25 PC, and deep research reports cost 75 PC.`,
  },
  {
    question: "What happens if I run out of monthly credits?",
    answer:
      "You can purchase non-expiring 12-month Credit Top-Up packs (India: ₹449 / 500 PC up to ₹3,499 / 6,000 PC; US & International: $9 / 500 PC up to $79 / 6,000 PC) anytime without upgrading your plan. Monthly subscription credits are always consumed before purchased credits.",
  },
  {
    question: "Do I need a YouTube channel connected to use PreYT?",
    answer:
      "No. PreYT works on any video concept, draft, title, or thumbnail without connecting a YouTube account. Connecting channels (up to 1 on Free, 3 on Pro, 10 on Pro Max) unlocks Channel DNA and historical comparisons.",
  },
  {
    question: "Can I cancel my subscription or request a refund?",
    answer:
      "Yes. Subscriptions can be cancelled anytime from your Billing dashboard so future renewals are not charged. See our Cancellation & Refund Policy for duplicate charge refunds.",
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900">
      <FaqSchema items={PRICING_FAQS} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Pricing", url: "/pricing" },
        ]}
      />
      <Navbar variant="light" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono uppercase tracking-wider font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            Plans &amp; PreYT Credits
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-950">
            Simple creator plans. <span className="text-red-600">Pay only for scale.</span>
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
            Try {FREE.noLoginChecks} checks without an account, get {FREE.accountCreditsPerMonth} monthly PreYT Credits with a free account, or upgrade to Pro or Pro Max anytime.
          </p>
        </div>

        {/* Live Pricing + Razorpay Checkout */}
        <PricingCheckoutView />

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-950 mb-8">
            Pricing questions, answered clearly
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
                <p className="mt-3 text-neutral-600 text-sm leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-neutral-500 mt-0.5 shrink-0" />
            <p className="text-xs text-neutral-600 leading-relaxed">
              Disclaimer: PreYT provides diagnostic heuristics, not guarantees of views, CTR, or channel growth.
              All payments are governed by our{" "}
              <Link href="/legal/terms" className="text-red-600 font-medium underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/legal/refund" className="text-red-600 font-medium underline underline-offset-2">
                Cancellation &amp; Refund Policy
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
