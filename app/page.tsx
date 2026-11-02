import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Hero } from "@/components/landing/hero"
import { ProductDemonstration } from "@/components/landing/product-demonstration"
import { CompetitorProblems } from "@/components/landing/competitor-problems"
import { HowItWorks } from "@/components/landing/how-it-works"
import { PackagingCapabilities } from "@/components/landing/packaging-capabilities"
import { DiscoveryCapabilities } from "@/components/landing/discovery-capabilities"
import { ExampleAnalysis } from "@/components/landing/example-analysis"
import { PricingSection } from "@/components/landing/pricing-section"
import { FaqSection } from "@/components/landing/faq-section"
import { FinalCta } from "@/components/landing/final-cta"
import { Footer } from "@/components/landing/footer"

export const metadata: Metadata = {
  title: "PreYT — YouTube Packaging Assistant & Pre-Upload Diagnostics",
  description:
    "Know whether your YouTube packaging is ready before you publish. Analyze video titles and thumbnails, test mobile 54-char cutoffs, check dark mode contrast, and discover content opportunities with AI creator intelligence.",
  alternates: {
    canonical: "https://preyt.integralgroups.in",
  },
  openGraph: {
    title: "PreYT — YouTube Packaging Assistant & Pre-Upload Diagnostics",
    description:
      "Know whether your YouTube packaging is ready before you publish. Analyze video titles and thumbnails, test mobile 54-char cutoffs, check dark mode contrast, and discover content opportunities with AI creator intelligence.",
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT — YouTube Packaging Assistant & Pre-Upload Diagnostics",
    description:
      "Know whether your YouTube packaging is ready before you publish. Analyze video titles and thumbnails, test mobile 54-char cutoffs, check dark mode contrast, and discover content opportunities with AI creator intelligence.",
  }
}

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://preyt.integralgroups.in/#organization",
        "name": "PreYT",
        "url": "https://preyt.integralgroups.in",
        "logo": {
          "@type": "ImageObject",
          "url": "https://preyt.integralgroups.in/preyt-logo-dark.png"
        },
        "description": "YouTube packaging assistant and pre-upload packaging audit platform for creators.",
        "sameAs": ["https://twitter.com/preYTAI"]
      },
      {
        "@type": "WebSite",
        "@id": "https://preyt.integralgroups.in/#website",
        "url": "https://preyt.integralgroups.in",
        "name": "PreYT",
        "description": "YouTube Packaging Assistant & Pre-Upload Creator Intelligence",
        "publisher": {
          "@id": "https://preyt.integralgroups.in/#organization"
        }
      }
    ]
  }

  return (
    <div className="landing-page-container min-h-screen bg-neutral-950 text-white selection:bg-red-900 selection:text-white">
      {/* Structured Data for Search Engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Ambient Gradient Backdrop */}
      <div className="hero-background-gradient">
        <div className="hero-radial-glow" />
      </div>

      <div className="landing relative z-10">
        <Navbar variant="dark" />

        <main className="w-full">
          {/* Section A: Hero & Primary CTA */}
          <Hero />

          {/* Section B: Interactive Product Demonstration (Immediately Below Hero) */}
          <ProductDemonstration />

          {/* Section C: The Problem (Real Creator Packaging Challenges) */}
          <CompetitorProblems />

          {/* Section D: How PreYT Works (Analyse · Understand · Improve) */}
          <HowItWorks />

          {/* Section E: Core Packaging Capabilities (Title, Thumbnail, Synergy, Niche) */}
          <PackagingCapabilities />

          {/* Section F: Discovery Capabilities (Outliers, Radar, Sandbox, Channel DNA) */}
          <DiscoveryCapabilities />

          {/* Section G: Example Analysis (Concrete Before & After Case Study) */}
          <ExampleAnalysis />

          {/* Section H: Transparent Pricing (Early Access $0 Free Forever + Future Tiers Hedge) */}
          <PricingSection />

          {/* Section I: Frequently Asked Questions (Privacy, Heuristics, Formats) */}
          <FaqSection />

          {/* Section J: High-Converting Final Call to Action */}
          <FinalCta />
        </main>

        <Footer />
      </div>
    </div>
  )
}
