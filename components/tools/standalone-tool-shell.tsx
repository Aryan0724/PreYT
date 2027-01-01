"use client"

import React, { useEffect, useState } from "react"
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
import { AuthModal, type AuthModalTrigger } from "@/components/landing/preyt-home/AuthModal"
import { OPEN_AUTH_MODAL_EVENT, useSignedIn } from "@/lib/tools/usage-limit"
import { FREE } from "@/lib/plans"
import { trackFunnelOnce } from "@/lib/analytics/events"

interface StandaloneToolShellProps {
  badge: string
  title: string
  accentTitle: string
  description: string
  compact?: boolean
  /** Title checker pages are unlimited and require no signup, so do not show the 3-check cap. */
  noCheckLimit?: boolean
  toolAboveFold?: React.ReactNode
  children: React.ReactNode
}

export function StandaloneToolShell({
  badge,
  title,
  accentTitle,
  description,
  compact = false,
  noCheckLimit = false,
  toolAboveFold,
  children,
}: StandaloneToolShellProps) {
  const router = useRouter()
  const pathname = usePathname() || "/"
  const isSignedIn = useSignedIn()
  const [authOpen, setAuthOpen] = useState(false)
  const [authTrigger, setAuthTrigger] = useState<AuthModalTrigger>("nav")

  useEffect(() => {
    trackFunnelOnce(`tool_view:${pathname}`, "tool_view", { tool: pathname })
  }, [pathname])

  useEffect(() => {
    const onOpenModal = (e: Event) => {
      const detail = (e as CustomEvent<{ trigger?: AuthModalTrigger }>).detail
      setAuthTrigger(detail?.trigger || "limit")
      setAuthOpen(true)
    }
    window.addEventListener(OPEN_AUTH_MODAL_EVENT, onOpenModal)
    return () => window.removeEventListener(OPEN_AUTH_MODAL_EVENT, onOpenModal)
  }, [])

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

  function handleOpenAuth(trigger: AuthModalTrigger = "nav") {
    if (isSignedIn) {
      router.push("/dashboard")
      return
    }
    setAuthTrigger(trigger)
    setAuthOpen(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#111827]">
      <div className="preyt-landing-root">
        <section
          className="hero"
          style={{
            minHeight: "auto",
            paddingBottom: compact ? "20px" : "56px",
          }}
        >
          <Header
            activeView="home"
            onNavigate={handleNavigate}
            onOpenAuth={() => handleOpenAuth("nav")}
          />

          <div
            className="hero-copy"
            style={{
              marginTop: compact ? "20px" : "48px",
              paddingBottom: compact ? "4px" : "8px",
            }}
          >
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
              <span>{noCheckLimit ? "FREE · NO SIGNUP" : `${FREE.noLoginChecks} FREE CHECKS`}</span>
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
            {toolAboveFold && (
              <div style={{ maxWidth: "680px", width: "100%", margin: "22px auto 0", textAlign: "left" }}>
                {toolAboveFold}
              </div>
            )}
          </div>

          <BlackHole />
        </section>
      </div>

      <main className={`relative z-10 flex-1 bg-[#F6F8FB] border-t border-[#EAEFF4] ${compact ? "py-5 sm:py-6" : "py-10 sm:py-12"} px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>

      <div className="preyt-landing-root">
        <div className="cream-footer-shell" style={{ paddingTop: "32px" }}>
          <Footer onOpenAuth={() => handleOpenAuth("cta")} onNavigate={handleNavigate} />
        </div>
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          trigger={authTrigger}
          redirectPath={pathname}
          context={`tool:${pathname}`}
        />
      </div>
    </div>
  )
}
