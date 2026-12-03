"use client"

import React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import "@/components/landing/preyt-home/styles/landing-base.css"
import "@/components/landing/preyt-home/styles/sections.css"
import "@/components/landing/preyt-home/styles/dashboard-light.css"
import "@/components/landing/preyt-home/styles/final-polish.css"
import { Header } from "@/components/landing/preyt-home/Header"
import { Footer } from "@/components/landing/preyt-home/Footer"
import { BlackHole } from "@/components/landing/preyt-home/BlackHole"
import { FREE } from "@/lib/plans"

interface StandaloneToolShellProps {
  badge: string
  title: string
  accentTitle: string
  description: string
  children: React.ReactNode
}

export function StandaloneToolShell({
  badge,
  title,
  accentTitle,
  description,
  children,
}: StandaloneToolShellProps) {
  const router = useRouter()
  const pathname = usePathname() || "/"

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
    router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#111827]">
      {/* New PreYT Homepage Hero Chrome (Warm Cream + Floating Dark Pill Navbar + Subtle Solar Arc) */}
      <div className="preyt-landing-root">
        <section
          className="hero"
          style={{
            minHeight: "auto",
            paddingBottom: "56px",
          }}
        >
          <Header
            activeView="home"
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />

          <div className="hero-copy" style={{ marginTop: "48px", paddingBottom: "8px" }}>
            <div style={{ marginBottom: "18px" }}>
              <Link
                href="/blog"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  color: "#5c574f",
                  padding: "5px 12px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.72)",
                  border: "1px solid #e6e0d4",
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Creator Blog</span>
              </Link>
            </div>

            <div className="eyebrow">
              <span>{FREE.noLoginChecks} FREE CHECKS</span>
              {badge}
            </div>

            <h1 style={{ fontSize: "clamp(34px, 4.6vw, 56px)", maxWidth: "780px" }}>
              {title} <span style={{ color: "#e5381b" }}>{accentTitle}</span>
            </h1>

            <p
              style={{
                maxWidth: "600px",
                margin: "16px auto 0",
                fontSize: "15.5px",
                lineHeight: 1.55,
                color: "#5b564e",
                fontWeight: 500,
              }}
            >
              {description}
            </p>
          </div>

          <BlackHole />
        </section>
      </div>

      {/* Clean Studio Workbench Section (Matches PreYT Studio & Dashboard Design) */}
      <main className="relative z-10 flex-1 bg-[#F6F8FB] border-t border-[#EAEFF4] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>

      {/* New PreYT Cream Footer */}
      <div className="preyt-landing-root">
        <div className="cream-footer-shell" style={{ paddingTop: "32px" }}>
          <Footer onOpenAuth={handleOpenAuth} onNavigate={handleNavigate} />
        </div>
      </div>
    </div>
  )
}
