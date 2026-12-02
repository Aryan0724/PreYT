"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, Calendar, Clock, Search, Sparkles, X } from "lucide-react"

export interface BlogIndexPostItem {
  slug: string
  title: string
  description: string
  category: string
  categorySlug: string
  publishedAt: string
  updatedAt?: string
  readTime: string
  tags: string[]
}

export interface BlogIndexCategoryItem {
  name: string
  slug: string
}

const CATEGORY_VISUALS: Record<string, { gradient: string; badge: string }> = {
  "titles-thumbnails": {
    gradient: "from-[#141414] via-[#2a1614] to-[#5a1c14]",
    badge: "Packaging & CTR",
  },
  "youtube-seo": {
    gradient: "from-[#141414] via-[#172133] to-[#1d3557]",
    badge: "Search & Discovery",
  },
  "competitor-research": {
    gradient: "from-[#141414] via-[#1f2421] to-[#2d4739]",
    badge: "Demand & Outliers",
  },
  "video-strategy": {
    gradient: "from-[#141414] via-[#261c2c] to-[#43294f]",
    badge: "Strategy & Hooks",
  },
}

export function BlogIndexClient({
  posts,
  categories,
}: {
  posts: BlogIndexPostItem[]
  categories: BlogIndexCategoryItem[]
}) {
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<string>("all")

  const featuredPost = posts[0]

  const filteredPosts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (activeCategory !== "all" && post.categorySlug !== activeCategory) {
        return false
      }
      if (!needle) return true
      return (
        post.title.toLowerCase().includes(needle) ||
        post.description.toLowerCase().includes(needle) ||
        post.category.toLowerCase().includes(needle) ||
        post.tags.some((t) => t.toLowerCase().includes(needle))
      )
    })
  }, [posts, query, activeCategory])

  return (
    <div className="space-y-8">
      {/* Featured Lead Guide */}
      {featuredPost && !query.trim() && activeCategory === "all" && (
        <article className="rounded-3xl bg-[#141414] text-white border border-neutral-800 p-6 sm:p-9 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e5381b] text-white font-bold uppercase tracking-wider text-[10px]">
                  <Sparkles className="w-3 h-3" />
                  Latest Guide
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-200 font-medium">
                  {featuredPost.category}
                </span>
                <span className="text-neutral-400 font-mono text-[11px]">
                  Updated {featuredPost.updatedAt || featuredPost.publishedAt} · {featuredPost.readTime}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug text-white">
                <Link href={`/blog/${featuredPost.slug}`} className="text-white hover:text-[#ff734a] transition-colors">
                  {featuredPost.title}
                </Link>
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed line-clamp-2">
                {featuredPost.description}
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#141414] hover:bg-neutral-200 font-bold text-xs uppercase tracking-wider transition-colors"
              >
                <span>Read featured guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </article>
      )}

      {/* Search & Category Filter Bar */}
      <div className="space-y-4">
        <div className="max-w-xl mx-auto relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides (e.g., thumbnail contrast, title cutoff, CTR, safe zone)..."
            aria-label="Search blog guides"
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white border border-[#EAEFF4] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 shadow-2xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-all shadow-2xs cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#141414] text-white"
                : "bg-white border border-[#EAEFF4] text-slate-700 hover:border-slate-300"
            }`}
          >
            All Articles ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-all shadow-2xs cursor-pointer ${
                activeCategory === cat.slug
                  ? "bg-[#e5381b] text-white border border-[#e5381b]"
                  : "bg-white border border-[#EAEFF4] text-slate-700 hover:border-slate-300 hover:text-slate-950"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-500">
          <span>Topic archives:</span>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/blog/category/${cat.slug}`}
              className="underline underline-offset-2 hover:text-slate-900"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => {
            const theme = CATEGORY_VISUALS[post.categorySlug] ?? {
              gradient: "from-[#141414] via-[#262626] to-[#3f3f46]",
              badge: post.category,
            }
            const displayDate = post.updatedAt || post.publishedAt
            return (
              <article
                key={post.slug}
                className="rounded-2xl border border-[#EAEFF4] bg-white hover:border-slate-300 hover:shadow-sm transition-all group flex flex-col justify-between overflow-hidden"
              >
                {/* Visual Category Header Banner */}
                <Link
                  href={`/blog/${post.slug}`}
                  className={`block bg-gradient-to-br ${theme.gradient} px-5 py-4 text-white border-b border-black/10`}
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
                  <p className="mt-2.5 text-[11px] font-mono uppercase tracking-wider text-[#ff9374]">
                    {theme.badge}
                  </p>
                </Link>

                <div className="p-6 space-y-3 flex-1">
                  <h2 className="text-lg font-bold text-slate-950 leading-snug tracking-tight group-hover:text-[#e5381b] transition-colors line-clamp-2">
                    <Link href={`/blog/${post.slug}`} className="focus:outline-hidden">
                      {post.title}
                    </Link>
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed line-clamp-3">
                    {post.description}
                  </p>
                </div>

                <div className="px-6 py-3.5 border-t border-[#EAEFF4] bg-[#F8FAFC] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Updated {displayDate}</span>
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
            )
          })}
        </div>
      ) : (
        <div className="p-12 text-center border border-[#EAEFF4] rounded-2xl bg-white shadow-2xs space-y-2">
          <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No matching guides found</h3>
          <p className="text-slate-500 text-xs sm:text-sm">
            Try clearing your search or switching back to All Articles.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setActiveCategory("all")
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  )
}
