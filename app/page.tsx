import type { Metadata } from "next"
import { PreytLandingClient } from "@/components/landing/preyt-home/PreytLandingClient"
import { POSITIONING, SITE_TITLE, SITE_DESC } from "@/lib/seo"

export const metadata: Metadata = {
  title: {
    absolute: SITE_TITLE,
  },
  description: SITE_DESC,
  alternates: {
    canonical: "https://preyt.integralgroups.in",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESC,
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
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
        "description": SITE_DESC,
        "slogan": POSITIONING,
        "sameAs": [
          "https://www.youtube.com/channel/UCbVJJmTga7lv-ZdjDDXf4Zg",
          "https://www.instagram.com/pre_youtube/",
          "https://twitter.com/preYTAI"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://preyt.integralgroups.in/#website",
        "url": "https://preyt.integralgroups.in",
        "name": "PreYT",
        "alternateName": ["PreYT AI", "PreYT Studio"],
        "description": POSITIONING,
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
