import type { Metadata } from "next"
import { NotionNavbar } from "@/components/landing/notion-navbar"
import { NotionHeroShowcase } from "@/components/landing/notion-hero-showcase"
import { NotionFeatures } from "@/components/landing/notion-features"
import { NotionCaseStudy } from "@/components/landing/notion-case-study"
import { NotionPricing } from "@/components/landing/notion-pricing"
import { NotionFaq } from "@/components/landing/notion-faq"
import { NotionCta } from "@/components/landing/notion-cta"
import { NotionFooter } from "@/components/landing/notion-footer"

export const metadata: Metadata = {
  title: "PreYT — YouTube Packaging Assistant & Pre-Upload Diagnostics",
  description:
    "The connected workspace for YouTube packaging. Test video titles, mobile 54-char cutoffs, dark mode contrast, and outlier patterns before you publish.",
  alternates: {
    canonical: "https://preyt.integralgroups.in",
  },
  openGraph: {
    title: "PreYT — YouTube Packaging Assistant & Pre-Upload Diagnostics",
    description:
      "The connected workspace for YouTube packaging. Test video titles, mobile 54-char cutoffs, dark mode contrast, and outlier patterns before you publish.",
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT — YouTube Packaging Assistant & Pre-Upload Diagnostics",
    description:
      "The connected workspace for YouTube packaging. Test video titles, mobile 54-char cutoffs, dark mode contrast, and outlier patterns before you publish.",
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
          "url": "https://preyt.integralgroups.in/preyt-logo-light.png"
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
    <div className="landing-page-container min-h-screen bg-white text-[#191919] selection:bg-[#F0EFEA] selection:text-[#111111]">
      {/* Structured Data for Search Engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative z-10">
        {/* Notion Style Top Navigation with Product, Solutions, Resources, Pricing */}
        <NotionNavbar />

        <main className="w-full">
          {/* Hero Section & Interactive Tabs Showcase (Audit, Simulator, Synergy, Outliers, AI) */}
          <NotionHeroShowcase />

          {/* Modular Feature Blocks (54-Char Cutoff, Dark Feed Contrast, Timestamp Margin, Synergy) */}
          <NotionFeatures />

          {/* Before & After Real Video Packaging Teardown */}
          <NotionCaseStudy />

          {/* Transparent Notion-Style Pricing Tiers */}
          <NotionPricing />

          {/* Minimalist Expandable FAQ */}
          <NotionFaq />

          {/* Warm Bottom Call to Action */}
          <NotionCta />
        </main>

        {/* Organized Notion-Style Multi-Column Footer */}
        <NotionFooter />
      </div>
    </div>
  )
}
