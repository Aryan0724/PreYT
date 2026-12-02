import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BlogTopAnnouncement } from "@/components/blog/blog-top-announcement"
import { getPostsByCategory, getCategoryBySlug, getAllCategories } from "@/lib/blog-data"
import { Clock, Calendar, ArrowRight, ChevronRight, Sparkles } from "lucide-react"

interface PageProps {
  params: Promise<{
    category: string
  }>
}

export async function generateStaticParams() {
  const categories = getAllCategories()
  return categories.map((cat) => ({
    category: cat.slug,
  }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: catSlug } = await params
  const category = getCategoryBySlug(catSlug)

  if (!category) {
    return {
      title: "Category Not Found | PreYT",
    }
  }

  const url = `https://preyt.integralgroups.in/blog/category/${category.slug}`

  return {
    title: `${category.name} Guides & Research`,
    description: `${category.description} Read data-driven YouTube insights from the PreYT research team.`,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${category.name} Guides | PreYT`,
      description: category.description,
      url,
      siteName: "PreYT",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} Guides | PreYT`,
      description: category.description,
    },
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: catSlug } = await params
  const category = getCategoryBySlug(catSlug)

  if (!category) {
    notFound()
  }

  const posts = getPostsByCategory(category.slug)
  const allCategories = getAllCategories()
  const catUrl = `https://preyt.integralgroups.in/blog/category/${category.slug}`

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${catUrl}#collection`,
        "url": catUrl,
        "name": `${category.name} - PreYT Resource Hub`,
        "description": category.description,
        "publisher": {
          "@type": "Organization",
          "name": "PreYT",
          "url": "https://preyt.integralgroups.in"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${catUrl}#breadcrumb`,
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
            "name": "Resources",
            "item": "https://preyt.integralgroups.in/blog"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": category.name,
            "item": catUrl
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
        <BlogTopAnnouncement source={`blog:category:${category.slug}`} />
        <div className="bg-[#f8f6f1] border-b border-[#EAEFF4]">
          <Navbar variant="light" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-4">
            {/* Breadcrumb Navigation */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5b564e] overflow-x-auto whitespace-nowrap">
              <Link href="/" className="hover:text-[#141414] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
              <Link href="/blog" className="hover:text-[#141414] transition-colors">
                Resources
              </Link>
              <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
              <span className="text-[#141414] font-semibold">{category.name}</span>
            </nav>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#e6e0d4] text-xs font-semibold text-[#5b564e]">
              <span className="px-2 py-0.5 rounded-full bg-[#e5381b] text-white text-[10px] font-bold uppercase tracking-wider">
                TOPIC
              </span>
              <span>Creator Strategy Cluster</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-[#141414] tracking-tight leading-tight">
              {category.name}
            </h1>

            <p className="text-sm sm:text-base text-[#5b564e] font-medium leading-relaxed max-w-2xl">
              {category.description}
            </p>
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
          {/* Category Switcher Pills */}
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <Link
              href="/blog"
              className="px-4 py-2 text-xs font-semibold rounded-full bg-white border border-[#EAEFF4] text-slate-700 hover:border-slate-300 transition-all shadow-2xs"
            >
              All Articles
            </Link>
            {allCategories.map((cat) => {
              const isActive = cat.slug === category.slug
              return (
                <Link
                  key={cat.slug}
                  href={`/blog/category/${cat.slug}`}
                  className={`px-4 py-2 text-xs rounded-full transition-all shadow-2xs font-semibold ${
                    isActive
                      ? "bg-[#141414] text-white"
                      : "bg-white border border-[#EAEFF4] text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {cat.name}
                </Link>
              )
            })}
          </div>

          {/* Filtered Articles Grid */}
          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="rounded-2xl border border-[#EAEFF4] bg-white hover:border-slate-300 hover:shadow-sm transition-all group flex flex-col justify-between overflow-hidden"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block bg-gradient-to-br from-[#141414] via-[#261a1a] to-[#4a1c17] px-5 py-4 text-white border-b border-black/10"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-white/15 font-semibold text-white">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-white/80 font-mono">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </span>
                    </div>
                  </Link>

                  <div className="p-6 space-y-3 flex-1">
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
                      <span>Updated {post.updatedAt || post.publishedAt}</span>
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
            <div className="p-16 text-center border border-dashed border-neutral-200 rounded-2xl bg-white shadow-xs">
              <Sparkles className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-neutral-900">No articles in this category yet</h3>
              <p className="text-neutral-500 text-sm mt-1">Our data science team is preparing upcoming research in this topic cluster.</p>
              <div className="mt-6">
                <Link
                  href="/blog"
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-neutral-300 text-neutral-700 hover:border-black transition-colors"
                >
                  View All Articles
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  )
}
