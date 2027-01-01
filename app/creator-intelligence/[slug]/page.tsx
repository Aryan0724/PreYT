import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { CreatorIntelligenceClient } from "@/components/creator-intelligence/CreatorIntelligenceClient"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"
import { PreytBrand } from "@/components/ui/preyt-brand"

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
      {/* Minimal Personal Report Header (viewers only see this report) */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" aria-label="PreYT Home">
            <PreytBrand variant="light" size="sm" />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-[10px] font-mono font-bold text-neutral-600 uppercase">
              Personal Report
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-neutral-950 hover:bg-red-600 text-white text-xs font-bold transition-colors"
            >
              <span>Try PreYT Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-16">
        <CreatorIntelligenceClient
          initialReport={report}
          initialHandle={fallbackHandle}
          outreachMode
        />
      </main>
    </div>
  )
}
