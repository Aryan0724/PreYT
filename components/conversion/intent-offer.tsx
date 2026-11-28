"use client"

export type IntentOfferProps = {
  toolId?: string | null
  postSlug?: string
  intent?: string
  eyebrow?: string
  headline?: string
  body?: string
  button?: string
  href?: string
  delayMs?: number
}

export function IntentOffer(_props: IntentOfferProps) {
  // Contextual tool CTAs are rendered inline and in the article sidebar cleanly
  // without floating modal overlays obstructing readers.
  return null
}
