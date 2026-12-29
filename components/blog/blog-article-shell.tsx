import Link from "next/link"
import type { ReactNode } from "react"
import { Calendar, ChevronDown, ChevronRight, Clock, List, Tag, User } from "lucide-react"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BlogCTA } from "@/components/blog/BlogCTA"
import { RelatedToolLinks } from "@/components/blog/related-tool-links"
import { IntentOffer } from "@/components/conversion/intent-offer"

export interface BlogShellTocItem {
  id: string
  title: string
  level?: number
}

export interface BlogShellRelatedPost {
  slug: string
  title: string
  description: string
  category: string
  readTime: string
  publishedAt: string
  updatedAt?: string
}

export interface BlogArticleShellProps {
  slug: string
  title: string
  description: string
  tldr: string
  category: string
  categorySlug: string
  readTime: string
  publishedAt: string
  updatedAt?: string
  author?: {
    name: string
    role: string
  }
  tableOfContents: BlogShellTocItem[]
  cta: {
    eyebrow: string
    headline: string
    body: string
    href: string
    button: string
    tool?: string
  }
  intent: string
  offerToolId: string
  relatedPosts: BlogShellRelatedPost[]
  tags?: string[]
  children: ReactNode
}

/**
 * Unified editorial + conversion shell shared across all `[slug]` posts and
 * the 8 interactive hand-written guides. Provides:
 * - Top product announcement bar
 * - High-contrast dark editorial hero with upfront TL;DR + freshness date
 * - Mobile-first collapsible Table of Contents above the fold
 * - 8/4 desktop layout with dual sticky sidebar CTAs and 4 related articles
 * - Standardized end-of-article activation card, toolkit links, newsletter & single IntentOffer
 */
