import type { Metadata } from "next"
import { PreytLandingClient } from "@/components/landing/preyt-home/PreytLandingClient"

export const metadata: Metadata = {
  title: "PreYT — Test YouTube Titles & Thumbnails Before You Upload (Free)",
  description:
    "PreYT gives YouTube creators free pre-upload diagnostics: check title truncation, thumbnail contrast and feed legibility, content gaps, and outlier packaging — before you publish. No YouTube login required.",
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
        "alternateName": ["PreYT AI", "PreYT Studio"],
        "url": "https://preyt.integralgroups.in",
        "logo": {
          "@type": "ImageObject",
          "url": "https://preyt.integralgroups.in/preyt-logo-light.png"
        },
        "description": "YouTube packaging intelligence and algorithmic pre-upload diagnostics platform.",
        "slogan": "Test YouTube titles and thumbnails before you upload.",
        "sameAs": ["https://twitter.com/preYTAI"]
      },
      {
        "@type": "WebSite",
        "@id": "https://preyt.integralgroups.in/#website",
        "url": "https://preyt.integralgroups.in",
        "name": "PreYT",
        "alternateName": ["PreYT AI", "PreYT Studio"],
        "description": "YouTube Packaging Intelligence & Algorithmic Diagnostics",
        "publisher": {
          "@id": "https://preyt.integralgroups.in/#organization"
        }
      }
    ]
  }

  return (
    <>
      {/* Structured Data for Search Engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PreytLandingClient />
    </>
  )
}
