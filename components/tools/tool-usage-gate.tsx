"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, CheckCircle2, Lock, Mail, Sparkles } from "lucide-react"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"
import { DEFAULT_TOOL_FREE_LIMIT } from "@/lib/tools/usage-limit"

interface ToolTrialBannerProps {
  toolName: string
  usedCount: number
  maxUses?: number
  isSignedIn: boolean
  isLocked: boolean
}

export function ToolTrialBanner({
  toolName,
  usedCount,
  maxUses = DEFAULT_TOOL_FREE_LIMIT,
  isSignedIn,
  isLocked,
}: ToolTrialBannerProps) {
  const pathname = usePathname() || "/"
  const loginHref = `/login?redirect=${encodeURIComponent(pathname)}`
  const remaining = Math.max(0, maxUses - usedCount)

  if (isSignedIn) {
    return (
      <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Signed in · Unlimited runs enabled on {toolName}</span>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950"
        >
          <span>Open Full Studio Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    )
  }

  return (
    <div
      className={`mb-6 rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
        isLocked
          ? "border-red-200 bg-red-50/80"
          : "border-neutral-200 bg-neutral-50"
      }`}
    >
      <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-700">
        {isLocked ? (
          <Lock className="w-4 h-4 text-red-600 shrink-0" />
        ) : (
          <Sparkles className="w-4 h-4 text-red-600 shrink-0" />
        )}
        <span>
          {isLocked ? (
            <strong className="text-red-700">
              All {maxUses} free guest checks used for {toolName}. Sign in to unlock unlimited checks.
            </strong>
          ) : remaining === 0 ? (
            <strong className="text-amber-800">
              0 of {maxUses} free checks remaining · Sign in before your next run on {toolName}.
            </strong>
          ) : (
            <>
              Free blog preview:{" "}
              <strong className="font-mono text-neutral-950">
                {remaining} of {maxUses}
              </strong>{" "}
              free checks remaining before sign-in
            </>
          )}
        </span>
      </div>

      <Link
        href={loginHref}
        className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 px-3 py-1.5 text-[11px] font-bold text-white transition-colors"
      >
        <span>Sign In for Unlimited Access</span>
        <ArrowRight className="w-3 h-3" />
      </Link>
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

  return (
    <div className="rounded-2xl border-2 border-red-200 bg-gradient-to-br from-white via-red-50/30 to-amber-50/30 p-6 sm:p-8 text-center space-y-5 shadow-sm">
      <div className="mx-auto w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-sm">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-2 max-w-lg mx-auto">
        <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-red-600 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
          {maxUses} OF {maxUses} FREE CHECKS COMPLETED
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-neutral-950 tracking-tight">
          Sign in to keep using {toolName}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
          You&apos;ve tested all {maxUses} free guest runs. Create a free PreYT account or sign in to run unlimited checks, save channel history, and access the full pre-upload studio.
        </p>
      </div>

      <div className="max-w-sm mx-auto space-y-3">
        <GoogleSignInButton
          label="Continue with Google (Free)"
          redirect={pathname}
          onGoogleUnavailable={() => setGoogleHint(true)}
        />

        <Link
          href={loginHref}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs sm:text-sm font-bold transition-colors"
        >
          <Mail className="w-4 h-4" />
          <span>Sign in with Email</span>
          <ArrowRight className="w-4 h-4" />
        </Link>

        {googleHint && (
          <p className="text-[11px] text-amber-700 font-medium">
            Google sign-in is unavailable in this environment — use &ldquo;Sign in with Email&rdquo; above.
          </p>
        )}
      </div>

      <p className="text-[11px] font-mono text-neutral-400">
        No credit card required · Instant redirect back to {toolName}
      </p>
    </div>
  )
}
