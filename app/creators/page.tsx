import type { Metadata } from "next"
import { ComingSoonLight } from "@/components/landing/coming-soon-light"
import { BreadcrumbSchema } from "@/components/seo/json-ld"

export const metadata: Metadata = {
  title: "PreYT for Independent Creators",
  description: "Built for YouTubers with 10K to 250K subscribers. Test thumbnail contrast, mobile title cutoffs, and topic demand before filming.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "https://preyt.integralgroups.in/creators",
  },
  openGraph: {
    title: "PreYT for Independent Creators",
    description: "Test thumbnail contrast, mobile title cutoffs, and topic demand before filming.",
    url: "https://preyt.integralgroups.in/creators",
    siteName: "PreYT",
  }
}

export default function CreatorsPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Creators", url: "/creators" }
        ]}
      />
      <ComingSoonLight title="For Independent Creators" />
    </>
  )
}
