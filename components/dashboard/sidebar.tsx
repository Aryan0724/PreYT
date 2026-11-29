"use client"

import {
  CreditCard,
  GitCompareArrows,
  HelpCircle,
  Home,
  LayoutGrid,
  LogOut,
  MessageSquarePlus,
  Radar,
  Scissors,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Tv,
  Youtube,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { AuthSession, YouTubeChannel, logoutUser } from "@/lib/api/auth"
import { SafeAvatar } from "@/components/ui/safe-avatar"
import { PreytBrand } from "@/components/ui/preyt-brand"

interface SidebarProps {
  session: AuthSession | null
  connectedChannel?: YouTubeChannel | null
  latestAuditScore?: number | null
  onOpenConnect?: () => void
  onOpenFeedback?: () => void
}

function formatCompact(num: number | string | undefined): string {
  if (!num) return ""
  const n = typeof num === "string" ? parseInt(num, 10) : num
  if (isNaN(n) || n <= 0) return ""
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function Sidebar({
  session,
  connectedChannel,
  latestAuditScore,
  onOpenConnect,
  onOpenFeedback,
}: SidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()

  const activeTabParam = searchParams?.get("tab")
  const activeViewParam = searchParams?.get("view")

  const handleLogout = async () => {
    await logoutUser()
    router.push("/login")
  }

  const featureNav = [
    {
      id: "audit",
      icon: LayoutGrid,
      label: "Packaging Audit",
      href: "/dashboard/analyze",
      badge: latestAuditScore ? `${latestAuditScore}` : "Live",
      isActive:
        (pathname.startsWith("/dashboard/analyze") &&
          activeTabParam !== "compare" &&
          activeViewParam !== "mobile") ||
        pathname.startsWith("/dashboard/analysis") ||
        pathname.startsWith("/dashboard/history"),
    },
    {
      id: "mobile",
      icon: Scissors,
      label: "Phone Feed View",
      href: "/dashboard/analyze?view=mobile",
      badge: "50ch",
      isActive:
        pathname.startsWith("/dashboard/analyze") && activeViewParam === "mobile",
    },
    {
      id: "compare",
      icon: GitCompareArrows,
      label: "A/B Split Lab",
      href: "/dashboard/analyze?tab=compare",
      badge: "vs 2",
      isActive:
        pathname.startsWith("/dashboard/analyze") && activeTabParam === "compare",
    },
    {
      id: "retention",
      icon: ShieldCheck,
      label: "First 30s Hook Check",
      href: "/dashboard/lab",
      badge: "30s",
      isActive: pathname.startsWith("/dashboard/lab"),
    },
    {
      id: "topic",
      icon: Search,
      label: "Topic Search Volume",
      href: "/dashboard/topic",
      badge: "Search",
      isActive: pathname.startsWith("/dashboard/topic"),
    },
    {
      id: "outliers",
      icon: Radar,
      label: "Outliers & Radar",
      href: "/dashboard/discover",
      badge: "10×",
      isActive:
        pathname.startsWith("/dashboard/discover") ||
        pathname.startsWith("/dashboard/radar") ||
        pathname.startsWith("/dashboard/niche"),
    },
  ]

  const aiNav = [
    {
      id: "ai-hooks",
      icon: Sparkles,
      label: "PreYT AI Hooks",
      href: "/dashboard/ideas",
      isActive: pathname.startsWith("/dashboard/ideas"),
    },
  ]

  const isOverviewActive = pathname === "/dashboard"
  const isChannelActive = pathname.startsWith("/dashboard/channel")

  return (
    <aside className="hidden md:flex w-64 flex-col h-screen sticky top-0 shrink-0 bg-white border-r border-[#EAEFF4]">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-[#EAEFF4] shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2" aria-label="PreYT Studio">
          <PreytBrand variant="light" size="md" />
        </Link>
        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-semibold">
          Studio
        </span>
      </div>

      {/* Grouped Navigation matching Homepage PreYTDashboard */}
      <nav
        className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5"
        aria-label="Dashboard Navigation"
      >
        <div>
          <p className="px-2.5 mb-2 text-[10px] font-bold tracking-[0.08em] uppercase text-slate-400">
            Intelligence
          </p>
          <Link
            href="/dashboard"
            className={cn(
              "flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all",
              isOverviewActive
                ? "bg-linear-to-r from-[#4F74FF] to-[#2F5AE8] text-white shadow-[0_8px_18px_rgba(47,90,232,0.24)]"
                : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Home className={cn("w-4 h-4 shrink-0", isOverviewActive ? "text-white" : "text-slate-400")} />
              <span>Channel Intelligence</span>
            </span>
          </Link>
        </div>

        <div>
          <p className="px-2.5 mb-2 text-[10px] font-bold tracking-[0.08em] uppercase text-slate-400">
            Software Features
          </p>
          <div className="space-y-1">
            {featureNav.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors",
                    item.isActive
                      ? "bg-[#EFF4FF] text-[#2557E5] font-semibold"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        item.isActive ? "text-[#2557E5]" : "text-slate-400"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums shrink-0",
                      item.isActive
                        ? "bg-white text-[#2557E5] border border-blue-200/80"
                        : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {item.badge}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        <div>
          <p className="px-2.5 mb-2 text-[10px] font-bold tracking-[0.08em] uppercase text-slate-400">
            AI Studio
          </p>
          <div className="space-y-1">
            {aiNav.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors",
                    item.isActive
                      ? "bg-[#EFF4FF] text-[#2557E5] font-semibold"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        item.isActive ? "text-[#2557E5]" : "text-slate-400"
                      )}
                    />
                    <span>{item.label}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Connected Channel Presets / My Channel Box */}
        <div>
          <p className="px-2.5 mb-2 text-[10px] font-bold tracking-[0.08em] uppercase text-slate-400">
            Connected Channel
          </p>
          <div className="rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] p-2.5 space-y-2">
            <button
              type="button"
              onClick={onOpenConnect}
              className="w-full flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <SafeAvatar
                src={connectedChannel?.avatarUrl}
                alt={connectedChannel?.title || "Channel"}
                width={32}
                height={32}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                fallbackClassName="w-8 h-8 rounded-full bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0"
                fallbackIcon={<Youtube className="w-4 h-4 fill-red-600" />}
                fallbackText={connectedChannel?.title || "YT"}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {connectedChannel?.title || "Connect YouTube"}
                </p>
                <p className="text-[11px] text-slate-500 font-mono truncate">
                  {connectedChannel
                    ? `${connectedChannel.handle}${formatCompact(connectedChannel.subscriberCount) ? ` · ${formatCompact(connectedChannel.subscriberCount)}` : ""}`
                    : "Click to sync channel"}
                </p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
            </button>

            <Link
              href="/dashboard/channel"
              className={cn(
                "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors",
                isChannelActive
                  ? "bg-white text-blue-700 border border-blue-200"
                  : "text-slate-600 hover:bg-white hover:text-slate-900 border border-transparent"
              )}
            >
              <span className="flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5" />
                <span>My Channel Breakdown</span>
              </span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Bottom Utility Navigation & Sign Out */}
      <div className="p-3 border-t border-[#EAEFF4] space-y-1 bg-white">
        {onOpenFeedback && (
          <button
            type="button"
            onClick={onOpenFeedback}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer text-left"
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0 text-blue-600" />
            <span>Share Feedback</span>
          </button>
        )}

        <Link
          href="/dashboard/billing"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors",
            pathname.startsWith("/dashboard/billing")
              ? "bg-[#EFF4FF] text-[#2557E5] font-semibold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          )}
        >
          <CreditCard
            className={cn(
              "h-4 w-4 shrink-0",
              pathname.startsWith("/dashboard/billing") ? "text-[#2557E5]" : "text-slate-400"
            )}
          />
          <span>Billing &amp; Credits</span>
        </Link>

        <Link
          href="/dashboard/settings"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors",
            pathname === "/dashboard/settings"
              ? "bg-slate-100 text-slate-900 font-semibold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          )}
        >
          <Settings className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Settings</span>
        </Link>

        <Link
          href="/dashboard/admin"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors",
            pathname.startsWith("/dashboard/admin")
              ? "bg-slate-900 text-white"
              : "text-slate-700 hover:text-slate-950 hover:bg-amber-50/70"
          )}
        >
          <ShieldCheck className={cn("h-4 w-4 shrink-0", pathname.startsWith("/dashboard/admin") ? "text-amber-300" : "text-amber-600")} />
          <span>Admin Console</span>
        </Link>

        <Link
          href="/help-center"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
        >
          <HelpCircle className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Help &amp; Docs</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
        >
          <LogOut className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
