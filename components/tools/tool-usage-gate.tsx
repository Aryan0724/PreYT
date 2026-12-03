"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, CheckCircle2, Lock, Mail } from "lucide-react"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"
import { DEFAULT_TOOL_FREE_LIMIT, openToolAuthModal } from "@/lib/tools/usage-limit"
import { FREE } from "@/lib/plans"
import { useInAppBrowser } from "@/components/auth/inapp-browser-banner"
import { chromeIntentUrl } from "@/lib/inapp"

interface ToolTrialBannerProps {
  toolName: string
  usedCount: number
  maxUses?: number
  isSignedIn: boolean
  isLocked?: boolean
}

export function ToolTrialBanner({
  toolName,
  usedCount,
  maxUses = DEFAULT_TOOL_FREE_LIMIT,
  isSignedIn,
}: ToolTrialBannerProps) {
  const remaining = Math.max(0, maxUses - usedCount)

  if (isSignedIn) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-800">
        <div className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Signed in · {toolName}</span>
        </div>
        <Link href="/dashboard" className="font-semibold underline underline-offset-2">
          Open dashboard →
        </Link>
      </div>
    )
  }

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <span>
        {remaining} free checks left. Free account = {FREE.accountCreditsPerMonth} credits/month.
      </span>
      <button
        type="button"
        onClick={() => openToolAuthModal("cta")}
        className="font-semibold text-slate-900 underline underline-offset-2 hover:text-red-600 cursor-pointer"
      >
        Sign in free
      </button>
    </div>
  )
}

interface ToolSignInWallProps {
  toolName: string
  maxUses?: number
}

export function ToolSignInWall({ toolName, maxUses = DEFAULT_TOOL_FREE_LIMIT }: ToolSignInWallProps) {
  const pathname = usePathname() || "/"
  const loginHref = `/login?redirect=${encodeURIComponent(pathname)}`
  const [googleHint, setGoogleHint] = useState(false)
  const { app: inAppName, android } = useInAppBrowser()

  return (
    <div className="rounded-2xl border border-[#EAEFF4] bg-[#F8FAFC] p-6 sm:p-8 text-center space-y-5 shadow-2xs">
      <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
        <Lock className="w-5 h-5" />
      </div>

      <div className="space-y-2 max-w-lg mx-auto">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-0.5 rounded-full">
          {maxUses} free checks used · {FREE.accountCreditsPerMonth} credits/month with a free account
        </span>
        <h3 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
          Save your check. It&apos;s free.
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Free account: {FREE.accountCreditsPerMonth} credits a month. No card.
        </p>
      </div>

      <div className="max-w-sm mx-auto space-y-3">
        {inAppName && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs text-left space-y-2">
            <p>
              You&apos;re in the {inAppName} browser. Google sign-in doesn&apos;t work here. Use email below, or open this page in your browser.
            </p>
            {android ? (
              <button
                type="button"
                onClick={() => {
                  const url = chromeIntentUrl()
                  if (url) window.location.href = url
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
              >
                Open in Chrome
              </button>
            ) : (
              <p className="font-semibold">Tap ⋯ then &lsquo;Open in Safari&rsquo;</p>
            )}
          </div>
        )}

        <Link
          href={loginHref}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-colors"
        >
          <Mail className="w-4 h-4" />
          <span>Continue with email</span>
          <ArrowRight className="w-4 h-4" />
        </Link>

        {!inAppName && (
          <>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">or</div>
            <GoogleSignInButton
              label="Continue with Google"
              redirect={pathname}
              onGoogleUnavailable={() => setGoogleHint(true)}
            />
          </>
        )}

        {googleHint && (
          <p className="text-[11px] text-amber-700 font-medium">
            Google sign-in is unavailable in this environment — use &ldquo;Continue with email&rdquo; above.
          </p>
        )}
      </div>

      <p className="text-[11px] text-slate-500">
        No card needed · Redirects straight back to {toolName}
      </p>
    </div>
  )
}
