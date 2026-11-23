import type { Metadata } from "next"
import { NotionNavbar } from "@/components/landing/notion-navbar"
import { NotionHeroAnimation } from "@/components/landing/notion-hero-animation"
import { NotionEngineeringSections } from "@/components/landing/notion-engineering-sections"
import { LatestGuides } from "@/components/landing/latest-guides"
import { NotionPricing } from "@/components/landing/notion-pricing"
import { NotionBottomCta } from "@/components/landing/notion-bottom-cta"
import { NotionFooter } from "@/components/landing/notion-footer"

export const metadata: Metadata = {
  title: "PreYT — Test YouTube Titles & Thumbnails Before You Upload (Free)",
  description:
    "Free pre-upload diagnostics for YouTube creators: check title truncation, thumbnail contrast and feed legibility, content gaps, and outlier packaging — before you publish. No YouTube login required.",
  alternates: {
    canonical: "https://preyt.integralgroups.in",
  },
  openGraph: {
    title: "PreYT — Test YouTube Titles & Thumbnails Before You Upload (Free)",
    description:
      "Free pre-upload diagnostics for YouTube creators: title truncation checks, thumbnail contrast and feed legibility, content gaps, and outlier packaging analysis.",
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT — Test YouTube Titles & Thumbnails Before You Upload (Free)",
    description:
      "Title truncation checks, thumbnail contrast testing, content gaps, and outlier packaging analysis — free, before you upload.",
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

          {/* 4. Newest guides, so fresh posts are discoverable from the top of the site */}
          <LatestGuides />

          {/* 5. Simple Transparent Pricing (3 Clean Cards: Free, Pro, Studio) */}
          <NotionPricing />

          {/* 6. High-Whitespace Bottom Conversion Block */}
          <NotionBottomCta />
        </main>

        {/* 6. Minimalist Multi-Column Directory Footer */}
        <NotionFooter />
      </div>
    </div>
  )
}
