import Link from "next/link"
import { getPostBySlug } from "@/lib/blog-data"
import { ArrowRight, BookOpen } from "lucide-react"

interface RelatedGuidesProps {
  slugs: string[]
  /** Small descriptive kicker rendered above the heading. */
  kicker?: string
  heading?: string
}

/**
 * Renders deep links from a tool page to related research articles.
 * Server component: reads blog data directly, no client JS emitted.
 */
export function RelatedGuides({ slugs, kicker, heading }: RelatedGuidesProps) {
  const posts = slugs
    .map((s) => getPostBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  if (posts.length === 0) {
    return null
  }

  return (
    <section className="mt-20 pt-16 border-t border-neutral-200">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
            {heading ?? "Related Guides"}
          </h2>
          {kicker && (
          <p className="text-xs text-neutral-500 font-mono">{kicker}</p>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 transition-colors hover:border-neutral-950 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-red-600">
                  <BookOpen className="w-3.5 h-3.5" />
                  {post.category}
                </div>
                <h3 className="font-bold text-neutral-950 leading-snug">
                  {post.title}
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                  {post.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-950 group-hover:text-red-600 transition-colors">
                Read guide <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-300 hover:border-neutral-950 text-neutral-900 font-bold text-xs uppercase tracking-wider transition-colors"
          >
            All Research & Guides <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
