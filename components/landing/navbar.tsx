"use client"

import React from "react"
import { usePathname, useRouter } from "next/navigation"
import "@/components/landing/preyt-home/styles/landing-base.css"
import "@/components/landing/preyt-home/styles/sections.css"
import "@/components/landing/preyt-home/styles/dashboard-light.css"
import "@/components/landing/preyt-home/styles/final-polish.css"
import { Header } from "@/components/landing/preyt-home/Header"

export function Navbar({ variant: _variant = "light" }: { variant?: "dark" | "light" }) {
  const router = useRouter()
  const pathname = usePathname() || "/"

  const activeView: "home" | "how-we-do-it" | "resources" =
    pathname.startsWith("/blog") || pathname.startsWith("/guides")
      ? "resources"
      : pathname.startsWith("/intelligence")
        ? "how-we-do-it"
        : "home"

  function handleNavigate(href: string) {
    if (href === "#top" || href === "/") {
      router.push("/")
      return
    }
    if (href === "#resources") {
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
    <div
      className="preyt-landing-root"
      style={{
        background: "transparent",
        paddingTop: "10px",
        paddingBottom: "8px",
        position: "relative",
        zIndex: 45,
      }}
    >
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
      />
    </div>
  )
}
