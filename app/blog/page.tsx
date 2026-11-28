import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { getAllPosts, getAllCategories } from "@/lib/blog-data"
import { EmailCaptureForm } from "@/components/ui/email-capture-form"
import { BookOpen, Clock, Calendar, ArrowRight, Sparkles, TrendingUp, ShieldCheck } from "lucide-react"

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
        <div className="bg-[#f8f6f1] border-b border-[#EAEFF4]">
          <Navbar variant="light" />

          {/* Hero Banner */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#e6e0d4] text-xs font-semibold text-[#5b564e] shadow-2xs">
              <span className="px-2 py-0.5 rounded-full bg-[#e5381b] text-white text-[10px] font-bold uppercase tracking-wider">
                RESOURCES
              </span>
              <span>Packaging Benchmarks &amp; Creator Research</span>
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
          {/* Category Filter Pills */}
          <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/blog"
              className="px-4 py-2 text-xs font-bold rounded-full bg-[#141414] text-white transition-all shadow-2xs"
            >
              All Articles ({posts.length})
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/blog/category/${cat.slug}`}
                className="px-4 py-2 text-xs font-semibold rounded-full bg-white border border-[#EAEFF4] text-slate-700 hover:border-slate-300 hover:text-slate-950 transition-all shadow-2xs"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Posts Grid */}
          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="rounded-2xl border border-[#EAEFF4] bg-white hover:border-slate-300 hover:shadow-sm transition-all group flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-6 space-y-3.5 flex-1">
                    {/* Meta Badge Bar */}
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="px-2.5 py-1 rounded-lg bg-[#F6F8FB] font-semibold text-slate-700 border border-[#EAEFF4] text-[11px]">
                        {post.category}
                      </span>
                      <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{post.readTime}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h2 className="text-lg font-bold text-slate-950 leading-snug tracking-tight group-hover:text-[#e5381b] transition-colors line-clamp-2">
                      <Link href={`/blog/${post.slug}`} className="focus:outline-hidden">
                        {post.title}
                      </Link>
                    </h2>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed line-clamp-3">
                      {post.description}
                    </p>
                  </div>

                  {/* Card Bottom Bar */}
                  <div className="px-6 py-3.5 border-t border-[#EAEFF4] bg-[#F8FAFC] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{post.publishedAt}</span>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-bold text-slate-900 group-hover:text-[#e5381b] flex items-center gap-1 transition-colors"
                      aria-label={`Read guide: ${post.title}`}
                    >
                      <span>Read guide</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center border border-[#EAEFF4] rounded-2xl bg-white shadow-2xs">
              <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900">No articles published yet</h3>
              <p className="text-slate-500 text-sm mt-1">Check back soon for new research reports from the PreYT team.</p>
            </div>
          )}

          {/* Bottom Conversion Prompt */}
          <div className="mt-14 p-8 sm:p-10 rounded-3xl bg-[#141414] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-2 max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#ff734a] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pre-Upload Packaging Studio</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                Test your draft before hitting upload
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400">
                Try any PreYT diagnostic tool straight from our guides — get 3 free checks before signing in.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e5381b] hover:bg-[#cf2f15] text-white font-bold text-xs tracking-wide transition-colors shrink-0"
            >
              Start Free in Studio <ArrowRight className="w-4 h-4" />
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
