"use client"

import {
  Home,
  ActivitySquare,
  Compass,
  Tv,
  Settings,
  HelpCircle,
  ChevronDown,
  Youtube,
  CheckCircle2,
  LogOut,
  Sparkles,
  MessageSquarePlus
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { AuthSession, YouTubeChannel, logoutUser } from "@/lib/api/auth"
import { SafeAvatar } from "@/components/ui/safe-avatar"

interface SidebarProps {
  session: AuthSession | null
  connectedChannel?: YouTubeChannel | null
  onOpenConnect?: () => void
  onOpenFeedback?: () => void
}

export function Sidebar({ session, connectedChannel, onOpenConnect, onOpenFeedback }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await logoutUser()
    router.push("/login")
  }

  // Consolidated to the 4 primary destinations (Preserving full sub-route highlights)
  const mainNav = [
    {
      id: "overview",
      icon: Home,
      label: "Overview",
      href: "/dashboard",
      isActive: pathname === "/dashboard"
    },
    {
      id: "analyze",
      icon: ActivitySquare,
      label: "Analyze",
      href: "/dashboard/analyze",
      isActive: pathname.startsWith("/dashboard/analyze") || pathname.startsWith("/dashboard/history") || pathname.startsWith("/dashboard/analysis")
    },
    {
      id: "discover",
      icon: Compass,
      label: "Discover",
      href: "/dashboard/discover",
      isActive: pathname.startsWith("/dashboard/discover") || pathname.startsWith("/dashboard/radar") || pathname.startsWith("/dashboard/niche") || pathname.startsWith("/dashboard/ideas") || pathname.startsWith("/dashboard/topic")
    },
    {
      id: "channel",
      icon: Tv,
      label: "My Channel",
      href: "/dashboard/channel",
      isActive: pathname.startsWith("/dashboard/channel")
    },
  ]

  const bottomNav = [
    { id: "settings", icon: Settings, label: "Settings", href: "/dashboard/settings" },
    { id: "help", icon: HelpCircle, label: "Help & Docs", href: "/help-center" },
  ]

  return (
    <aside className="hidden md:flex w-64 flex-col h-screen sticky top-0 shrink-0 bg-white border-r border-neutral-200">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-neutral-100 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image
            src="/preyt-logo-light.png"
            alt="PreYT"
            width={116}
            height={36}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>
      </div>

      {/* Workspace / Connected Channel Selector */}
      <div className="px-4 py-3 border-b border-neutral-100">
        <button
          type="button"
          onClick={onOpenConnect}
          className="w-full flex items-center justify-between p-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 transition-colors cursor-pointer text-left group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <SafeAvatar
              src={connectedChannel?.avatarUrl}
              alt={connectedChannel?.title || "Channel"}
              width={32}
              height={32}
              className="w-8 h-8 rounded-full object-cover border border-neutral-200 shrink-0"
              fallbackClassName="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs shrink-0"
              fallbackIcon={<Youtube className="w-4 h-4 fill-red-600" />}
              fallbackText={connectedChannel?.title || "C"}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-xs font-bold text-neutral-900 truncate">
                  {connectedChannel?.title || session?.workspace?.name || "Personal Creator"}
                </p>
                {connectedChannel && <CheckCircle2 className="w-3 h-3 text-red-600 shrink-0 fill-red-50" />}
              </div>
              <p className="text-[10px] text-neutral-500 font-mono truncate">
                {connectedChannel ? connectedChannel.handle : "Click to connect channel"}
              </p>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 text-neutral-400 group-hover:text-neutral-700 shrink-0 ml-1" />
        </button>
      </div>

      {/* Primary Navigation (4 core destinations) */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5" aria-label="Dashboard Navigation">
        {mainNav.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                item.isActive
                  ? "bg-red-50 text-red-700 font-semibold shadow-xs"
                  : "text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", item.isActive ? "text-red-600" : "text-neutral-400")} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom Utility Navigation & Sign Out */}
      <div className="p-3 border-t border-neutral-100 space-y-1">
        {onOpenFeedback && (
          <button
            type="button"
            onClick={onOpenFeedback}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-semibold text-neutral-700 bg-neutral-50 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer text-left"
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0 text-red-600" />
            <span>Share Feedback</span>
          </button>
        )}

        {bottomNav.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors",
                isActive
                  ? "bg-neutral-100 text-neutral-900 font-semibold"
                  : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-neutral-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer text-left"
        >
          <LogOut className="h-4 w-4 shrink-0 text-neutral-400 group-hover:text-red-600" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
