import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { CreatorIntelligenceClient } from "@/components/creator-intelligence/CreatorIntelligenceClient"

export const metadata: Metadata = {
  title: "Creator Intelligence — YouTube Channel Diagnosis & Report Card | PreYT",
  description:
    "Enter any YouTube handle or URL for an 8-dimension Creator Score, Channel DNA, breakout video audit, comparable peers, and a 30-day growth roadmap.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/creator-intelligence",
  },
  openGraph: {
    title: "PreYT Creator Intelligence — YouTube Report Card",
    description:
      "Diagnose any YouTube channel with an 8-dimension Creator Score, Channel DNA, peer benchmarks, and a 30-day action plan.",
    url: "https://preyt.integralgroups.in/creator-intelligence",
    siteName: "PreYT",
    type: "website",
    images: [{ url: "https://preyt.integralgroups.in/api/creator-intelligence/card", width: 1200, height: 1350 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT Creator Intelligence — YouTube Report Card",
    description: "Diagnose any YouTube channel with an 8-dimension Creator Score, Channel DNA, and 30-day plan.",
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
