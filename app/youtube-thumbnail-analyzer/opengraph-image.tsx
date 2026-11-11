import { OgCard } from "@/components/seo/og-card"

/**
 * Colocated OG card for the thumbnail analyzer tool page. Per Next's
 * metadata merging, a page-level openGraph key replaces the parent object
 * wholesale — so file-based images must be colocated in the same segment
 * to apply.
 */

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = "image/png"

export const alt = "Free YouTube Thumbnail Analyzer — PreYT"

export default function Image() {
  return OgCard({
    kicker: "Free Tool · YouTube Packaging",
    title: "Free YouTube Thumbnail Analyzer: Contrast & Safe Zones",
    sub: "Check mobile glanceability, dark-mode contrast, and the timestamp danger zone before you upload.",
    pills: ["Contrast analysis", "Safe zones", "Feed preview"],
  })
}
