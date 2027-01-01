"use client"

import React from "react"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { DEFAULT_TOOL_FREE_LIMIT, openToolAuthModal } from "@/lib/tools/usage-limit"
import { FREE } from "@/lib/plans"

interface ToolTrialBannerProps {
  toolName: string
  usedCount: number
  maxUses?: number
  isSignedIn: boolean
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
