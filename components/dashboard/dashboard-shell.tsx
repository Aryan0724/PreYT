"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import {
  CheckCircle2,
  ChevronDown,
  Coins,
  Compass,
  GitCompareArrows,
  HelpCircle,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquarePlus,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Tv,
  X,
  Youtube,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Sidebar } from "@/components/dashboard/sidebar"
import {
  AuthSession,
  YouTubeChannel,
  getConnectedYouTubeChannel,
  getStoredSession,
  hydrateSessionFromProfile,
  logoutUser,
  setConnectedYouTubeChannel,
  storeSession,
} from "@/lib/api/auth"
import {
  CREDITS_UPDATED_EVENT,
  ClientCreditBalance,
  fetchClientCreditBalance,
} from "@/lib/api/credits-client"
import { getPersistedAudits } from "@/lib/api/analysis"
import { SafeAvatar } from "@/components/ui/safe-avatar"
import { CreatorFeedbackPrompt } from "@/components/dashboard/creator-feedback-prompt"
import { ConnectChannelModal } from "@/components/dashboard/connect-channel-modal"
import { trackFunnelOnce } from "@/lib/analytics/events"

function formatNumber(num: number | string | undefined): string {
  if (!num) return "0"
  const n = typeof num === "string" ? parseInt(num, 10) : num
  if (isNaN(n)) return "0"
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

const COMMAND_DESTINATIONS = [
  { label: "Channel Intelligence Overview", keywords: "home overview channel", href: "/dashboard", icon: Home },
  { label: "Packaging Audit Studio", keywords: "analyze audit title thumbnail", href: "/dashboard/analyze", icon: LayoutGrid },
  { label: "Phone Feed View (50ch cutoff)", keywords: "mobile feed preview cutoff", href: "/dashboard/analyze?view=mobile", icon: LayoutGrid },
  { label: "A/B Split Lab (Compare 2 Options)", keywords: "ab split compare test", href: "/dashboard/analyze?tab=compare", icon: GitCompareArrows },
  { label: "First 30s Hook Check", keywords: "retention intro hook 30s script", href: "/dashboard/lab", icon: ShieldCheck },
  { label: "Topic Search Volume", keywords: "topic keyword search volume queries", href: "/dashboard/topic", icon: Search },
  { label: "Outliers & Niche Radar", keywords: "outliers radar discover ideas", href: "/dashboard/discover", icon: Compass },
  { label: "PreYT AI Hooks Generator", keywords: "ai hooks script ideas", href: "/dashboard/ideas", icon: Sparkles },
  { label: "My Channel Breakdown", keywords: "channel dna benchmark peers winners", href: "/dashboard/channel", icon: Tv },
  { label: "Account & Channel Settings", keywords: "settings niche preferences", href: "/dashboard/settings", icon: SettingsIcon },
]

function DashboardShellInner({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [session, setSession] = useState<AuthSession | null>(null)
  const [channel, setChannel] = useState<YouTubeChannel | null>(null)
  const [latestAuditScore, setLatestAuditScore] = useState<number | null>(null)
  const [creditBalance, setCreditBalance] = useState<ClientCreditBalance | null>(null)

  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false)
  const [connectModalOpen, setConnectModalOpen] = useState(false)
  const [connectError, setConnectError] = useState<string | null>(null)
  const [ytNotice, setYtNotice] = useState<string | null>(null)

  const [commandOpen, setCommandOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const userMenuRef = useRef<HTMLDivElement>(null)
  const commandInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // 1. Load stored session or hydrate from httpOnly session cookie (e.g. after Google OAuth)
    const currentSession = getStoredSession()
    const isOAuthReturn = searchParams?.get("auth") === "google"
    const ytOkParam = searchParams?.get("yt_connected")
    if (isOAuthReturn || ytOkParam === "1" || !currentSession?.access_token) {
      hydrateSessionFromProfile().then((hydrated) => {
        if (!hydrated) return
        setSession(hydrated)
        if (hydrated.user.youtube_channel) {
          setChannel(hydrated.user.youtube_channel)
          setConnectedYouTubeChannel(hydrated.user.youtube_channel)
        }
        if (isOAuthReturn) {
          trackFunnelOnce(`login_${hydrated.user.id}`, "login_success", { method: "google" })
          trackFunnelOnce(`auth_${hydrated.user.id}`, "authentication_completed", {
            method: "google_oauth",
          })
        }
      })
    }

    // 2. Apply local cached session & connected channel
    if (currentSession?.access_token) {
      setSession(currentSession)
      const ch = getConnectedYouTubeChannel() || currentSession.user.youtube_channel || null
      if (ch) setChannel(ch)
      const cachedAudits = getPersistedAudits(currentSession.user?.id)
      if (cachedAudits[0]?.score) setLatestAuditScore(cachedAudits[0].score)
    } else {
      const ch = getConnectedYouTubeChannel()
      if (ch) setChannel(ch)
    }

    // 3. Handle OAuth callback query feedback
    const ytErr = searchParams?.get("yt_error")
    const ytOk = searchParams?.get("yt_connected")
    if (ytErr) {
      setConnectError(
        ytErr === "no_channel_found"
          ? "No YouTube channel was found on that Google account. Connect using any @handle below."
          : "Google read-only permission wasn't granted — you can sync instantly by entering your @handle below."
      )
      setConnectModalOpen(true)
    } else if (ytOk === "1") {
      setYtNotice("YouTube channel connected cleanly via official read-only access.")
      window.setTimeout(() => setYtNotice(null), 5000)
    }

    const handleChannelChange = (e: Event) => {
      const detail = (e as CustomEvent).detail as YouTubeChannel | null
      setChannel(detail)
      const s = getStoredSession()
      if (s) setSession(s)
    }

    const handleOpenConnectEvt = () => setConnectModalOpen(true)
    const handleOpenFeedbackEvt = () => setFeedbackModalOpen(true)

    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setCommandOpen(false)
      }
    }

    window.addEventListener("preyt_channel_changed", handleChannelChange)
    window.addEventListener("preyt_open_connect_channel", handleOpenConnectEvt)
    window.addEventListener("preyt_open_feedback", handleOpenFeedbackEvt)
    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)

    fetchClientCreditBalance().then((data) => {
      if (data?.credits) setCreditBalance(data.credits)
    })
    const handleCreditsUpdated = (e: Event) => {
      const detail = (e as CustomEvent<Partial<ClientCreditBalance>>).detail
      if (!detail) return
      setCreditBalance((prev) => ({
        plan_tier: detail.plan_tier || prev?.plan_tier || "free",
        plan_name: detail.plan_name || prev?.plan_name || "Free",
        sub_credits: typeof detail.sub_credits === "number" ? detail.sub_credits : prev?.sub_credits ?? 0,
        purchased_credits:
          typeof detail.purchased_credits === "number"
            ? detail.purchased_credits
            : prev?.purchased_credits ?? 0,
        total_credits:
          typeof detail.total_credits === "number"
            ? detail.total_credits
            : prev?.total_credits ?? 0,
        monthly_allowance:
          typeof detail.monthly_allowance === "number"
            ? detail.monthly_allowance
            : prev?.monthly_allowance ?? 150,
        max_channels: detail.max_channels ?? prev?.max_channels ?? 1,
        max_competitors: detail.max_competitors ?? prev?.max_competitors ?? 2,
      }))
    }
    window.addEventListener(CREDITS_UPDATED_EVENT, handleCreditsUpdated)

    return () => {
      window.removeEventListener("preyt_channel_changed", handleChannelChange)
      window.removeEventListener("preyt_open_connect_channel", handleOpenConnectEvt)
      window.removeEventListener("preyt_open_feedback", handleOpenFeedbackEvt)
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener(CREDITS_UPDATED_EVENT, handleCreditsUpdated)
    }
  }, [searchParams])

  useEffect(() => {
    if (commandOpen) {
      window.setTimeout(() => commandInputRef.current?.focus(), 40)
    } else {
      setSearchQuery("")
    }
  }, [commandOpen])

  const handleLogout = async () => {
    setUserMenuOpen(false)
    setMobileMenuOpen(false)
    await logoutUser(true)
  }

  const mobileNav = [
    { label: "Channel Intelligence", icon: Home, href: "/dashboard" },
    { label: "Packaging Audit", icon: LayoutGrid, href: "/dashboard/analyze" },
    { label: "Phone Feed View", icon: LayoutGrid, href: "/dashboard/analyze?view=mobile" },
    { label: "A/B Split Lab", icon: GitCompareArrows, href: "/dashboard/analyze?tab=compare" },
    { label: "First 30s Hook Check", icon: ShieldCheck, href: "/dashboard/lab" },
    { label: "Topic Search Volume", icon: Search, href: "/dashboard/topic" },
    { label: "Outliers & Radar", icon: Compass, href: "/dashboard/discover" },
    { label: "AI Hooks", icon: Sparkles, href: "/dashboard/ideas" },
    { label: "My Channel Breakdown", icon: Tv, href: "/dashboard/channel" },
    { label: "Settings", icon: SettingsIcon, href: "/dashboard/settings" },
    { label: "Help & Docs", icon: HelpCircle, href: "/help-center" },
  ]

  const filteredCommands = COMMAND_DESTINATIONS.filter((item) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return item.label.toLowerCase().includes(q) || item.keywords.includes(q)
  })

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC] text-slate-900">
      {/* Studio Sidebar matching Homepage PreYTDashboard */}
      <Sidebar
        session={session}
        connectedChannel={channel}
        latestAuditScore={latestAuditScore}
        onOpenConnect={() => {
          setConnectError(null)
          setConnectModalOpen(true)
        }}
        onOpenFeedback={() => setFeedbackModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#F8FAFC]">
        {/* Top Studio Bar */}
        <header className="h-16 border-b border-[#EAEFF4] bg-white flex items-center justify-between px-4 sm:px-6 shrink-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-100 md:hidden cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="w-full max-w-xs hidden sm:flex items-center justify-between pl-3 pr-2.5 py-1.5 rounded-xl text-xs bg-[#F8FAFC] border border-[#EAEFF4] text-slate-400 hover:border-slate-300 hover:text-slate-600 transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Search tools, benchmarks, or outliers...</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-medium text-slate-400 shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Connected Channel Badge / Connect Trigger */}
            {channel ? (
              <button
                type="button"
                onClick={() => {
                  setConnectError(null)
                  setConnectModalOpen(true)
                }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] hover:bg-slate-100 transition-colors text-left cursor-pointer group"
                title="Switch or re-sync YouTube channel"
              >
                <SafeAvatar
                  src={channel.avatarUrl}
                  alt={channel.title}
                  width={24}
                  height={24}
                  className="w-6 h-6 rounded-full object-cover border border-slate-200 shrink-0"
                  fallbackClassName="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs shrink-0"
                  fallbackText={channel.title}
                />
                <div className="hidden sm:block">
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
                      {channel.title}
                    </p>
                    <CheckCircle2 className="w-3 h-3 text-blue-600 fill-blue-50" />
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">
                    {formatNumber(channel.subscriberCount)} subs
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setConnectError(null)
                  setConnectModalOpen(true)
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100/70 text-blue-700 text-xs font-semibold transition-all cursor-pointer"
              >
                <Youtube className="w-3.5 h-3.5 text-red-600 fill-red-600" />
                <span className="hidden sm:inline">Connect Channel</span>
                <span className="sm:hidden">Connect</span>
              </button>
            )}

            {/* Quick Feedback Trigger */}
            <button
              type="button"
              onClick={() => setFeedbackModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              title="Share feedback"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-blue-600" />
              <span className="hidden lg:inline">Feedback</span>
            </button>

            {/* Live PreYT Credits Pill */}
            <Link
              href="/dashboard/billing"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                creditBalance && creditBalance.total_credits <= 25
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-[#EAEFF4] bg-[#F8FAFC] hover:bg-slate-100 text-slate-800"
              }`}
              title="PreYT Credit Balance & Plan Billing"
            >
              <Coins className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span className="tabular-nums">
                {creditBalance ? `${creditBalance.total_credits.toLocaleString()} PC` : "Credits"}
              </span>
            </Link>

            {/* Primary Cobalt Studio Audit CTA matching Homepage Board */}
            <Link
              href="/dashboard/analyze"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-xs transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Audit Video</span>
            </Link>

            {/* User Profile Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 p-1 rounded-full border border-[#EAEFF4] hover:border-slate-300 bg-[#F8FAFC] transition-all cursor-pointer"
                aria-label="User Account Menu"
              >
                <SafeAvatar
                  src={session?.user?.avatar_url}
                  alt={session?.user?.full_name || "Creator"}
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                  fallbackClassName="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0"
                  fallbackText={session?.user?.full_name || "C"}
                />
                <ChevronDown className="w-3 h-3 text-slate-400 mr-1" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#EAEFF4] shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {session?.user?.full_name || "Creator"}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {session?.user?.email || "creator@channel.com"}
                    </p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-100 uppercase">
                      PREYT {(creditBalance?.plan_name || session?.workspace?.plan_tier || "Free").replace("agency", "Pro Max")}
                      {creditBalance ? ` · ${creditBalance.total_credits.toLocaleString()} PC` : ""}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false)
                        setConnectModalOpen(true)
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition-colors cursor-pointer text-left"
                    >
                      <Youtube className="w-4 h-4 text-red-600" />
                      <span>{channel ? "Switch YouTube Channel" : "Connect YouTube Channel"}</span>
                    </button>

                    <Link
                      href="/dashboard/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition-colors"
                    >
                      <SettingsIcon className="w-4 h-4 text-slate-400" />
                      <span>Account &amp; Channel Settings</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false)
                        setFeedbackModalOpen(true)
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition-colors cursor-pointer text-left"
                    >
                      <MessageSquarePlus className="w-4 h-4 text-blue-600" />
                      <span>Give Studio Feedback</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4 text-red-600" />
                      <span>Sign Out of PreYT</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-[#EAEFF4] bg-white p-4 space-y-3 z-40 shadow-md">
            <div className="grid grid-cols-2 gap-2">
              {mobileNav.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-blue-50 text-blue-700 border border-blue-100"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setFeedbackModalOpen(true)
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Feedback</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-red-600" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {ytNotice && (
          <div className="mx-4 sm:mx-6 mt-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {ytNotice}
            </span>
            <button
              type="button"
              onClick={() => setYtNotice(null)}
              className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Content Viewport */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto w-full min-w-0">{children}</div>
        </div>
      </main>

      {/* Command Search Palette (⌘K) */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCommandOpen(false)
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                ref={commandInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to tool, Channel DNA, Outliers, or Settings..."
                className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-[11px] font-mono text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {filteredCommands.map((cmd) => {
                const Icon = cmd.icon
                return (
                  <button
                    key={cmd.href}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false)
                      router.push(cmd.href)
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-slate-400" />
                    <span>{cmd.label}</span>
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => {
                  setCommandOpen(false)
                  setConnectModalOpen(true)
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
              >
                <Youtube className="w-4 h-4 text-red-600" />
                <span>Connect or Switch YouTube Channel</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Channel Connection Modal */}
      <ConnectChannelModal
        isOpen={connectModalOpen}
        onClose={() => {
          setConnectModalOpen(false)
          setConnectError(null)
        }}
        initialError={connectError}
        redirectPath={pathname || "/dashboard"}
      />

      {/* Global Quick Feedback Modal */}
      <CreatorFeedbackPrompt
        placement="topbar_quick"
        variant="modal"
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
      />
    </div>
  )
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <DashboardShellInner>{children}</DashboardShellInner>
    </Suspense>
  )
}
