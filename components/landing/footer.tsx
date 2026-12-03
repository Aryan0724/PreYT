"use client"

import React from "react"
import { usePathname, useRouter } from "next/navigation"
import "@/components/landing/preyt-home/styles/landing-base.css"
import "@/components/landing/preyt-home/styles/sections.css"
import "@/components/landing/preyt-home/styles/dashboard-light.css"
import "@/components/landing/preyt-home/styles/final-polish.css"
import { Footer as PreytHomeFooter } from "@/components/landing/preyt-home/Footer"

export function Footer({ hideCtaBanner = false }: { hideCtaBanner?: boolean } = {}) {
  const router = useRouter()
  const pathname = usePathname() || "/"

  function handleNavigate(href: string) {
    if (href === "#top" || href === "/") {
      router.push("/")
      return
    }
    if (href === "#resources" || href === "#blogs") {
      router.push("/blog")
      return
    }
    if (href.startsWith("#")) {
      router.push(`/${href}`)
      return
    }
    router.push(href)
  }

  function handleOpenAuth() {
    const isContentPage =
      pathname === "/" ||
      pathname.startsWith("/blog") ||
      pathname.startsWith("/guides") ||
      pathname.startsWith("/vs") ||
      pathname.startsWith("/comparisons") ||
      pathname.startsWith("/about") ||
      pathname.startsWith("/pricing")
    const target = isContentPage ? "/onboarding" : pathname
    router.push(`/login?redirect=${encodeURIComponent(target)}`)
  }

  return (
    <div className="preyt-landing-root">
      <div className="cream-footer-shell" style={{ paddingTop: "32px" }}>
        <PreytHomeFooter
          onOpenAuth={handleOpenAuth}
          onNavigate={handleNavigate}
          hideCtaBanner={hideCtaBanner}
        />
      </div>
    </div>
  )
}
