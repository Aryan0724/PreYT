"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  Plus,
  ArrowRight,
  Sparkles,
  Flame,
  Lightbulb,
  Tv,
  CheckCircle2,
  AlertCircle,
  Clock,
  Compass,
  Zap,
  ExternalLink,
  ChevronRight
} from "lucide-react"
import { getStoredSession, AuthSession } from "@/lib/api/auth"
import { getPersistedAudits, fetchServerAudits, PersistedAuditRecord } from "@/lib/api/analysis"
import { Card } from "@/components/ui/card"
import { ActivationWizard } from "@/components/dashboard/activation-wizard"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"

interface OutlierItem {
  id?: string
  title: string
  thumbnail?: string
  thumbnail_url?: string
  channel?: string
  channel_title?: string
  views?: number | string
  multiplier?: number
  outlierScore?: number
  reason?: string
}

interface RecentAuditItem {
  id: string
  title?: string
  score: number
  tier: string
  timestamp: number
  status?: string
}

function DashboardOverviewContent() {
  const router = useRouter()
  const [session, setSession] = useState<AuthSession | null>(null)
  
  // Live Niche Outliers (Max 4 items)
  const [outliers, setOutliers] = useState<OutlierItem[]>([])
  const [loadingOutliers, setLoadingOutliers] = useState(true)

  // Recent Audits from persisted audit history (strictly latest 3)
  const [recentAudits, setRecentAudits] = useState<PersistedAuditRecord[]>([])

  useEffect(() => {
    const s = getStoredSession()
    if (s) setSession(s)

    const niche = s?.user?.niche || "tech"

    // Fetch up to 4 curated breakthrough opportunities
    fetch(`/api/creator/outlier?niche=${encodeURIComponent(niche)}&limit=4`)
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.outliers && Array.isArray(json.data.outliers)) {
          setOutliers(json.data.outliers.slice(0, 4))
        }
      })
      .catch(() => {})
      .finally(() => setLoadingOutliers(false))

    // Load persisted activity isolated to authenticated user (strictly latest 3)
    const userId = s?.user?.id
    try {
      const cached = getPersistedAudits(userId)
      setRecentAudits(cached.slice(0, 3))

      // Async server sync for cross-device persistence
      fetchServerAudits(userId).then((fresh) => {
        if (Array.isArray(fresh)) {
          setRecentAudits(fresh.slice(0, 3))
        }
      })
    } catch (_) {
      setRecentAudits([])
    }
  }, [])

  const nicheName = session?.user?.niche
    ? session.user.niche.charAt(0).toUpperCase() + session.user.niche.slice(1)
    : "Technology"

  return (
    <div className="flex flex-col gap-10 max-w-6xl mx-auto pb-16">
      {/* ─── SECTION 1: WELCOME & PRIMARY ACTION ─── */}
      <section className="bg-white border border-neutral-200/90 rounded-3xl p-6 sm:p-10 shadow-2xs relative overflow-hidden">
        <div className="max-w-2xl space-y-4">
          <div className="space-y-2">
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-neutral-900 leading-tight">
              Let's make your next video perform better.
            </h1>
            <p className="text-sm sm:text-base text-neutral-500 font-normal">
              Analyze your title and thumbnail before publishing.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
            <Link
              href="/dashboard/analyze"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md hover:shadow-red-600/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Analyze a Video</span>
            </Link>

            <Link
              href="/dashboard/analyze?sample=tech_docker"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-semibold text-xs sm:text-sm transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Try Live Sample Demo</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: START WITH WHAT YOU NEED (3 INTENT CARDS) ─── */}
      <section className="space-y-4">
        <div className="space-y-0.5">
          <h2 className="text-xs font-bold font-mono uppercase tracking-wider text-neutral-400">
            Quick Actions
          </h2>
          <p className="text-base font-bold text-neutral-900">
            What would you like to accomplish?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Analyze My Video */}
          <Link
            href="/dashboard/analyze"
            className="group p-6 rounded-2xl bg-white border border-neutral-200 hover:border-red-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 fill-red-50" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
                  Analyze My Video
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Improve an upcoming video's title and thumbnail packaging before filming.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-bold text-red-600">
              <span>Audit Video Package</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Find Video Ideas */}
          <Link
            href="/dashboard/discover"
            className="group p-6 rounded-2xl bg-white border border-neutral-200 hover:border-neutral-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 group-hover:scale-105 transition-transform">
                <Lightbulb className="w-5 h-5 fill-amber-50" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-neutral-900 group-hover:text-amber-600 transition-colors">
                  Find Video Ideas
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Discover promising content opportunities and high-CTR concepts in your niche.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-bold text-neutral-700 group-hover:text-neutral-900">
              <span>Explore Opportunities</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Understand My Channel */}
          <Link
            href="/dashboard/channel"
            className="group p-6 rounded-2xl bg-white border border-neutral-200 hover:border-neutral-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center border border-neutral-200 group-hover:scale-105 transition-transform">
                <Tv className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-neutral-900 group-hover:text-neutral-950 transition-colors">
                  Understand My Channel
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Discover your channel's packaging consistency, strengths, and content DNA.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-bold text-neutral-700 group-hover:text-neutral-900">
              <span>View Channel DNA</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* ─── SECTION 3: BREAKTHROUGH OPPORTUNITIES (MAX 4 RELEVANT VIDEOS) ─── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider text-neutral-400">
              Opportunities in {nicheName}
            </h2>
            <p className="text-base font-bold text-neutral-900">
              Videos gaining unusual traction
            </p>
          </div>
          <Link
            href="/dashboard/discover"
            className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
          >
            <span>View All Opportunities</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingOutliers ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-60 rounded-2xl bg-neutral-100 animate-pulse border border-neutral-200" />
            ))}
          </div>
        ) : outliers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {outliers.map((video, idx) => {
              const multiplier = video.multiplier || video.outlierScore || 2.8
              return (
                <Card
                  key={idx}
                  className="overflow-hidden border border-neutral-200 rounded-2xl bg-white hover:border-neutral-300 transition-all shadow-2xs flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-video w-full bg-neutral-900 overflow-hidden">
                      <Image
                        src={video.thumbnail || video.thumbnail_url || "https://picsum.photos/seed/niche_outlier/640/360"}
                        alt={video.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-red-600 text-white font-mono font-bold text-[10px] shadow-sm">
                        {multiplier > 0 ? `${Number(multiplier).toFixed(1)}x Median` : "Outlier"}
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <h4 className="text-xs font-bold text-neutral-900 line-clamp-2 leading-snug">
                        {video.title}
                      </h4>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {video.channel || video.channel_title || "Creator Channel"}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px]">
                      <span className="font-mono text-neutral-500">
                        {video.views ? `${Number(video.views).toLocaleString()} views` : "High Velocity"}
                      </span>
                      <Link
                        href={`/dashboard/analyze?title=${encodeURIComponent(video.title)}`}
                        className="text-red-600 font-bold hover:underline flex items-center gap-1"
                      >
                        <span>Analyze</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-neutral-200 bg-neutral-50 text-center space-y-2">
            <p className="text-xs font-medium text-neutral-600">
              No recent outlier data cached for this niche yet.
            </p>
            <Link
              href="/dashboard/discover"
              className="inline-flex text-xs font-bold text-red-600 hover:underline"
            >
              Explore Discovery Hub →
            </Link>
          </div>
        )}
      </section>

      {/* ─── SECTION 4: YOUR ACTIVITY (RECENT AUDITS OR CLEAN EMPTY STATE) ─── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider text-neutral-400">
              Activity
            </h2>
            <p className="text-base font-bold text-neutral-900">
              Recent Video Packaging Audits
            </p>
          </div>
          {recentAudits.length > 0 && (
            <Link
              href="/dashboard/history"
              className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 flex items-center gap-1"
            >
              <span>View All History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {recentAudits.length > 0 ? (
          <div className="bg-white border border-neutral-200 rounded-2xl divide-y divide-neutral-100 shadow-2xs overflow-hidden">
            {recentAudits.map((item, idx) => {
              const isGood = item.score >= 75
              return (
                <div
                  key={idx}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-neutral-50/70 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-xs ${
                        isGood
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {item.score}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                        {item.title || `Packaging Audit #${item.id.slice(0, 8)}`}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-neutral-400 font-mono">
                        <Clock className="w-3 h-3" />
                        <span>
                          {new Date(item.timestamp).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                        <span>•</span>
                        <span
                          className={`font-semibold ${
                            isGood ? "text-emerald-600" : "text-amber-600"
                          }`}
                        >
                          {isGood ? "Ready to Publish" : "Needs Improvement"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/analysis/${item.id}`}
                    className="self-end sm:self-auto text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 shrink-0"
                  >
                    <span>View Report</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )
            })}
          </div>
        ) : (
          /* Clean, Action-Focused Empty State (No fake charts, no clutter) */
          <div className="p-8 sm:p-10 rounded-3xl bg-white border border-neutral-200 text-center space-y-4 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-neutral-500 mx-auto flex items-center justify-center border border-neutral-200">
              <Sparkles className="w-6 h-6 text-neutral-600" />
            </div>

            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-base font-bold text-neutral-900">
                Your workspace is ready. Let's make your next video perform better.
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500">
                Audit your title and thumbnail to identify mobile truncation, safe zone clearance, and curiosity gaps.
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/dashboard/analyze"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Analyze Your First Video</span>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ─── EASY CREATOR VIEWPOINT FEEDBACK ─── */}
      <CreatorFeedbackPrompt
        placement="overview_pulse"
        contextLabel={session?.user?.niche ? `${session.user.niche} workspace` : undefined}
        compact
      />

      {/* ─── ACTIVATION WIZARD (FIRST-TIME USER 60-SEC VALUE FLOW) ─── */}
      <ActivationWizard
        userId={session?.user?.id}
        userNiche={session?.user?.niche}
        onComplete={() => {
          const userId = session?.user?.id
          fetchServerAudits(userId).then((fresh) => {
            if (Array.isArray(fresh)) setRecentAudits(fresh.slice(0, 3))
          })
        }}
      />
    </div>
  )
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-neutral-400">Loading overview...</div>}>
      <DashboardOverviewContent />
    </Suspense>
  )
}
