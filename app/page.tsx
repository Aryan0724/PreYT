import type { Metadata } from "next"
import { NotionNavbar } from "@/components/landing/notion-navbar"
import { NotionHeroAnimation } from "@/components/landing/notion-hero-animation"
import { NotionEngineeringSections } from "@/components/landing/notion-engineering-sections"
import { NotionPricing } from "@/components/landing/notion-pricing"
import { NotionBottomCta } from "@/components/landing/notion-bottom-cta"
import { NotionFooter } from "@/components/landing/notion-footer"

export const metadata: Metadata = {
  title: "PreYT — YouTube Packaging Intelligence & Algorithmic Diagnostics",
  description:
    "The connected workspace for YouTube packaging. Algorithmic title forensics, dark-feed saliency checks, and statistical outlier detection before you publish.",
  alternates: {
    canonical: "https://preyt.integralgroups.in",
  },
  openGraph: {
    title: "PreYT — YouTube Packaging Intelligence & Algorithmic Diagnostics",
    description:
      "The connected workspace for YouTube packaging. Algorithmic title forensics, dark-feed saliency checks, and statistical outlier detection before you publish.",
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT — YouTube Packaging Intelligence & Algorithmic Diagnostics",
    description:
      "The connected workspace for YouTube packaging. Algorithmic title forensics, dark-feed saliency checks, and statistical outlier detection before you publish.",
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
        "description": "YouTube packaging intelligence and algorithmic pre-upload diagnostics platform.",
        "sameAs": ["https://twitter.com/preYTAI"]
      },
      {
        "@type": "WebSite",
        "@id": "https://preyt.integralgroups.in/#website",
        "url": "https://preyt.integralgroups.in",
        "name": "PreYT",
        "description": "YouTube Packaging Intelligence & Algorithmic Diagnostics",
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
        {/* 1. Global Navigation Bar */}
        <NotionNavbar />

        <main className="w-full">
          {/* 2. Big Bold Hero + Real Heuristic Pipeline Architecture Animation */}
          <NotionHeroAnimation />

          {/* 3. Deep Engineering Sections (Metrics Strip, Title Forensics, Geometry, Outlier Ratio Math) */}
          <NotionEngineeringSections />

          {/* 4. Simple Transparent Pricing (3 Clean Cards: Free, Pro, Studio) */}
          <NotionPricing />

          {/* 5. High-Whitespace Bottom Conversion Block */}
          <NotionBottomCta />
        </main>

        {/* 6. Minimalist Multi-Column Directory Footer */}
        <NotionFooter />
      </div>
    </div>
  )
}
