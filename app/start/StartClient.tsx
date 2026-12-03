"use client";

import Link from "next/link";
import { InAppBrowserBanner } from "@/components/auth/inapp-browser-banner";
import TitleChecker from "@/components/TitleChecker";
import { track } from "@/lib/analytics";
import { POSITIONING } from "@/lib/seo";
import { FREE } from "@/lib/plans";

export default function StartClient() {
  return (
    <div className="min-h-screen bg-[#0c0d10] text-white flex flex-col justify-center px-4 py-10 sm:py-16">
      <main className="w-full max-w-2xl mx-auto space-y-6">
        <InAppBrowserBanner />

        <div className="space-y-3 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs font-medium text-zinc-300">
            Free · No signup needed
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            {POSITIONING}
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            Check how it cuts off on phones and reads in the feed. {FREE.noLoginChecks} free checks, no signup.
          </p>
        </div>

        <TitleChecker source="start" />

        <div className="text-center pt-1">
          <Link
            href="/login?trigger=start"
            onClick={() => track("cta_click", { location: "start", label: "create_free_account" })}
            className="text-xs font-medium text-zinc-400 hover:text-white underline underline-offset-4 transition-colors"
          >
            Create a free account to save results ({FREE.accountCreditsPerMonth} credits/month)
          </Link>
        </div>
      </main>
    </div>
  );
}
