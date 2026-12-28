import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { CreatorIntelligenceClient } from "@/components/creator-intelligence/CreatorIntelligenceClient"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"

export const dynamic = "force-dynamic"

function extractHandleFromSlug(rawSlug: string): string {
  const clean = decodeURIComponent(rawSlug || "").trim()
  const match = clean.match(/^ci_(.+)_[a-f0-9]{6}$/i)
  if (match?.[1]) return `@${match[1]}`
  return clean.startsWith("@") ? clean : `@${clean}`
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const report = getPublicCreatorReport(decodeURIComponent(slug || ""), true)
  const fallbackHandle = extractHandleFromSlug(slug)
  const cardUrl = `https://preyt.integralgroups.in/api/creator-intelligence/card?id=${encodeURIComponent(
    report?.id || slug
  )}`
  const pageUrl = `https://preyt.integralgroups.in/creator-intelligence/${encodeURIComponent(
    report?.id || slug
  )}`
  const desc = report
    ? `${report.identity.title} (${report.identity.handle}) scored ${report.scorecard.overallScore}/100 (${report.archetype.name}) on PreYT Creator Intelligence.`
    : `View the live PreYT Creator Intelligence Report Card for ${fallbackHandle}.`
  return {
    title: report
      ? `${report.identity.title} — Creator Score ${report.scorecard.overallScore}/100 | PreYT`
      : `${fallbackHandle} — Creator Intelligence | PreYT`,
    description: desc,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: report
        ? `${report.identity.title} Creator Report Card (${report.scorecard.overallScore}/100)`
        : `${fallbackHandle} Creator Report Card`,
      description: desc,
      url: pageUrl,
      siteName: "PreYT",
      type: "article",
      images: [{ url: cardUrl, width: 1200, height: 1350 }],
    },
    twitter: {
      card: "summary_large_image",
      title: report
        ? `${report.identity.title} — ${report.scorecard.overallScore}/100 | PreYT`
        : `${fallbackHandle} | PreYT Creator Intelligence`,
      description: desc,
      images: [cardUrl],
    },
  }
}

export default async function CreatorIntelligenceReportPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const report = getPublicCreatorReport(decodeURIComponent(slug || ""), true)
  const fallbackHandle = report ? undefined : extractHandleFromSlug(slug)

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900">
      <Navbar variant="light" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <CreatorIntelligenceClient initialReport={report} initialHandle={fallbackHandle} />
      </main>
      <Footer />
    </div>
  )
}
