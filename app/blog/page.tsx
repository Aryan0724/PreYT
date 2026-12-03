import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { getAllPosts, getAllCategories } from "@/lib/blog-data"
import { BlogTopAnnouncement } from "@/components/blog/blog-top-announcement"
import { BlogIndexClient } from "@/components/blog/blog-index-client"
import { EmailCaptureForm } from "@/components/ui/email-capture-form"
import { FREE } from "@/lib/plans"
import { ArrowRight, Sparkles } from "lucide-react"

export const metadata: Metadata = {
  title: "Creator Research & YouTube Strategy Hub",
  description: "Data-backed YouTube strategy articles, title formulas, and packaging benchmarks derived from empirical analysis of YouTube mobile feeds and packaging.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/blog",
  },
  openGraph: {
    title: "PreYT Resource Hub — Creator Packaging & Decision Intelligence",
    description: "Learn how to write high-CTR titles, optimize thumbnail contrast, and discover unserved audience demand.",
    url: "https://preyt.integralgroups.in/blog",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT Resource Hub — Creator Packaging & Decision Intelligence",
    description: "Empirical insights from analyzing YouTube packaging and mobile feed behavior. Learn how to publish videos that earn the click.",
  }
}

export default function BlogIndexPage() {
  const posts = getAllPosts()
  const categories = getAllCategories()

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": "https://preyt.integralgroups.in/blog#collection",
        "url": "https://preyt.integralgroups.in/blog",
        "name": "PreYT Resource Hub",
        "description": "YouTube Packaging & Decision Intelligence Research",
        "publisher": {
          "@type": "Organization",
          "name": "PreYT",
          "url": "https://preyt.integralgroups.in"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://preyt.integralgroups.in/blog#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://preyt.integralgroups.in"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Resources & Blog",
            "item": "https://preyt.integralgroups.in/blog"
          }
        ]
      }
    ]
  }

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#111827] selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div>
        <BlogTopAnnouncement source="blog:index" />
        <div className="bg-[#f8f6f1] border-b border-[#EAEFF4]">
          <Navbar variant="light" />

          {/* Hero Banner */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#e6e0d4] text-xs font-semibold text-[#5b564e] shadow-2xs">
              <span className="px-2 py-0.5 rounded-full bg-[#e5381b] text-white text-[10px] font-bold uppercase tracking-wider">
                RESOURCES
              </span>
              <span>Packaging Benchmarks &amp; Creator Research · {posts.length} Guides</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-[#141414] tracking-tight leading-tight">
              Creator Research &amp;{" "}
              <span className="text-[#e5381b]">Packaging Intelligence</span>
            </h1>

            <p className="text-sm sm:text-base text-[#5b564e] font-medium leading-relaxed max-w-2xl mx-auto">
              Real insights from analyzing YouTube titles, mobile truncation cutoffs, thumbnail legibility, and niche breakout patterns.
            </p>
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
          <BlogIndexClient
            posts={posts.map((p) => ({
              slug: p.slug,
              title: p.title,
              description: p.description,
              category: p.category,
              categorySlug: p.categorySlug,
              publishedAt: p.publishedAt,
              updatedAt: p.updatedAt,
              readTime: p.readTime,
              tags: p.tags,
            }))}
            categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
          />

          {/* Bottom Conversion Prompt */}
          <div className="mt-14 p-8 sm:p-10 rounded-3xl bg-[#141414] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-2 max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#ff734a] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pre-Upload Packaging Studio · {FREE.accountCreditsPerMonth} Free Credits/mo</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Test your draft before hitting upload
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400">
                Try any PreYT diagnostic tool straight from our guides — get {FREE.noLoginChecks} free guest checks or sign in free for {FREE.accountCreditsPerMonth} monthly credits.
              </p>
            </div>
            <Link
              href="/login?redirect=/onboarding"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] text-white font-bold text-xs tracking-wide transition-colors shrink-0"
            >
              Start Free ({FREE.accountCreditsPerMonth} Credits/mo) <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Checklist capture — for the reader who is not ready to run a tool yet */}
          <div className="mt-6 p-6 sm:p-8 rounded-2xl bg-white border border-[#EAEFF4]">
            <EmailCaptureForm
              source="blog:index"
              kind="checklist"
              heading="Get the pre-upload checklist"
              description="12 checks to run before every upload. No account, no card."
              nextHref="/tools/packaging-audit"
              nextLabel="Try Packaging Audit"
            />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  )
}
