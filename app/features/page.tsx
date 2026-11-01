import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { PageTransition } from "@/components/global/page-transition"
import { BreadcrumbSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Flame,
  Smartphone,
  Layers,
  ShieldCheck,
  Eye,
  BarChart3,
  Target,
  TrendingUp,
  GitCompare,
  FileText,
  Sliders,
  Palette,
  Play,
  Check,
  Zap,
  AlertCircle,
  HelpCircle,
  Clock,
  ChevronRight
} from "lucide-react"

export const metadata: Metadata = {
  title: "Features — YouTube Packaging, Thumbnail & Retention Intelligence | PreYT",
  description:
    "Explore PreYT's complete feature suite: Pre-upload packaging predictor, live mobile feed simulator, thumbnail-to-transcript retention audit, and 10x niche outliers.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/features",
  },
  openGraph: {
    title: "PreYT Features — YouTube Content Packaging & Retention Intelligence",
    description:
      "Audit thumbnail contrast, test mobile cutoffs, verify script delivery, and predict CTR before you film.",
    url: "https://preyt.integralgroups.in/features",
    siteName: "PreYT",
    images: [
      {
        url: "https://preyt.integralgroups.in/og-image.png",
        width: 1200,
        height: 630,
        alt: "PreYT Platform Features",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT Features — YouTube Content Packaging & Retention Intelligence",
    description:
      "Audit thumbnail contrast, test mobile cutoffs, verify script delivery, and predict CTR before you film.",
  },
}

export default function FeaturesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PreYT Creator Intelligence Suite",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Packaging Performance Predictor",
      "Live YouTube Mobile Feed Simulator",
      "Thumbnail-to-Transcript Retention Audit",
      "Niche Outlier Detection",
      "Creator Radar Topic Momentum",
      "Side-by-Side A/B Variant Testing",
      "OpenCV Technical Vision Telemetry"
    ],
  }

  return (
    <PageTransition>
      <SoftwareAppSchema />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Features", url: "/features" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-white text-neutral-900 selection:bg-red-500/10 selection:text-red-600">
        <Navbar variant="light" />

        {/* HERO SECTION */}
        <section className="relative pt-16 sm:pt-24 pb-16 sm:pb-20 border-b border-neutral-200 overflow-hidden bg-gradient-to-b from-neutral-50/80 via-white to-white">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000005_1px,transparent_1px),linear-gradient(to_bottom,#00000005_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-red-500/5 blur-[120px] rounded-full pointer-events-none" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-semibold uppercase tracking-wider border border-red-200 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-red-600" />
              <span>Complete Pre-Upload Intelligence Suite</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-neutral-950 tracking-tight max-w-4xl mx-auto leading-[1.12]">
              Engineered for YouTube glanceability, <br className="hidden sm:inline" />
              <span className="text-red-600">before you spend 40 hours filming.</span>
            </h1>

            <p className="text-sm sm:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed">
              Legacy tools report what failed last month. PreYT verifies your title cutoffs, thumbnail contrast, transcript promise, and viral outlier ratios before you press record.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/dashboard/analyze"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg shadow-red-600/20 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Audit a Video Package Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/tools/youtube-feed-preview"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-neutral-50 text-neutral-900 font-bold text-sm border border-neutral-300 inline-flex items-center justify-center gap-2 transition-colors shadow-2xs cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-neutral-600" />
                <span>Test Live Mobile Feed Simulator</span>
              </Link>
            </div>

            {/* Quick Metrics & Reliability Ticker */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-y-3 gap-x-6 text-xs text-neutral-500 font-mono">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>OpenCV Pixel Contrast Telemetry</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Thumbnail-to-Transcript 30s Retention Shield</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>10x Niche Outlier Detection</span>
              </span>
            </div>
          </div>
        </section>

        {/* QUICK NAVIGATION JUMP BAR */}
        <section className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-neutral-200 py-3 shadow-2xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 font-mono shrink-0 mr-1 hidden sm:inline">
                Jump To:
              </span>
              {[
                { label: "Predictor", href: "#predictor" },
                { label: "Transcript Audit", href: "#transcript-audit" },
                { label: "Feed Simulator", href: "#feed-simulator" },
                { label: "Niche Outliers", href: "#niche-outliers" },
                { label: "Creator Radar", href: "#creator-radar" },
                { label: "A/B Testing", href: "#ab-testing" },
                { label: "Technical Forensics", href: "#forensics" },
                { label: "Feature Matrix", href: "#comparison" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 transition-colors shrink-0"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURE 1: PACKAGING PERFORMANCE PREDICTOR */}
        <section id="predictor" className="py-20 sm:py-24 border-b border-neutral-200 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Copy */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>01 / Pre-Upload Decision Studio</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  Package Potential Score &amp; Predicted CTR Range
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  Upload your draft thumbnail and title before you render. PreYT evaluates your package against thousands of verified niche benchmarks, computing an objective 0–100 score, tier ranking (S/A/B/C), and expected impressions-to-click conversion range.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Packaging Triad Verification</h4>
                      <p className="text-xs text-neutral-500">Evaluates Topic Demand, Title Framing, and Thumbnail Stop Power simultaneously.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Primary Bottleneck Identification</h4>
                      <p className="text-xs text-neutral-500">Pinpoints whether mobile font size, dark-mode blend, or generic title wording is hurting your CTR.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">High-Converting Action Angles</h4>
                      <p className="text-xs text-neutral-500">Delivers 3 alternative title and visual hooks engineered for higher glanceability.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/dashboard/analyze"
                    className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700 hover:underline"
                  >
                    <span>Try the Packaging Predictor now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Realistic UI Visual Preview */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                  {/* Top Score Row */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 font-mono">
                        Package Potential Score
                      </span>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-4xl sm:text-5xl font-black text-neutral-950 font-mono tracking-tight">
                          84
                        </span>
                        <span className="text-xl font-bold text-neutral-400 font-mono">/ 100</span>
                        <span className="ml-2 px-2.5 py-0.5 rounded-md font-mono text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Tier A
                        </span>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Good to Go</span>
                    </div>
                  </div>

                  {/* Predicted CTR */}
                  <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 font-mono">
                      Executive Summary &amp; Expected CTR Range
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-neutral-900 leading-relaxed">
                      PreYT Packaging Intelligence evaluated your video title and thumbnail. Predicted CTR is <span className="text-red-600 font-bold">8.4% – 11.2%</span> on home browse feeds.
                    </p>
                  </div>

                  {/* Triad Status Badges */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-white border border-neutral-200 text-center space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-400 block font-mono">Topic Demand</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block">
                        Verified
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-neutral-200 text-center space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-400 block font-mono">Title Framing</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block">
                        Strong
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-neutral-200 text-center space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-400 block font-mono">Thumbnail Stop</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-block">
                        Moderate
                      </span>
                    </div>
                  </div>

                  {/* Diagnostic Angle */}
                  <div className="p-4 rounded-xl border border-neutral-200 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                      <Sparkles className="w-3.5 h-3.5 text-red-600" />
                      <span>Recommended Title Angle</span>
                    </div>
                    <p className="text-neutral-600 font-mono text-[11px] bg-neutral-100 p-2.5 rounded-lg border">
                      "Why 90% of Tech Products Fail in Week 1 (And How to Fix It)"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE 2: THUMBNAIL-TO-TRANSCRIPT PROMISE AUDIT (RETENTION SHIELD) */}
        <section id="transcript-audit" className="py-20 sm:py-24 border-b border-neutral-200 bg-neutral-50/60 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Realistic UI Visual Preview */}
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-900">Thumbnail-to-Transcript Promise Audit</h4>
                        <span className="text-[11px] text-neutral-400 font-mono">30-Second Hook Alignment Test</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Low Bounce Risk</span>
                    </span>
                  </div>

                  {/* Retention Score Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono">Hook Alignment</span>
                      <span className="text-lg font-black font-mono text-neutral-900 block">88 / 100</span>
                      <span className="text-[10px] text-emerald-600 font-medium">Strong Premise</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono">30s Bounce Risk</span>
                      <span className="text-lg font-black font-mono text-emerald-600 block">LOW</span>
                      <span className="text-[10px] text-neutral-500">&lt; 15% estimated drop</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1 col-span-2 sm:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono">Intro Delivery</span>
                      <span className="text-lg font-black font-mono text-neutral-900 block">24s</span>
                      <span className="text-[10px] text-neutral-500">Quick payoff</span>
                    </div>
                  </div>

                  {/* Keyword Delivery Chips */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 font-mono block">
                      Matched Hook Keywords in Opening 60 Seconds
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Containerized", "Production", "Docker", "DevOps", "Failure", "Kubernetes"].map((word) => (
                        <span key={word} className="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-red-50 text-red-700 border border-red-200">
                          ✓ {word}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hook Delivery Advice */}
                  <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs space-y-1">
                    <span className="font-bold text-emerald-900 block">Auditor Verification Note:</span>
                    <p className="text-emerald-800 leading-relaxed">
                      Your opening sentence immediately addresses the thumbnail premise. Viewers feel validated within the first 10 seconds, eliminating early bounce.
                    </p>
                  </div>
                </div>
              </div>

              {/* Copy */}
              <div className="lg:col-span-5 space-y-6 order-1 lg:order-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>02 / Retention Hook Shield</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  Stop 30-Second Bounces Before They Kill Your Video
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  Most tools ignore the biggest CTR trap: a high click-through rate followed by an immediate 15-second viewer drop-off causes YouTube to strangle your impressions. PreYT scans your video opening script or spoken hook to guarantee it delivers on the thumbnail promise.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Promise-to-Script Cross-Audit</h4>
                      <p className="text-xs text-neutral-500">Extracts curiosity anchors from the thumbnail and checks if they are paid off in the intro.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">30-Second Drop Risk Rating</h4>
                      <p className="text-xs text-neutral-500">Flags slow intros, generic greetings, and rambling openers before filming begins.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/dashboard/analyze"
                    className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700 hover:underline"
                  >
                    <span>Test your opening script hook</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE 3: LIVE YOUTUBE FEED SIMULATOR */}
        <section id="feed-simulator" className="py-20 sm:py-24 border-b border-neutral-200 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Copy */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>03 / Mobile Feed Simulator</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  Simulate Real YouTube Mobile Feeds Before Uploading
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  Over 78% of YouTube impressions occur on smartphones. PreYT renders your draft thumbnail and title inside an accurate #0F0F0F YouTube dark mode feed simulator with realistic timestamp badges (14:28), phone notch safe zones, and competitor contrast neighbors.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Timestamp Safe-Zone Overlay</h4>
                      <p className="text-xs text-neutral-500">Ensure the bottom-right duration badge never covers your punchline or focal faces.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Mobile Title Cutoff Warning</h4>
                      <p className="text-xs text-neutral-500">Preview where smartphone screens truncate titles with ellipsis (...) at 48–60 characters.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Dark Mode Contrast Check</h4>
                      <p className="text-xs text-neutral-500">Verify your edges and focal subjects don't vanish into YouTube's true black canvas.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/tools/youtube-feed-preview"
                    className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700 hover:underline"
                  >
                    <span>Launch the Free Mobile Feed Simulator</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Realistic Simulated Feed Preview */}
              <div className="lg:col-span-7">
                <div className="max-w-md mx-auto rounded-3xl border-4 border-neutral-800 bg-[#0F0F0F] p-4 text-white shadow-xl space-y-4">
                  {/* Phone Header Bar */}
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 px-2 pb-2 border-b border-neutral-800 font-mono">
                    <span>9:41</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-neutral-600" />
                      <span>5G 100%</span>
                    </div>
                  </div>

                  {/* Simulated YouTube Video Card */}
                  <div className="space-y-3">
                    {/* Thumbnail Box */}
                    <div className="relative aspect-video rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden flex items-center justify-center">
                      <div className="absolute inset-0 bg-gradient-to-tr from-red-950/40 via-neutral-900 to-neutral-800 flex items-center justify-center text-center p-4">
                        <span className="text-sm font-black text-white/90 uppercase tracking-wider">
                          Containerized Production Hook
                        </span>
                      </div>
                      {/* Live 14:28 duration badge */}
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono font-bold text-white">
                        14:28
                      </span>
                    </div>

                    {/* Channel Metadata Row */}
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        YT
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-white leading-tight line-clamp-2">
                          From Local Development to Production: Why Most Deployments Fail
                        </h4>
                        <p className="text-[11px] text-neutral-400 font-mono">
                          PreYT Verified Creator · 142K views · 3 days ago
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Simulator Controls */}
                  <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Check className="w-3 h-3" /> Duration overlay safe
                    </span>
                    <span>375px mobile viewport</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE 4: NICHE OUTLIER INTELLIGENCE */}
        <section id="niche-outliers" className="py-20 sm:py-24 border-b border-neutral-200 bg-neutral-50/60 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Realistic Outlier Card Display */}
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4 text-orange-600" />
                      <h4 className="text-sm font-bold text-neutral-900">Viral Niche Outliers (3x–10x Multipliers)</h4>
                    </div>
                    <span className="text-xs font-mono text-neutral-400">Tech &amp; AI Niche</span>
                  </div>

                  {/* Outlier Sample Cards */}
                  {[
                    {
                      ratio: "8.4x",
                      views: "184,000",
                      baseline: "22,000",
                      title: "I Replaced My Entire Workflow With Local AI Models",
                      channel: "Tech Architecture Labs"
                    },
                    {
                      ratio: "5.2x",
                      views: "92,000",
                      baseline: "17,500",
                      title: "The $0 Cloud Architecture Powering My SaaS in 2026",
                      channel: "Cloud Engineering HQ"
                    }
                  ].map((v, i) => (
                    <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 hover:bg-neutral-50 transition-colors flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-neutral-400">{v.channel}</span>
                        <h5 className="text-xs font-bold text-neutral-900 line-clamp-1">{v.title}</h5>
                        <p className="text-[11px] text-neutral-500 font-mono">
                          {v.views} views vs {v.baseline} baseline
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-black font-mono bg-orange-100 text-orange-800 border border-orange-200">
                          {v.ratio} Outlier
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-800">
                    💡 An <strong>Outlier Ratio &ge; 3.0x</strong> indicates packaging that broke through channel authority and captured massive non-subscriber browse traffic.
                  </div>
                </div>
              </div>

              {/* Copy */}
              <div className="lg:col-span-5 space-y-6 order-1 lg:order-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-mono font-bold uppercase tracking-wider border border-orange-200">
                  <Flame className="w-3.5 h-3.5" />
                  <span>04 / Outlier Intelligence</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  Reverse-Engineer Breakthroughs in Your Niche
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  Never guess what viewers want to click. PreYT monitors your category for videos that dramatically outperformed their creator's historical average. Discover the exact title formulas and thumbnail concepts winning right now.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Channel Baseline Normalization</h4>
                      <p className="text-xs text-neutral-500">Differentiates true viral packaging from channels that get 100k views merely from subscriber size.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Cross-Niche Formula Extraction</h4>
                      <p className="text-xs text-neutral-500">Filter by Finance, Tech, Gaming, Fitness, Cooking, or AI to find proven concept formats.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/dashboard/niche"
                    className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-700 hover:underline"
                  >
                    <span>Explore Niche Outliers</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE 5: CREATOR RADAR & TOPIC MOMENTUM */}
        <section id="creator-radar" className="py-20 sm:py-24 border-b border-neutral-200 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Copy */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>05 / Search Momentum Radar</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  Catch Surging Waves Before They Peak
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  Real-time Google Trends and YouTube search velocity combined with content gap analysis. Spot emerging questions with accelerating viewer interest before your competitors saturate the search results.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">7-Day Velocity Tracking</h4>
                      <p className="text-xs text-neutral-500">Identifies queries growing +50% week-over-week rather than flat evergreen topics.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Regional Calibration</h4>
                      <p className="text-xs text-neutral-500">Filter trend velocity by United States, India, United Kingdom, Canada, or global audiences.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/dashboard/radar"
                    className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700 hover:underline"
                  >
                    <span>Open Creator Radar</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Realistic Radar Mockup */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                    <span className="text-xs font-bold text-neutral-900">Surging Category Trends</span>
                    <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Live Velocity Active
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { topic: "Local LLM Fine-Tuning", velocity: "+148%", volume: "84K/mo", competition: "Low" },
                      { topic: "Containerized Microservices on Mac", velocity: "+94%", volume: "42K/mo", competition: "Low" },
                      { topic: "Next.js 16 Production Deployments", velocity: "+62%", volume: "56K/mo", competition: "Medium" },
                    ].map((t, i) => (
                      <div key={i} className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/50 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-neutral-900 block">{t.topic}</span>
                          <span className="text-[11px] text-neutral-500 font-mono">{t.volume} searches · {t.competition} comp</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 font-mono bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                          {t.velocity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE 6: A/B VARIANT FEED SPLIT TESTER */}
        <section id="ab-testing" className="py-20 sm:py-24 border-b border-neutral-200 bg-neutral-50/60 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Variant Comparison Display */}
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                    <span className="text-xs font-bold text-neutral-900">Side-by-Side Variant Comparison</span>
                    <span className="text-xs font-mono font-bold text-red-600">Variant A Wins (+26% Lift)</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Variant A */}
                    <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/30 space-y-2 relative">
                      <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded bg-emerald-600 text-white font-mono text-[10px] font-bold">
                        WINNER
                      </span>
                      <div className="aspect-video rounded-lg bg-neutral-900 flex items-center justify-center text-white text-[11px] font-bold p-2 text-center">
                        High-Contrast Face + Dark Slate Background
                      </div>
                      <span className="text-xs font-bold text-neutral-900 block">Score: 88 / 100</span>
                      <p className="text-[11px] text-neutral-600 font-mono">Superior glanceability &amp; subject edge separation.</p>
                    </div>

                    {/* Variant B */}
                    <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-2">
                      <span className="text-[10px] font-bold text-neutral-400 block font-mono">VARIANT B</span>
                      <div className="aspect-video rounded-lg bg-neutral-800 flex items-center justify-center text-white/70 text-[11px] p-2 text-center">
                        Multiple Subjects + Crowded Text
                      </div>
                      <span className="text-xs font-bold text-neutral-500 block">Score: 68 / 100</span>
                      <p className="text-[11px] text-neutral-400 font-mono">Fails 150px mobile downscale readability.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Copy */}
              <div className="lg:col-span-5 space-y-6 order-1 lg:order-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>06 / Pre-Publish A/B Lab</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  A/B Test Up to 4 Variants Before You Publish
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  YouTube's native Test &amp; Compare forces you to publish live and wait weeks for statistically noisy data. PreYT compares your thumbnail and title variations in seconds, predicting the highest-probability winner before a single subscriber sees it.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Side-by-Side Relative Lift</h4>
                      <p className="text-xs text-neutral-500">Know exactly how much higher Variant A scores compared to Variant B.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Zero Channel Impact</h4>
                      <p className="text-xs text-neutral-500">Test radical, experimental packaging without risking live channel impressions.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/dashboard/analyze"
                    className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700 hover:underline"
                  >
                    <span>Compare thumbnail variants</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE 7: TECHNICAL FORENSICS & OPENCV VISION */}
        <section id="forensics" className="py-20 sm:py-24 border-b border-neutral-200 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Copy */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                  <Eye className="w-3.5 h-3.5" />
                  <span>07 / Computer Vision Forensics</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight leading-tight">
                  Verified Pixel Measurements, Not Subjective AI Fluff
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  PreYT doesn't give you generic advice like "make it brighter". We run OpenCV computer vision telemetry directly on your image buffer to verify exact luminance, WCAG 2.1 subject contrast ratios, mobile downscale legibility, and dominant color swatches.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">WCAG 2.1 Contrast Ratio Verification</h4>
                      <p className="text-xs text-neutral-500">Requires &ge; 4.5:1 ratio between subject and background for strong feed isolation.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-900">Mobile 150px Downscale Blur Test</h4>
                      <p className="text-xs text-neutral-500">Simulates phone scrolling speed to verify your focal hook is clear in under 0.4 seconds.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Forensics Cards Grid */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-1 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono block">Luminance</span>
                    <span className="text-base font-black text-neutral-900 font-mono">136 / 255</span>
                    <p className="text-[10px] text-emerald-600 font-medium">Dark-mode balanced</p>
                  </div>
                  <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-1 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono block">WCAG Contrast</span>
                    <span className="text-base font-black text-neutral-900 font-mono">5.8 : 1</span>
                    <p className="text-[10px] text-emerald-600 font-medium">✓ Strong separation</p>
                  </div>
                  <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-1 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono block">P3 Saturation</span>
                    <span className="text-base font-black text-neutral-900 font-mono">68%</span>
                    <p className="text-[10px] text-neutral-500">Thumb-stop pop</p>
                  </div>
                  <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-1 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono block">Mobile Downscale</span>
                    <span className="text-base font-black text-neutral-900 font-mono">88 / 100</span>
                    <p className="text-[10px] text-emerald-600 font-medium">Sharp at 150px</p>
                  </div>
                  <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-1 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono block">Timestamp Safety</span>
                    <span className="text-base font-black text-neutral-900 font-mono">95% Safe</span>
                    <p className="text-[10px] text-emerald-600 font-medium">No badge overlap</p>
                  </div>
                  <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-1 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono block">Face/Hero Count</span>
                    <span className="text-base font-black text-neutral-900 font-mono">1 Focal Face</span>
                    <p className="text-[10px] text-neutral-500">Gaze anchor active</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* COMPARISON MATRIX SECTION */}
        <section id="comparison" className="py-20 sm:py-24 border-b border-neutral-200 bg-neutral-50/70 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider">
                Capability Breakdown
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight">
                Why PreYT Beats Legacy YouTube Tools
              </h2>
              <p className="text-sm text-neutral-600">
                Legacy software relies on 2017 keyword tags and post-upload autopsy reports. PreYT audits packaging glanceability before you publish.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-2xs">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/80 font-mono text-[11px] text-neutral-500 uppercase">
                    <th className="py-4 px-6">Capability</th>
                    <th className="py-4 px-6 text-red-600 font-bold bg-red-50/50">PreYT Intelligence</th>
                    <th className="py-4 px-6">vidIQ / TubeBuddy</th>
                    <th className="py-4 px-6">1of10</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-sans">
                  {[
                    { cap: "Pre-Upload Packaging Performance Audit", preyt: true, vidiq: false, of10: false },
                    { cap: "Thumbnail-to-Transcript 30s Retention Shield", preyt: true, vidiq: false, of10: false },
                    { cap: "Live Mobile YouTube Feed Simulator with Safe Zones", preyt: true, vidiq: "Basic Preview", of10: false },
                    { cap: "OpenCV Pixel Contrast & Glanceability Calibration", preyt: true, vidiq: false, of10: false },
                    { cap: "Viral Niche Outlier Multipliers (3x–10x)", preyt: true, vidiq: false, of10: true },
                    { cap: "Search Velocity Momentum Radar", preyt: true, vidiq: "Keyword Only", of10: false },
                    { cap: "Private Channel Disclosures Required to Audit", preyt: "Zero (Privacy First)", vidiq: "Full Channel Access", of10: "No" },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="py-3.5 px-6 font-semibold text-neutral-900">{row.cap}</td>
                      <td className="py-3.5 px-6 font-bold text-red-600 bg-red-50/20">
                        {typeof row.preyt === "boolean" ? (row.preyt ? "✓ Included" : "—") : row.preyt}
                      </td>
                      <td className="py-3.5 px-6 text-neutral-500">
                        {typeof row.vidiq === "boolean" ? (row.vidiq ? "✓ Included" : "—") : row.vidiq}
                      </td>
                      <td className="py-3.5 px-6 text-neutral-500">
                        {typeof row.of10 === "boolean" ? (row.of10 ? "✓ Included" : "—") : row.of10}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* WORKFLOW: 3 STEPS TO VIRAL PACKAGING */}
        <section className="py-20 sm:py-24 border-b border-neutral-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-mono font-bold text-red-600 uppercase tracking-wider">
                Seamless Creator Workflow
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-neutral-950 tracking-tight">
                How Top Creators Use PreYT in 3 Steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 rounded-2xl border border-neutral-200 bg-white space-y-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-mono font-bold text-sm">
                  01
                </div>
                <h3 className="text-base font-bold text-neutral-900">Discover Surging Topics</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Use Creator Radar and Niche Outliers to find proven concepts breaking channel view baselines before you film.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-neutral-200 bg-white space-y-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-mono font-bold text-sm">
                  02
                </div>
                <h3 className="text-base font-bold text-neutral-900">Audit &amp; Simulate Packaging</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Upload your draft title and thumbnail to test mobile glanceability, dark-mode pop, and 14:28 timestamp clearance.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-neutral-200 bg-white space-y-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-mono font-bold text-sm">
                  03
                </div>
                <h3 className="text-base font-bold text-neutral-900">Verify 30s Hook Delivery</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Paste your opening script. Verify your hook immediately delivers on the thumbnail visual promise to eliminate early drop-off.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CALL TO ACTION BANNER */}
        <section className="py-20 bg-neutral-950 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to eliminate video packaging anxiety?
            </h2>
            <p className="text-sm sm:text-base text-neutral-400 max-w-xl mx-auto leading-relaxed">
              Join thousands of creators using PreYT to audit thumbnails, test mobile cutoffs, and maximize click-through rate before filming.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/dashboard/analyze"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-600/30 cursor-pointer"
              >
                <span>Audit a Video Package Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/roadmap"
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm border border-white/20 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Suggest a Feature / View Roadmap</span>
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </PageTransition>
  )
}
