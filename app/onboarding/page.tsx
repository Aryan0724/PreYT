"use client"

import React, { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { getStoredSession } from "@/lib/api/auth"
import { ActivationWizard } from "@/components/dashboard/activation-wizard"
import { PreytBrand } from "@/components/ui/preyt-brand"
import Link from "next/link"

export const dynamic = "force-dynamic"

function OnboardingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const step = searchParams?.get("step") || undefined
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    const s = getStoredSession()
    setSession(s)
  }, [])

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between p-3 sm:p-8 overflow-x-hidden w-full">
      {/* Top Header */}
      <div className="flex items-center justify-between max-w-2xl w-full mx-auto py-2 px-1">
        <Link href="/dashboard" className="flex items-center gap-2 shrink-0" aria-label="PreYT Studio">
          <PreytBrand variant="light" size="md" />
        </Link>
        <Link
          href="/dashboard"
          onClick={() => {
            try {
              localStorage.setItem("preyt_onboarding_done", "1")
              document.cookie = "preyt_onboarding_done=1; path=/; max-age=31536000; SameSite=Lax"
            } catch {}
          }}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors shrink-0"
        >
          Skip to Studio →
        </Link>
      </div>

      {/* Main Activation Flow */}
      <div className="flex-1 flex flex-col items-center justify-center py-4 sm:py-6 w-full max-w-[calc(100vw-24px)] sm:max-w-2xl mx-auto min-w-0">
        <ActivationWizard
          mode="page"
          initialStep={step}
          userId={session?.user?.id}
          userNiche={session?.user?.niche}
          onComplete={() => router.push("/dashboard")}
        />
      </div>

      {/* Subtle Footer */}
      <div className="text-center py-4 text-neutral-500 text-[11px] sm:text-xs px-2">
        © 2026 PreYT · Predictive YouTube Packaging Intelligence
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-neutral-400 text-sm">
          Loading PreYT...
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  )
}
