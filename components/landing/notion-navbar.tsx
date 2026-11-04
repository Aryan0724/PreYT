"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ChevronDown,
  Menu,
  X,
  FileCheck2,
  Smartphone,
  Zap,
  TrendingUp,
  Sparkles,
  BookOpen,
  HelpCircle,
  Users,
  Building2,
  Tv,
  ArrowRight
} from "lucide-react"

export function NotionNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [activeDropdown, setActiveDropdown] = React.useState<string | null>(null)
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

          {/* Desktop Nav Tabs (Notion Structure: Product, Solutions, Resources, Pricing) */}
          <nav className="hidden md:flex items-center gap-1 text-[13.5px] font-medium text-[#2F3437]">
            
            {/* Product Dropdown Tab */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown("product")}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] transition-colors cursor-pointer ${
                  activeDropdown === "product" ? "bg-[#F0EFEA] text-[#111111]" : ""
                }`}
              >
                <span>Product</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#787774]" />
              </button>

              {activeDropdown === "product" && (
                <div className="absolute top-full left-0 mt-1 w-72 rounded-xl bg-white border border-[#E8E7E4] shadow-lg p-2.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <Link
                    href="/#audit"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <FileCheck2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Packaging Audit</div>
                      <div className="text-xs text-[#787774]">Pre-upload title &amp; thumbnail checks</div>
                    </div>
                  </Link>

                  <Link
                    href="/tools/youtube-feed-preview"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Feed Simulator</div>
                      <div className="text-xs text-[#787774]">Mobile cutoff &amp; dark mode test</div>
                    </div>
                  </Link>

                  <Link
                    href="/#synergy"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Synergy Radar</div>
                      <div className="text-xs text-[#787774]">Curiosity vs thumbnail alignment</div>
                    </div>
                  </Link>

                  <Link
                    href="/#outliers"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Outlier Engine</div>
                      <div className="text-xs text-[#787774]">Viral pattern discovery database</div>
                    </div>
                  </Link>

                  <Link
                    href="/#preyt-ai"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">PreYT AI</div>
                      <div className="text-xs text-[#787774]">Instant title &amp; hook variations</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Solutions Dropdown Tab */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown("solutions")}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] transition-colors cursor-pointer ${
                  activeDropdown === "solutions" ? "bg-[#F0EFEA] text-[#111111]" : ""
                }`}
              >
                <span>Solutions</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#787774]" />
              </button>

              {activeDropdown === "solutions" && (
                <div className="absolute top-full left-0 mt-1 w-68 rounded-xl bg-white border border-[#E8E7E4] shadow-lg p-2.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <Link
                    href="/creators"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">For Creators</div>
                      <div className="text-xs text-[#787774]">Solo YouTubers &amp; editors</div>
                    </div>
                  </Link>

                  <Link
                    href="/agencies"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">For Agencies</div>
                      <div className="text-xs text-[#787774]">Multi-channel packaging QA</div>
                    </div>
                  </Link>

                  <Link
                    href="/youtube-packaging/faceless-documentary"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Tv className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Faceless Channels</div>
                      <div className="text-xs text-[#787774]">Documentary &amp; essay niches</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Resources Dropdown Tab */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown("resources")}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] transition-colors cursor-pointer ${
                  activeDropdown === "resources" ? "bg-[#F0EFEA] text-[#111111]" : ""
                }`}
              >
                <span>Resources</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#787774]" />
              </button>

              {activeDropdown === "resources" && (
                <div className="absolute top-full left-0 mt-1 w-64 rounded-xl bg-white border border-[#E8E7E4] shadow-lg p-2.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <Link
                    href="/blog"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Blog &amp; Guides</div>
                      <div className="text-xs text-[#787774]">Packaging research &amp; teardowns</div>
                    </div>
                  </Link>

                  <Link
                    href="/help-center"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Help Center</div>
                      <div className="text-xs text-[#787774]">Docs, tutorials, and FAQs</div>
                    </div>
                  </Link>

                  <Link
                    href="/changelog"
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-[#F7F6F5] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F1F1EF] flex items-center justify-center shrink-0 text-[#191919]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#191919] group-hover:text-black">Changelog</div>
                      <div className="text-xs text-[#787774]">Latest feature releases</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Pricing Tab */}
            <Link
              href="/pricing"
              className="px-3 py-1.5 rounded-md hover:bg-[#F0EFEA] transition-colors"
            >
              Pricing
            </Link>
          </nav>
        </div>

        {/* Right CTA / Auth (Notion Style) */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-[13.5px] font-medium text-[#2F3437] hover:text-black hover:bg-[#F0EFEA] px-3 py-1.5 rounded-md transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup?intent=notion_nav"
            className="text-[13.5px] font-medium text-white bg-[#050505] hover:bg-[#262626] active:scale-[0.98] px-3.5 py-1.5 rounded-md transition-all shadow-[0_1px_2px_rgba(0,0,0,0.08)] flex items-center gap-1.5"
          >
            <span>Get PreYT free</span>
            <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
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
        <div className="md:hidden border-t border-[#E8E7E4] bg-white px-4 py-4 space-y-3 animate-in fade-in duration-150">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#787774] px-2 py-1">Product</div>
            <Link
              href="/#audit"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
            >
              Packaging Audit
            </Link>
            <Link
              href="/tools/youtube-feed-preview"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
            >
              Feed Simulator
            </Link>
            <Link
              href="/#synergy"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
            >
              Synergy Radar
            </Link>
            <Link
              href="/#outliers"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
            >
              Outlier Engine
            </Link>
          </div>

          <div className="pt-2 border-t border-[#E8E7E4] space-y-1">
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
            >
              Pricing
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-[#2F3437] hover:bg-[#F0EFEA]"
            >
              Resources &amp; Guides
            </Link>
          </div>

          <div className="pt-3 border-t border-[#E8E7E4] flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 text-sm font-medium text-[#2F3437] rounded-md hover:bg-[#F0EFEA]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 text-sm font-medium text-white bg-[#050505] rounded-md hover:bg-[#262626]"
            >
              Get PreYT free
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
