import type { Metadata } from "next"
import { NotionNavbar } from "@/components/landing/notion-navbar"
import { NotionHero } from "@/components/landing/notion-hero"
import { NotionSocialProof } from "@/components/landing/notion-social-proof"
import { NotionSpotlights } from "@/components/landing/notion-spotlights"
import { NotionVideo } from "@/components/landing/notion-video"
import { NotionConsolidation } from "@/components/landing/notion-consolidation"
import { NotionPricing } from "@/components/landing/notion-pricing"
import { NotionBottomCta } from "@/components/landing/notion-bottom-cta"
import { NotionFooter } from "@/components/landing/notion-footer"

export const metadata: Metadata = {
  title: "PreYT — YouTube Packaging Workspace & Pre-Upload Diagnostics",
  description:
    "The connected workspace for YouTube packaging. Write better titles, test mobile 54-char cutoffs, check dark mode contrast, and discover viral outliers before you publish.",
  alternates: {
    canonical: "https://preyt.integralgroups.in",
  },
  openGraph: {
    title: "PreYT — YouTube Packaging Workspace & Pre-Upload Diagnostics",
    description:
      "The connected workspace for YouTube packaging. Write better titles, test mobile 54-char cutoffs, check dark mode contrast, and discover viral outliers before you publish.",
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT — YouTube Packaging Workspace & Pre-Upload Diagnostics",
    description:
      "The connected workspace for YouTube packaging. Write better titles, test mobile 54-char cutoffs, check dark mode contrast, and discover viral outliers before you publish.",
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
        "description": "YouTube packaging workspace and pre-upload audit platform for creators.",
        "sameAs": ["https://twitter.com/preYTAI"]
      },
      {
        "@type": "WebSite",
        "@id": "https://preyt.integralgroups.in/#website",
        "url": "https://preyt.integralgroups.in",
        "name": "PreYT",
        "description": "YouTube Packaging Workspace & Pre-Upload Diagnostics",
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
        {/* 1. Global Navigation (Notion structure: Product, Solutions, Resources, Pricing | Log in, Get PreYT free) */}
        <NotionNavbar />

        <main className="w-full">
          {/* 2. Hero Section (Clear copy, Dual CTAs, Interactive packaging preview window) */}
          <NotionHero />

          {/* 3. Social Proof Logo Band (Grayscale creator/channel proof) */}
          <NotionSocialProof />

          {/* 4. Core Feature Spotlights (Alternating 2-column: Text + High-fidelity Visuals) */}
          <NotionSpotlights />

          {/* 5. Product Video Walkthrough ("From draft to data-backed packaging in 60s") */}
          <NotionVideo />

          {/* 6. Consolidation Bento ("More views. Fewer tools.") */}
          <NotionConsolidation />

          {/* 7. Transparent Simple Pricing (Free, Pro, Studio) */}
          <NotionPricing />

          {/* 8. Bottom Conversion Block (High whitespace, punchy, high-converting) */}
          <NotionBottomCta />
        </main>

        {/* 9. Minimalist Multi-Column Directory Footer */}
        <NotionFooter />
      </div>
    </div>
  )
}
