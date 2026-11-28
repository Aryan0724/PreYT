"use client"

import React from "react"
import { usePathname, useRouter } from "next/navigation"
import "@/components/landing/preyt-home/styles/landing-base.css"
import "@/components/landing/preyt-home/styles/sections.css"
import "@/components/landing/preyt-home/styles/dashboard-light.css"
import "@/components/landing/preyt-home/styles/final-polish.css"
import { Footer as PreytHomeFooter } from "@/components/landing/preyt-home/Footer"

export function Footer() {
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
    router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
  }

  return (
    <div className="preyt-landing-root">
      <div className="cream-footer-shell" style={{ paddingTop: "32px" }}>
        <PreytHomeFooter onOpenAuth={handleOpenAuth} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}
