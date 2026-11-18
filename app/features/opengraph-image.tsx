import { OgCard } from "@/components/seo/og-card"

/**
 * Colocated OG card for the features page. Per Next's metadata merging,
 * a page-level openGraph key replaces the parent object wholesale — so
 * file-based images must be colocated in the same segment to apply.
 */

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = "image/png"

export const alt = "PreYT Features — YouTube Packaging & Retention Intelligence"

export default function Image() {
  return OgCard({
    kicker: "Full Suite · YouTube Packaging",
    title: "PreYT Features — YouTube Packaging & Retention Intelligence",
    sub: "Pre-upload packaging predictor, live mobile feed simulator, thumbnail-to-transcript retention audit, and 10x niche outliers.",
    pills: ["Packaging Performance Predictor", "Retention Shield", "Mobile Feed Simulator", "Niche Outlier Detection"],
  })
}