import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { ArrowRight, BookOpen, LifeBuoy, Wrench } from "lucide-react"

export const metadata: Metadata = {
  title: "Help Center - PreYT",
  description:
    "Find PreYT guides, tool docs, pricing details, and support contacts. Practical help for testing YouTube titles, thumbnails, and packaging before you publish.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/help-center",
  },
  openGraph: {
    title: "PreYT Help Center",
    description:
      "Guides, tool docs, pricing details, and support contacts for PreYT.",
    url: "https://preyt.integralgroups.in/help-center",
    siteName: "PreYT",
    type: "website",
  },
}

const SECTIONS = [
  {
    icon: Wrench,
    title: "Tools",
    description: "Use the pre-upload checks directly.",
    links: [
      { label: "Thumbnail Analyzer", href: "/youtube-thumbnail-analyzer" },
      { label: "Title Analyzer", href: "/youtube-title-analyzer" },
      { label: "Feed Preview", href: "/tools/youtube-feed-preview" },
      { label: "Thumbnail Tester", href: "/youtube-thumbnail-tester" },
      { label: "Content Gap Finder", href: "/youtube-content-gap-finder" },
      { label: "Video Idea Generator", href: "/youtube-video-idea-generator" },
    ],
  },
  {
    icon: BookOpen,
    title: "Guides & research",
    description: "Read the packaging guides and benchmark notes.",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Guides", href: "/guides" },
      { label: "Thumbnail CTR Benchmark Report", href: "/benchmark/yt-thumbnail-ctr-report" },
      { label: "How PreYT Checks Packaging", href: "/intelligence" },
    ],
  },
  {
    icon: LifeBuoy,
    title: "Account & support",
    description: "Pricing, legal, and contact.",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/legal/privacy" },
      { label: "Terms of Service", href: "/legal/terms" },
    ],
  },
]

export default function HelpCenterPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900">
      <Navbar variant="light" />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Help Center", url: "/help-center" },
        ]}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-10">
        <header className="max-w-3xl space-y-4">
          <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">
            [ HELP CENTER ]
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-950">
            Help & documentation
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
            Practical links for using PreYT. If you need something not covered here, use the contact page.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SECTIONS.map((section) => {
            const Icon = section.icon
            return (
              <article
                key={section.title}
                className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-xs space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-neutral-950">{section.title}</h2>
                    <p className="text-xs text-neutral-500">{section.description}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="flex items-center justify-between gap-3 text-sm text-neutral-700 hover:text-red-600 transition-colors"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </section>

        <section className="p-6 rounded-2xl bg-neutral-950 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Need direct help?</h2>
            <p className="text-sm text-neutral-400">Send a message and include the page URL and what you expected.</p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Contact support <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  )
}