export function BlogArticleShell({
  slug,
  title,
  description,
  tldr,
  category,
  categorySlug,
  readTime,
  publishedAt,
  updatedAt,
  author = {
    name: "PreYT Research Team",
    role: "Packaging Intelligence & Data Science",
  },
  tableOfContents,
  relatedPosts,
  tags = [],
  intent,
  offerToolId,
  children,
}: BlogArticleShellProps) {
  const displayUpdated = updatedAt || publishedAt
  const showPublishedSeparately = Boolean(updatedAt && updatedAt !== publishedAt)

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#111827] selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <div>
        <BlogCTA position="top" slug={slug} category={category} />

        <div className="bg-[#f8f6f1] border-b border-[#EAEFF4] pb-3">
          <Navbar variant="light" />
        </div>

        {/* Dark Editorial Hero */}
        <section className="bg-[#141414] text-white border-b border-neutral-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
            <div className="max-w-4xl space-y-5">
              {/* Breadcrumb */}
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-xs text-neutral-400 overflow-x-auto whitespace-nowrap"
              >
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3 h-3 text-neutral-600 shrink-0" />
                <Link href="/blog" className="hover:text-white transition-colors">
                  Resources
                </Link>
                <ChevronRight className="w-3 h-3 text-neutral-600 shrink-0" />
                <Link
                  href={`/blog/category/${categorySlug}`}
                  className="text-neutral-200 hover:text-white transition-colors font-medium"
                >
                  {category}
                </Link>
              </nav>

              {/* Category + Read Time + Free Tier Pill */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/blog/category/${categorySlug}`}
                  className="px-3 py-1 rounded-full bg-[#e5381b]/15 border border-[#e5381b]/40 text-[#ff734a] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#e5381b]/25 transition-colors"
                >
                  {category}
                </Link>
                <div className="flex items-center gap-1.5 text-xs text-neutral-300 font-mono">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{readTime}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-medium text-neutral-200">
                  Free · No signup required
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.12]">
                {title}
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed font-normal">
                {description}
              </p>

              {/* Upfront TL;DR Box */}
              <div className="rounded-r-2xl border-l-4 border-[#e5381b] bg-white/[0.06] px-4 py-3.5 sm:px-5 sm:py-4 text-sm text-neutral-200 leading-relaxed">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff734a] mr-2">
                  TL;DR:
                </span>
                <span>{tldr}</span>
              </div>

              {/* Honest Team Authorship + Freshness Bar */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#e5381b] flex items-center justify-center text-white font-bold text-xs shadow-xs">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-white">{author.name}</div>
                    <div className="text-[11px] text-neutral-400">{author.role}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-neutral-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#ff734a]" />
                    <span>Updated {displayUpdated}</span>
                  </span>
                  {showPublishedSeparately && (
                    <span className="text-neutral-500">· Published {publishedAt}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24">
          {/* Mobile / Tablet Inline Collapsible Table of Contents */}
          {tableOfContents.length > 0 && (
            <details className="lg:hidden group mb-6 rounded-2xl border border-neutral-200 bg-white shadow-xs">
              <summary className="cursor-pointer list-none px-5 py-3.5 flex items-center justify-between gap-3 text-sm font-bold text-neutral-950">
                <span className="inline-flex items-center gap-2">
                  <List className="w-4 h-4 text-[#e5381b]" />
                  <span>Table of Contents</span>
                </span>
                <ChevronDown className="w-4 h-4 text-neutral-400 group-open:rotate-180 transition-transform" />
              </summary>
              <nav aria-label="Mobile Table of Contents" className="px-5 pb-4 pt-1 border-t border-neutral-100">
                <ul className="space-y-2 text-xs sm:text-sm">
                  {tableOfContents.map((item) => (
                    <li
                      key={item.id}
                      className={item.level === 3 ? "pl-4 text-neutral-500" : "font-medium text-neutral-800"}
                    >
                      <a
                        href={`#${item.id}`}
                        className="hover:text-[#e5381b] transition-colors block py-0.5"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>
          )}

          {/* Article Grid Layout: Content (8 cols) + Sticky Sidebar (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <article className="lg:col-span-8 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-10 md:p-12 shadow-xs space-y-8 max-w-none">
              {children}

              <BlogCTA position="end" slug={slug} category={category} />

              <RelatedToolLinks postSlug={slug} />

              {tags.length > 0 && (
                <div className="pt-8 border-t border-neutral-200 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono text-neutral-400 mr-2 flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Tags:
                  </span>
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-xs rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>

            {/* Desktop Sticky Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {tableOfContents.length > 0 && (
                <div className="hidden lg:block p-6 bg-white border border-neutral-200 rounded-2xl shadow-xs space-y-3">
                  <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
                    Table of Contents
                  </h3>
                  <nav aria-label="Table of Contents">
                    <ul className="space-y-2 text-xs sm:text-sm">
                      {tableOfContents.map((item) => (
                        <li
                          key={item.id}
                          className={item.level === 3 ? "pl-4 text-neutral-500" : "font-medium text-neutral-800"}
                        >
                          <a
                            href={`#${item.id}`}
                            className="hover:text-[#e5381b] transition-colors block py-0.5 line-clamp-1"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              )}

              {category.toLowerCase().includes("title") && (
                <div className="p-6 bg-white border border-neutral-200 rounded-2xl shadow-xs space-y-3">
                  <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
                    Compare Packaging Tools
                  </h3>
                  <ul className="space-y-2 text-xs font-medium text-neutral-700">
                    <li>
                      <Link href="/comparisons/preyt-vs-vidiq-tubebuddy" className="hover:text-[#e5381b] underline underline-offset-2">
                        PreYT vs vidIQ &amp; TubeBuddy
                      </Link>
                    </li>
                    <li>
                      <Link href="/vidiq-alternative-free" className="hover:text-[#e5381b] underline underline-offset-2">
                        Free vidIQ Alternative for Titles &amp; Thumbnails
                      </Link>
                    </li>
                    <li>
                      <Link href="/tubebuddy-alternative-free" className="hover:text-[#e5381b] underline underline-offset-2">
                        Free TubeBuddy Alternative for Thumbnails
                      </Link>
                    </li>
                    <li>
                      <Link href="/vs/1of10" className="hover:text-[#e5381b] underline underline-offset-2">
                        PreYT vs 1of10 Comparison
                      </Link>
                    </li>
                  </ul>
                </div>
              )}

              {relatedPosts.length > 0 && (
                <div className="p-6 bg-white border border-neutral-200 rounded-2xl shadow-xs space-y-4">
                  <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
                    Related Research
                  </h3>
                  <div className="space-y-4">
                    {relatedPosts.map((related) => (
                      <div
                        key={related.slug}
                        className="space-y-1.5 pb-4 last:pb-0 border-b border-neutral-100 last:border-0 group"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-semibold text-neutral-400 uppercase">
                          <span>{related.category}</span>
                          <span>{related.readTime}</span>
                        </div>
                        <h4 className="text-sm font-bold text-neutral-950 group-hover:text-[#e5381b] transition-colors leading-snug">
                          <Link href={`/blog/${related.slug}`}>{related.title}</Link>
                        </h4>
                        <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                          {related.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </main>
      </div>

      <BlogCTA position="sticky" slug={slug} category={category} />

      <IntentOffer
        postSlug={slug}
        toolId={offerToolId}
        intent={intent}
        delayMs={5000}
      />

      <Footer hideCtaBanner />
    </div>
  )
}
