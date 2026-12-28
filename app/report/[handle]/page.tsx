import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { CreatorIntelligenceClient } from "@/components/creator-intelligence/CreatorIntelligenceClient"
import { getPublicCreatorReport } from "@/lib/server/creator-intelligence-store"
import { PreytBrand } from "@/components/ui/preyt-brand"

export const dynamic = "force-dynamic"

function normalizeHandleParam(raw: string): string {
  const decoded = decodeURIComponent(raw || "").trim()
  const ciMatch = decoded.match(/^ci_(.+)_[a-f0-9]{6}$/i)
  const bare = ciMatch?.[1] ? ciMatch[1] : decoded.replace(/^@/, "")
  return bare ? `@${bare}` : "@creator"
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>
}): Promise<Metadata> {
  const { handle } = await params
  const displayHandle = normalizeHandleParam(handle)
  const cleanKey = displayHandle.replace(/^@/, "")
  const report = getPublicCreatorReport(cleanKey, true) || getPublicCreatorReport(handle, true)

  const cardUrl = `https://preyt.integralgroups.in/api/creator-intelligence/card?id=${encodeURIComponent(
    report?.id || cleanKey
  )}`
  const pageUrl = `https://preyt.integralgroups.in/report/${encodeURIComponent(displayHandle)}`
  const title = report
    ? `${report.identity.title} — Creator Score ${report.scorecard.overallScore}/100 | PreYT`
    : `${displayHandle} — YouTube Creator Report Card | PreYT`
  const description = report
    ? `${report.identity.title} (${report.identity.handle}) scored ${report.scorecard.overallScore}/100 (${report.archetype.name}). See their Channel DNA, comparable competitors, and #1 growth opportunity.`
    : `Live YouTube Creator Intelligence Report Card for ${displayHandle} — 8-dimension score, Channel DNA, competitors, and growth opportunities.`

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "PreYT",
      type: "article",
      images: [{ url: cardUrl, width: 1200, height: 1350 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [cardUrl],
    },
  }
}

export default async function PublicCreatorReportPage({
  params,
}: {
  params: Promise<{ handle: string }>
}) {
  const { handle } = await params
  const displayHandle = normalizeHandleParam(handle)
  const cleanKey = displayHandle.replace(/^@/, "")
  const report = getPublicCreatorReport(cleanKey, true) || getPublicCreatorReport(handle, true)

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900">
      {/* Minimal Distraction-Free Topbar for X / Social Outreach */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" aria-label="PreYT Home">
            <PreytBrand variant="light" size="sm" />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-[10px] font-mono font-bold text-neutral-600 uppercase">
              Creator Report
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/creator-intelligence"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-neutral-200 hover:border-neutral-400 text-xs font-semibold text-neutral-700 transition-colors"
            >
              Analyze another channel
            </Link>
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-28">
        <CreatorIntelligenceClient
          initialReport={report}
          initialHandle={report ? undefined : displayHandle}
          outreachMode
        />
      </main>
    </div>
  )
}
