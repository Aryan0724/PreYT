import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { RefreshCcw, ShieldCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
  description:
    "PreYT Cancellation, Subscription Renewal, and Credit Top-Up Refund Policy operated by Integral Groups Studio.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/legal/refund",
  },
}

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 flex flex-col justify-between">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Legal", url: "/legal/terms" },
          { name: "Cancellation & Refund Policy", url: "/legal/refund" },
        ]}
      />
      <div>
        <Navbar variant="light" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 space-y-8">
          <div className="space-y-4 border-b border-neutral-200 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-mono font-bold tracking-wider uppercase">
              <RefreshCcw className="w-3.5 h-3.5" />
              <span>BILLING // CANCELLATION &amp; REFUNDS</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight">
              Cancellation &amp; Refund Policy
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-mono">
              Operating Entity: Integral Groups Studio (PreYT) · Last Updated: November 29, 2026
            </p>
          </div>

          <article className="space-y-6 text-sm sm:text-base text-neutral-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-neutral-950">1. Subscription Cancellation</h2>
              <p>
                You may cancel your PreYT Pro or Pro Max monthly or annual subscription at any time from your{" "}
                <Link href="/dashboard/billing" className="text-red-600 underline font-medium">
                  Billing &amp; Credits dashboard
                </Link>
                . Cancellation prevents future automatic renewals while keeping your paid access and remaining
                billing-cycle credits active until the end of your current prepaid period.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-neutral-950">2. Refund Eligibility</h2>
              <p>
                Because PreYT provisions instantaneous AI inference, YouTube Data API research queries, and
                computer-vision audits upon request, consumed subscription credits and consumed top-up credits are
                non-refundable.
              </p>
              <p>
                <strong>Duplicate or Failed Charges:</strong> If you experience an unintended duplicate charge or a
                payment debited without credit allocation due to a technical failure, contact{" "}
                <a href="mailto:contact@integralgroups.in" className="text-red-600 underline font-medium">
                  contact@integralgroups.in
                </a>{" "}
                within 7 days with your Razorpay Payment ID and Order ID. Approved refunds are processed back to
                the original payment method within 5–7 business days.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-neutral-950">3. Top-Up Credits Validity</h2>
              <p>
                Purchased Credit Top-Up packages remain valid for 12 months from the date of purchase and do not
                expire when a monthly subscription ends.
              </p>
            </section>

            <div className="p-5 rounded-2xl bg-white border border-neutral-200 flex items-start gap-3 text-xs text-neutral-600">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                For billing assistance or refund requests, email{" "}
                <a href="mailto:contact@integralgroups.in" className="text-red-600 underline font-semibold">
                  contact@integralgroups.in
                </a>{" "}
                or review our full{" "}
                <Link href="/legal/terms" className="text-red-600 underline font-semibold">
                  Terms of Service
                </Link>
                .
              </span>
            </div>
          </article>
        </main>
      </div>
      <Footer />
    </div>
  )
}
