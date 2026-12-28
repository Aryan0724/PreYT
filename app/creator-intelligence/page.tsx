import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { CreatorIntelligenceClient } from "@/components/creator-intelligence/CreatorIntelligenceClient"

export const metadata: Metadata = {
  title: "Creator Intelligence — YouTube Channel Diagnosis & Competitor Report Card | PreYT",
  description:
    "Enter any YouTube handle or URL to get an 8-dimension Creator Score, Channel DNA, breakout analysis, comparable competitor intelligence, and a shareable 1200×1350 Report Card.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/creator-intelligence",
  },
  openGraph: {
    title: "PreYT Creator Intelligence — YouTube Report Card",
    description:
      "Diagnose any YouTube channel, uncover why competitors outperform it, and download a shareable Creator Report Card.",
    url: "https://preyt.integralgroups.in/creator-intelligence",
    siteName: "PreYT",
    type: "website",
    images: [{ url: "https://preyt.integralgroups.in/api/creator-intelligence/card", width: 1200, height: 1350 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT Creator Intelligence — YouTube Report Card",
    description: "Diagnose any YouTube channel and get a shareable 1200×1350 Report Card.",
    images: ["https://preyt.integralgroups.in/api/creator-intelligence/card"],
  },
}

export default function CreatorIntelligencePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900">
      <Navbar variant="light" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <CreatorIntelligenceClient />
      </main>
      <Footer />
    </div>
  )
}
