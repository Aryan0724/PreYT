import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Roadmap & Suggestions",
  description:
    "See what PreYT is building next and suggest features for YouTube packaging analysis, title testing, thumbnail checks, and creator workflows.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/roadmap",
  },
  openGraph: {
    title: "PreYT Roadmap & Suggestions",
    description: "See what's planned and suggest features for PreYT.",
    url: "https://preyt.integralgroups.in/roadmap",
    siteName: "PreYT",
    type: "website",
  },
}

export default function RoadmapLayout({ children }: { children: React.ReactNode }) {
  return children
}
