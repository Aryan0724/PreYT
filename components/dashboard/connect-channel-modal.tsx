"use client"

import React, { useEffect, useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Search,
  ShieldCheck,
  X,
  Youtube,
} from "lucide-react"
import {
  getConnectedYouTubeChannel,
  setConnectedYouTubeChannel,
  type YouTubeChannel,
} from "@/lib/api/auth"
import { PreytBrand } from "@/components/ui/preyt-brand"

const QUICK_CREATORS = [
  { handle: "@MKBHD", label: "Marques Brownlee", subs: "19.4M" },
  { handle: "@Fireship", label: "Fireship", subs: "3.4M" },
  { handle: "@AliAbdaal", label: "Ali Abdaal", subs: "5.6M" },
  { handle: "@CleoAbram", label: "Cleo Abram", subs: "2.5M" },
  { handle: "@Veritasium", label: "Veritasium", subs: "16.8M" },
  { handle: "@MagnatesMedia", label: "MagnatesMedia", subs: "1.8M" },
]

interface ConnectChannelModalProps {
  isOpen: boolean
  onClose: () => void
  onConnected?: (channel: YouTubeChannel) => void
  redirectPath?: string
  initialError?: string | null
}

export function ConnectChannelModal({
  isOpen,
  onClose,
  onConnected,
  redirectPath = "/dashboard",
  initialError = null,
}: ConnectChannelModalProps) {
  const [handleInput, setHandleInput] = useState("")
  const [searching, setSearching] = useState(false)
  const [oauthLoading, setOauthLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError)
  const [connectedNow, setConnectedNow] = useState<YouTubeChannel | null>(null)

  useEffect(() => {
    setErrorMsg(initialError)
    if (isOpen) {
      setConnectedNow(getConnectedYouTubeChannel())
    }
  }, [isOpen, initialError])

  if (!isOpen) return null

  const handleConnectByHandle = async (overrideHandle?: string) => {
    const query = (overrideHandle ?? handleInput).trim()
    if (!query) return

    setSearching(true)
    setErrorMsg(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: query }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.channel) {
        setErrorMsg(data.error || "Could not find that channel handle or URL.")
        return
      }

      try {
        localStorage.removeItem("preyt_user_niche")
        localStorage.removeItem("preyt_user_niche_channel")
      } catch {}
      setConnectedYouTubeChannel(data.channel)
      setConnectedNow(data.channel)
      setHandleInput("")
      try {
        localStorage.setItem("preyt_onboarding_done", "1")
        document.cookie = "preyt_onboarding_done=1; path=/; max-age=31536000; SameSite=Lax"
      } catch {}

      if (onConnected) onConnected(data.channel)
      onClose()
    } catch {
      setErrorMsg("Network issue connecting channel. Please try again.")
    } finally {
      setSearching(false)
    }
  }

  const handleGoogleReadOnlyConnect = async () => {
    setOauthLoading(true)
    setErrorMsg(null)
    try {
      const res = await fetch(
        `/api/auth/google/url?scope=youtube&redirect=${encodeURIComponent(redirectPath)}`
      )
      const data = await res.json().catch(() => ({}))
      if (data.configured && data.url) {
        window.location.href = data.url
        return
      }
      setErrorMsg(
        data.message ||
          "Google OAuth credentials are unavailable right now — use instant @handle connection above."
      )
    } catch {
      setErrorMsg("Could not initiate Google OAuth. Use instant @handle connection above.")
    } finally {
      setOauthLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Connect Your YouTube Channel"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <PreytBrand variant="light" size="sm" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Channel Sync
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close channel dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {connectedNow ? `Switch from ${connectedNow.title}` : "Connect your YouTube channel"}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Calibrate PreYT’s packaging KPIs, Channel DNA diagnostics, and recent uploads for your exact channel.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Option 1: Instant @Handle Lookup (Zero verification friction) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                1. Instant Sync by @Handle or Channel URL
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                Fastest · 2 sec
              </span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleConnectByHandle()}
                  placeholder="e.g. @MKBHD or youtube.com/@yourchannel"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => handleConnectByHandle()}
                disabled={searching || !handleInput.trim()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
              >
                {searching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Connect</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-1">
              <p className="text-[11px] font-medium text-slate-400 mb-1.5">
                Or benchmark a top creator channel immediately:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CREATORS.map((c) => (
                  <button
                    key={c.handle}
                    type="button"
                    disabled={searching}
                    onClick={() => handleConnectByHandle(c.handle)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-200 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    {c.label} <span className="text-slate-400 font-mono">({c.subs})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Option 2: Official YouTube Read-Only Google OAuth */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Youtube className="w-4 h-4 fill-red-600" />
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-bold text-slate-900">
                    2. Connect via Google Account
                  </p>
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-800">
                    Verification Pending
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Google is currently reviewing PreYT&apos;s read-only YouTube permission, so Google may show an &ldquo;App hasn&apos;t completed verification&rdquo; screen. Use <strong className="text-slate-700">@Handle Connect above</strong> to sync any public channel immediately without Google OAuth prompts.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleReadOnlyConnect}
              disabled={oauthLoading}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {oauthLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Redirecting to Google...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-slate-600" />
                  <span>Try Google OAuth (Test Users Only)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
