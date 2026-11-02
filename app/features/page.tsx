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
  ChevronRight,
  Maximize2,
  Cpu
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

      <div className="landing-page-container">
        {/* Signature Terms.so Non-Linear 32-Stop Gradient with Pure YouTube Red */}
        <div className="hero-background-gradient">
          <div className="hero-radial-glow" />
        </div>

        <div className="landing relative z-10">
          <Navbar />

          <main className="w-full text-white">
            {/* ─── HERO SECTION ─── */}
            <section className="pt-12 sm:pt-20 pb-16 sm:pb-24 text-center max-w-5xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/10 text-red-400 text-xs font-semibold uppercase tracking-wider border border-red-500/30 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-red-500" />
                <span>Complete Pre-Upload Intelligence Suite</span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.12]">
                Engineered for YouTube glanceability, <br className="hidden sm:inline" />
                <span className="text-[#EE1122]">before you spend 40 hours filming.</span>
              </h1>

              <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
                Legacy tools report what failed last month. PreYT verifies your title cutoffs, thumbnail contrast, transcript promise, and viral outlier ratios before you press record.
              </p>

              {/* Dual Hero CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
                <Link
                  href="/dashboard/analyze"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#EE1122] hover:bg-red-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-red-600/30 hover:scale-102 active:scale-98 cursor-pointer"
                >
                  <span>Audit a Video Package Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/dashboard/analyze?sample=tech_docker"
                  className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm border border-white/20 backdrop-blur-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Try 1-Click Interactive Demo</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 flex flex-wrap items-center justify-center gap-y-3 gap-x-6 text-xs text-white/60 font-mono">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>OpenCV Pixel Contrast Telemetry</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Thumbnail-to-Transcript 30s Retention Shield</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>10x Niche Outlier Detection</span>
                </span>
              </div>
            </section>

            {/* ─── STICKY NAVIGATION JUMP BAR ─── */}
            <div className="sticky top-0 z-30 bg-[#0E0E12]/90 backdrop-blur-md border-y border-white/10 py-3 mb-16">
              <div className="max-w-6xl mx-auto px-4 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 font-mono shrink-0 mr-1 hidden sm:inline">
                  Jump To:
                </span>
                {[
                  { label: "01. Predictor", href: "#predictor" },
                  { label: "02. Retention Shield", href: "#transcript-audit" },
                  { label: "03. Feed Simulator", href: "#feed-simulator" },
                  { label: "04. Niche Outliers", href: "#niche-outliers" },
                  { label: "05. Creator Radar", href: "#creator-radar" },
                  { label: "06. A/B Split Lab", href: "#ab-testing" },
                  { label: "07. OpenCV Forensics", href: "#forensics" },
                  { label: "08. Feature Matrix", href: "#comparison" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            {/* ─── FEATURE 1: PACKAGING PERFORMANCE PREDICTOR ─── */}
            <section id="predictor" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-mono font-bold uppercase tracking-wider border border-red-500/20">
                    <BarChart3 className="w-3.5 h-3.5 text-red-400" />
                    <span>01 / Pre-Upload Decision Studio</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                    Package Potential Score &amp; Predicted CTR Range
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    Upload your draft thumbnail and title before rendering. PreYT evaluates your package against thousands of verified niche benchmarks, computing an objective 0–100 score, tier ranking (S/A/B/C), and expected browse feed conversion range.
                  </p>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Packaging Triad Verification</h4>
                        <p className="text-xs text-white/60">Simultaneously validates Topic Demand, Title Framing, and Thumbnail Stop Power.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Primary Bottleneck Identification</h4>
                        <p className="text-xs text-white/60">Pinpoints whether mobile font size, dark-mode blend, or passive title wording limits your reach.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Algorithmic Title Angles</h4>
                        <p className="text-xs text-white/60">Delivers 3 high-converting title and curiosity hooks calibrated for maximum mobile glanceability.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      href="/dashboard/analyze?sample=tech_docker"
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#EE1122] hover:text-red-400 transition-colors"
                    >
                      <span>Try the Packaging Predictor now</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* UI Mockup Showcase */}
                <div className="lg:col-span-7">
                  <div className="rounded-2xl border border-white/10 bg-[#141418]/90 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
                    <div className="flex items-center justify-between pb-6 border-b border-white/10">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-white/40 font-mono">
                          Package Potential Score
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight">84</span>
                          <span className="text-xl font-bold text-white/40 font-mono">/ 100</span>
                          <span className="ml-2 px-2.5 py-0.5 rounded-md font-mono text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            Tier A
                          </span>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Good to Go</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 font-mono">
                        Executive Summary &amp; Expected CTR Range
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-white/90 leading-relaxed">
                        PreYT evaluated your video title and thumbnail. Predicted browse CTR is <span className="text-[#EE1122] font-bold">8.4% – 11.2%</span> on home feeds.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-center space-y-1">
                        <span className="text-[10px] uppercase font-bold text-white/40 block font-mono">Topic Demand</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-block">
                          Verified
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-center space-y-1">
                        <span className="text-[10px] uppercase font-bold text-white/40 block font-mono">Title Framing</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-block">
                          Strong
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-center space-y-1">
                        <span className="text-[10px] uppercase font-bold text-white/40 block font-mono">Thumbnail Stop</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 inline-block">
                          Moderate
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-white/90">
                        <Sparkles className="w-3.5 h-3.5 text-[#EE1122]" />
                        <span>Recommended Title Angle</span>
                      </div>
                      <p className="text-white/80 font-mono text-[11px] bg-black/40 p-2.5 rounded-lg border border-white/10">
                        "Why 90% of Local AI Deployments Fail in Production (And How to Fix It)"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── FEATURE 2: RETENTION SHIELD (THUMBNAIL-TO-TRANSCRIPT PROMISE) ─── */}
            <section id="transcript-audit" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 order-2 lg:order-1">
                  <div className="rounded-2xl border border-white/10 bg-[#141418]/90 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">Thumbnail-to-Transcript Promise Audit</h4>
                          <span className="text-[11px] text-white/40 font-mono">30-Second Hook Alignment Test</span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Low Bounce Risk</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                        <span className="text-[10px] uppercase font-bold text-white/40 font-mono">Hook Alignment</span>
                        <span className="text-lg font-black font-mono text-white block">88 / 100</span>
                        <span className="text-[10px] text-emerald-400 font-medium">Strong Premise</span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                        <span className="text-[10px] uppercase font-bold text-white/40 font-mono">30s Bounce Risk</span>
                        <span className="text-lg font-black font-mono text-emerald-400 block">LOW</span>
                        <span className="text-[10px] text-white/50">&lt; 15% estimated drop</span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1 col-span-2 sm:col-span-1">
                        <span className="text-[10px] uppercase font-bold text-white/40 font-mono">Intro Delivery</span>
                        <span className="text-lg font-black font-mono text-white block">24s</span>
                        <span className="text-[10px] text-white/50">Quick payoff</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-white/40 font-mono block">
                        Matched Hook Keywords in Opening 60 Seconds
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {["Containerized", "Production", "Docker", "DevOps", "Failure", "Kubernetes"].map((word) => (
                          <span key={word} className="px-2.5 py-1 rounded-md text-xs font-mono bg-white/[0.06] text-white/90 border border-white/10">
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-mono font-bold uppercase tracking-wider border border-red-500/20">
                    <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
                    <span>02 / Retention Shield</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                    Thumbnail-to-Transcript Promise Audit
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    A high CTR with immediate 30-second drop-off tells YouTube your packaging is clickbait. PreYT parses your opening script or transcript to guarantee the visual premise of your thumbnail is fulfilled immediately.
                  </p>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">First-30s Hook Verification</h4>
                        <p className="text-xs text-white/60">Scans whether the visual element from your thumbnail is addressed within 30 seconds.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Curiosity Gap Delivery Index</h4>
                        <p className="text-xs text-white/60">Prevents viewer frustration by identifying missing punchlines and slow introductions.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── FEATURE 3: LIVE MOBILE FEED SIMULATOR ─── */}
            <section id="feed-simulator" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-mono font-bold uppercase tracking-wider border border-red-500/20">
                    <Smartphone className="w-3.5 h-3.5 text-red-400" />
                    <span>03 / Mobile Glanceability</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                    Live Mobile Feed Safe-Zone Simulator
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    Over 78% of YouTube views originate on mobile phones. PreYT renders your draft thumbnail and title in an exact simulated #0F0F0F dark mode feed, overlaying timestamps and notch cutoffs so crucial visual punchlines are never obscured.
                  </p>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Duration Badge Danger Zone</h4>
                        <p className="text-xs text-white/60">Overlays YouTube's live "14:28" badge in the bottom-right corner to prevent covered faces or text.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">45-Character Mobile Title Truncation</h4>
                        <p className="text-xs text-white/60">Shows exactly where iOS and Android browse feeds add "..." so your hook is front-loaded.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      href="/tools/youtube-feed-preview"
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#EE1122] hover:text-red-400 transition-colors"
                    >
                      <span>Launch Feed Simulator tool</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="rounded-3xl border border-white/10 bg-[#0F0F0F] p-4 sm:p-6 shadow-2xl max-w-sm mx-auto">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10 text-[11px] font-mono text-white/50">
                      <span>YouTube Mobile 1080p</span>
                      <span className="text-emerald-400">#0F0F0F Dark Mode</span>
                    </div>

                    <div className="pt-4 space-y-3">
                      {/* Thumbnail Container */}
                      <div className="relative aspect-video rounded-xl bg-gradient-to-tr from-neutral-900 to-neutral-800 border border-white/10 overflow-hidden flex items-center justify-center">
                        <span className="text-xl sm:text-2xl font-black text-amber-400 font-mono tracking-wider drop-shadow-md">
                          LOCAL AI IN PROD
                        </span>
                        {/* Live Duration Badge Danger Zone */}
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/90 text-white font-mono text-[10px] font-bold border border-red-500/50">
                          14:28
                        </div>
                        {/* Safe Zone Alert */}
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[9px] font-bold border border-emerald-500/30">
                          ✓ Safe-Zone Clear
                        </div>
                      </div>

                      {/* Video Title Hook */}
                      <div className="flex items-start gap-2.5 pt-1">
                        <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          P
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                            Why 90% of Local AI Deployments Fail in Production <span className="text-red-400 font-mono text-[10px]">(Truncated)</span>
                          </p>
                          <p className="text-[11px] text-white/40 font-mono">
                            PreYT Intelligence · 142K views · 2 days ago
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── FEATURE 4: 10X NICHE OUTLIER DETECTION ─── */}
            <section id="niche-outliers" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 order-2 lg:order-1">
                  <div className="rounded-2xl border border-white/10 bg-[#141418]/90 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <Flame className="w-5 h-5 text-orange-400 fill-orange-500" />
                        <span className="text-sm font-bold text-white">Live Niche Outlier Engine</span>
                      </div>
                      <span className="text-xs font-mono text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                        Top Multiplier: 14.5×
                      </span>
                    </div>

                    <div className="space-y-3">
                      {[
                        { title: "Which really matters: MONEY or KNOWLEDGE?", channel: "Marshal James", ratio: "48.5×", views: "3.4M", baseline: "71K" },
                        { title: "HOW RBI SAVED THE INDIAN RUPEE FROM FALLING", channel: "Aism India", ratio: "16.2×", views: "2.5M", baseline: "154K" },
                        { title: "Trump Just Started The Debt Spiral", channel: "Andrei Jikh", ratio: "7.3×", views: "2.4M", baseline: "334K" },
                      ].map((vid, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{vid.title}</p>
                            <p className="text-[10px] text-white/50 font-mono mt-0.5">{vid.channel} · Avg {vid.baseline} views</p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="px-2 py-0.5 rounded text-xs font-black font-mono bg-orange-500/20 text-orange-400 border border-orange-500/30">
                              {vid.ratio} Outlier
                            </span>
                            <span className="text-[10px] text-white/40 block font-mono mt-0.5">{vid.views}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 text-xs font-mono font-bold uppercase tracking-wider border border-orange-500/20">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    <span>04 / Ground Truth</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                    10x Niche Outlier Intelligence
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    PreYT continuously scans YouTube for videos that achieved 3× to 10×+ their channel's median view count. This proves the packaging drove the breakout — giving you objective proof of what formats work right now.
                  </p>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Outlier Ratio Normalization</h4>
                        <p className="text-xs text-white/60">Filters out subscriber bias by measuring view performance against the channel's 90-day baseline.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✓</div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">Winning Title Formulas</h4>
                        <p className="text-xs text-white/60">Extracts power words, numbering tactics, and curiosity loops directly from breaking videos.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Link
                      href="/dashboard/niche"
                      className="inline-flex items-center gap-2 text-sm font-bold text-orange-400 hover:text-orange-300 transition-colors"
                    >
                      <span>Explore Niche Outliers</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── FEATURE 5 & 6: CREATOR RADAR & A/B SPLIT LAB ─── */}
            <section id="creator-radar" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Radar Card */}
                <div className="rounded-2xl border border-white/10 bg-[#141418]/90 p-6 sm:p-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-mono font-bold uppercase tracking-wider border border-blue-500/20">
                    <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
                    <span>05 / Search Velocity</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">Creator Radar Topic Momentum</h3>
                  <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                    Detect emerging search queries and creator demand surges across global regions before competitors saturate the topic.
                  </p>
                  <ul className="space-y-2 text-xs text-white/80 font-mono pt-2">
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span> Real-time regional velocity across US, IN, UK, and Global
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span> Whitespace gap detection in viewer comment inquiries
                    </li>
                  </ul>
                  <div className="pt-2">
                    <Link href="/dashboard/radar" className="text-xs font-bold text-blue-400 hover:underline inline-flex items-center gap-1">
                      <span>View Creator Radar</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* A/B Split Card */}
                <div id="ab-testing" className="rounded-2xl border border-white/10 bg-[#141418]/90 p-6 sm:p-8 space-y-4 scroll-mt-20">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-mono font-bold uppercase tracking-wider border border-purple-500/20">
                    <GitCompare className="w-3.5 h-3.5 text-purple-400" />
                    <span>06 / Pre-Upload A/B Lab</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">Side-by-Side Variant Tester</h3>
                  <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                    Compare two thumbnail and title combinations simultaneously in simulated desktop and mobile dark-mode feeds to predict winning click-through glanceability.
                  </p>
                  <ul className="space-y-2 text-xs text-white/80 font-mono pt-2">
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span> Blind glanceability scoring for Variant A vs Variant B
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">✓</span> Zero audience burn: choose the winner before publishing
                    </li>
                  </ul>
                  <div className="pt-2">
                    <Link href="/dashboard/lab" className="text-xs font-bold text-purple-400 hover:underline inline-flex items-center gap-1">
                      <span>Launch A/B Lab</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── FEATURE 7: OPENCV TECHNICAL VISION FORENSICS ─── */}
            <section id="forensics" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#16161C] to-[#101014] p-8 sm:p-12 space-y-8">
                <div className="max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider border border-emerald-500/20">
                    <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                    <span>07 / Algorithmic Rigor</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black text-white">
                    Calibrated OpenCV Pixel Telemetry &amp; CatBoost ML
                  </h2>
                  <p className="text-sm text-white/70 leading-relaxed">
                    Unlike tools relying on shallow keyword counts, PreYT executes deterministic OpenCV computer vision filters to audit edge rim-lighting, background luminance separation, and 3x3 eye-tracking focal coordinates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-white/40 font-mono">Dark UI Rim Contrast</span>
                    <div className="text-2xl font-black font-mono text-emerald-400">5.8 : 1</div>
                    <p className="text-[11px] text-white/60">Exceeds recommended 5.5:1 ratio against #0F0F0F YouTube dark background.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-white/40 font-mono">Mobile Glanceability</span>
                    <div className="text-2xl font-black font-mono text-white">88%</div>
                    <p className="text-[11px] text-white/60">Single hero subject instantly decodable at 120px mobile preview scale.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-white/40 font-mono">Eye-Tracking Focal Point</span>
                    <div className="text-2xl font-black font-mono text-white">X=54% Y=48%</div>
                    <p className="text-[11px] text-white/60">Optimal rule-of-thirds composition centered away from duration badge.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── COMPARISON MATRIX ─── */}
            <section id="comparison" className="py-16 sm:py-20 border-b border-white/10 scroll-mt-20">
              <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
                <span className="text-xs font-mono uppercase tracking-wider text-[#EE1122] font-bold">
                  Pre-Upload Architecture
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-white">
                  Why PreYT is Built Differently
                </h2>
                <p className="text-sm text-white/70">
                  Legacy creator tools were architected for 2016 YouTube SEO. PreYT is engineered for modern browse, recommendation algorithms, and mobile glanceability.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#141418]/90">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02] text-white/40 font-mono text-[11px] uppercase tracking-wider">
                      <th className="py-4 px-6">Capability</th>
                      <th className="py-4 px-6 text-center text-[#EE1122] font-black bg-red-500/10">PreYT (Free)</th>
                      <th className="py-4 px-6 text-center">VidIQ ($39/mo)</th>
                      <th className="py-4 px-6 text-center">TubeBuddy ($29/mo)</th>
                      <th className="py-4 px-6 text-center">1of10 ($99/mo)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {[
                      { cap: "Pre-Upload Packaging Performance Predictor", preyt: true, vidiq: false, tb: false, of10: false },
                      { cap: "Thumbnail-to-Transcript 30s Retention Shield", preyt: true, vidiq: false, tb: false, of10: false },
                      { cap: "Live YouTube Mobile Feed Simulator (#0F0F0F)", preyt: true, vidiq: false, tb: false, of10: false },
                      { cap: "Duration Badge Overlap & Danger Zone Check", preyt: true, vidiq: false, tb: false, of10: false },
                      { cap: "10x Niche Outlier Detection", preyt: true, vidiq: false, tb: false, of10: true },
                      { cap: "OpenCV Calibrated Pixel Contrast Telemetry", preyt: true, vidiq: false, tb: false, of10: false },
                      { cap: "Side-by-Side Feed Split Tester", preyt: true, vidiq: false, tb: true, of10: false },
                      { cap: "CatBoost Machine Learning Weights", preyt: true, vidiq: false, tb: false, of10: false },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-6 font-sans font-semibold text-white/90">{row.cap}</td>
                        <td className="py-3.5 px-6 text-center bg-red-500/5 font-bold text-emerald-400">✓ Included</td>
                        <td className="py-3.5 px-6 text-center text-white/30">{row.vidiq ? "✓" : "—"}</td>
                        <td className="py-3.5 px-6 text-center text-white/30">{row.tb ? "✓" : "—"}</td>
                        <td className="py-3.5 px-6 text-center text-white/30">{row.of10 ? "✓" : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ─── FINAL HIGH-CONVERTING CTA ─── */}
            <section className="py-20 text-center max-w-4xl mx-auto space-y-6">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                Audit your video packaging before you press record.
              </h2>
              <p className="text-base text-white/70 max-w-xl mx-auto">
                No credit card required. Free early access for creators. Test your thumbnail, title, and transcript hook in 30 seconds.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link
                  href="/dashboard/analyze"
                  className="px-8 py-4 rounded-xl bg-[#EE1122] hover:bg-red-700 text-white font-bold text-sm inline-flex items-center gap-2 transition-all shadow-lg hover:shadow-red-600/30 hover:scale-102 active:scale-98 cursor-pointer"
                >
                  <span>Audit Your First Video Package</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/dashboard/analyze?sample=tech_docker"
                  className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm border border-white/20 backdrop-blur-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Try 1-Click Interactive Demo</span>
                </Link>
              </div>
            </section>
          </main>
        </div>

        <Footer />
      </div>
    </PageTransition>
  )
}
