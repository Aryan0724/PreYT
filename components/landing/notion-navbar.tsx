"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Menu,
  X,
  FileCheck2,
  Smartphone,
  TrendingUp,
  ArrowRight,
  Sparkles
} from "lucide-react"

export function NotionNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 bg-white/95 backdrop-blur-md ${
        scrolled ? "border-b border-[#E8E7E4] shadow-[0_1px_3px_rgba(0,0,0,0.03)]" : "border-b border-[#EFEFEF]"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between">
        
        {/* Brand Mark */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group" aria-label="PreYT Home">
            <Image
              src="/preyt-logo-light.png"
              alt="PreYT"
              width={112}
              height={32}
              className="h-7 w-auto object-contain"
              priority
              unoptimized
            />
          </Link>

          {/* Desktop Nav Tabs — Focused Only on What's Important */}
          <nav className="hidden md:flex items-center gap-1 text-[13.5px] font-medium text-[#2F3437]">
            <Link
              href="/dashboard/analyze"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] hover:text-[#111111] transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-[#787774]" />
              <span>Audit Tool</span>
            </Link>

            <Link
              href="/tools/youtube-feed-preview"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] hover:text-[#111111] transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#787774]" />
              <span>Feed Simulator</span>
            </Link>

            <Link
              href="/dashboard/discover"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] hover:text-[#111111] transition-colors"
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#787774]" />
              <span>Outliers</span>
            </Link>

            <Link
              href="/pricing"
              className="px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] hover:text-[#111111] transition-colors"
            >
              Pricing
            </Link>
          </nav>
        </div>

        {/* Right CTA / Auth: Skip to Dashboard is primary */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-[13.5px] font-medium text-[#2F3437] hover:text-black hover:bg-[#F0EFEA] px-3 py-1.5 rounded-md transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/dashboard/analyze"
            className="text-[13px] font-semibold text-white bg-[#050505] hover:bg-[#262626] active:scale-[0.98] px-3.5 py-1.5 rounded-lg transition-all shadow-[0_1px_2px_rgba(0,0,0,0.08)] flex items-center gap-1.5 group"
          >
            <span>Skip to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-md text-[#2F3437] hover:bg-[#F0EFEA] transition-colors"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E7E4] bg-white px-4 py-4 space-y-2 animate-in fade-in duration-150">
          <Link
            href="/dashboard/analyze"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
          >
            <FileCheck2 className="w-4 h-4 text-[#787774]" />
            <span>Audit Tool</span>
          </Link>

          <Link
            href="/tools/youtube-feed-preview"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
          >
            <Smartphone className="w-4 h-4 text-[#787774]" />
            <span>Feed Simulator</span>
          </Link>

          <Link
            href="/dashboard/discover"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
          >
            <TrendingUp className="w-4 h-4 text-[#787774]" />
            <span>Outliers</span>
          </Link>

          <Link
            href="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
          >
            Pricing
          </Link>

          <div className="pt-3 border-t border-[#E8E7E4] flex flex-col gap-2">
            <Link
              href="/dashboard/analyze"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 text-sm font-semibold text-white bg-[#050505] rounded-md hover:bg-[#262626] flex items-center justify-center gap-1.5"
            >
              <span>Skip to Dashboard</span>
              <ArrowRight className="w-4 h-4 text-neutral-400" />
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 text-sm font-medium text-[#2F3437] rounded-md hover:bg-[#F0EFEA]"
            >
              Log in
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
