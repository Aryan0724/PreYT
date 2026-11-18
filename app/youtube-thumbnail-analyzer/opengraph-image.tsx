import { OgCard } from "@/components/seo/og-card"

/**
 * Per-slug Open Graph title card for the thumbnail analyzer.
 * Exports alt, size, contentType for next/og static optimization.
 * Renders a branded 1200x630 card with the tool name and category.
 */

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = "image/png"

export const alt = "PreYT YouTube Thumbnail Analyzer Result Card"

/** Brand‑centered card copy — kept intentionally short for the 1200×630 frame. */
const KICKER = "Free Tool · YouTube Packaging"
const TITLE = "Free YouTube Thumbnail Analyzer: Contrast & Safe Zones"
const SUB = "Check mobile glanceability, dark‑mode contrast, and the timestamp danger zone before you upload."

export default function Image() {
  return OgCard({
    kicker: KICKER,
    title: TITLE,
    sub: SUB,
    pills: ["Contrast analysis", "Safe zones", "Feed preview"],
  })
}