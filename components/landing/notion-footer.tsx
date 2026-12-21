"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { Youtube, Instagram } from "lucide-react"

export function NotionFooter() {
  return (
    <footer className="bg-white border-t border-[#E8E7E4] pt-16 pb-12 text-[#191919]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="col-span-2 space-y-3">
            <Link href="/" className="inline-block">
              <Image
                src="/preyt-logo-light.png"
                alt="PreYT"
                width={112}
                height={32}
                className="h-7 w-auto object-contain"
                unoptimized
              />
            </Link>
            <p className="text-xs text-[#787774] max-w-xs leading-relaxed">
              The connected packaging workspace for YouTube creators, editors, and digital media teams.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.youtube.com/channel/UCbVJJmTga7lv-ZdjDDXf4Zg"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PreYT on YouTube"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E8E7E4] text-xs font-medium text-[#5A5A5A] hover:text-black hover:border-[#CFCBC4] transition-colors"
              >
                <Youtube className="w-3.5 h-3.5 text-red-600" />
                <span>YouTube</span>
              </a>
              <a
                href="https://www.instagram.com/pre_youtube/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PreYT on Instagram"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E8E7E4] text-xs font-medium text-[#5A5A5A] hover:text-black hover:border-[#CFCBC4] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-pink-600" />
                <span>Instagram</span>
              </a>
            </div>
            <div className="pt-2 text-[11px] text-[#999999]">
              © {new Date().getFullYear()} PreYT · Integral Groups. All rights reserved.
            </div>
          </div>

          {/* Column: Product */}
          <div>
            <h4 className="text-xs font-semibold text-[#191919] uppercase tracking-wider mb-3">
              Product
            </h4>
            <ul className="space-y-2 text-xs text-[#5A5A5A]">
              <li>
                <Link href="/#audit" className="hover:text-black transition-colors">
                  Packaging Audit
                </Link>
              </li>
              <li>
                <Link href="/tools/youtube-feed-preview" className="hover:text-black transition-colors">
                  Feed Simulator
                </Link>
              </li>
              <li>
                <Link href="/#synergy" className="hover:text-black transition-colors">
                  Synergy Radar
                </Link>
              </li>
              <li>
                <Link href="/#outliers" className="hover:text-black transition-colors">
                  Outlier Database
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-black transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Column: Solutions */}
          <div>
            <h4 className="text-xs font-semibold text-[#191919] uppercase tracking-wider mb-3">
              Solutions
            </h4>
            <ul className="space-y-2 text-xs text-[#5A5A5A]">
              <li>
                <Link href="/creators" className="hover:text-black transition-colors">
                  For Creators
                </Link>
              </li>
              <li>
                <Link href="/agencies" className="hover:text-black transition-colors">
                  For Agencies
                </Link>
              </li>
              <li>
                <Link href="/youtube-packaging/faceless-documentary" className="hover:text-black transition-colors">
                  Faceless Niches
                </Link>
              </li>
              <li>
                <Link href="/youtube-packaging/gaming-esports" className="hover:text-black transition-colors">
                  Gaming Channels
                </Link>
              </li>
            </ul>
          </div>

          {/* Column: Resources & Legal */}
          <div>
            <h4 className="text-xs font-semibold text-[#191919] uppercase tracking-wider mb-3">
              Resources
            </h4>
            <ul className="space-y-2 text-xs text-[#5A5A5A]">
              <li>
                <Link href="/blog" className="hover:text-black transition-colors">
                  Blog &amp; Research
                </Link>
              </li>
              <li>
                <Link href="/help-center" className="hover:text-black transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/roadmap" className="hover:text-black transition-colors">
                  Roadmap
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-black transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-black transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Line */}
        <div className="pt-6 border-t border-[#EFEFEF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#999999]">
          <p>Operates strictly in compliance with YouTube Data API Services Terms of Service.</p>
          <div className="flex gap-4">
            <Link href="/legal/youtube-api-compliance" className="hover:text-black transition-colors">
              API Compliance
            </Link>
            <Link href="/legal/cookies" className="hover:text-black transition-colors">
              Cookies
            </Link>
            <Link href="/contact" className="hover:text-black transition-colors">
              Contact
            </Link>
          </div>
        </div>

      </div>
    </footer>
  )
}
