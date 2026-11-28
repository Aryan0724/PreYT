import Link from "next/link"
import { getAllPosts } from "@/lib/blog-data"

/**
 * Surfaces the newest guides on the landing page. The homepage previously had
 * no links to the blog, so new posts were only discoverable via /blog or the
 * sitemap — bad for readers and for internal linking.
 */
export function LatestGuides() {
  const posts = getAllPosts().slice(0, 3)
  if (posts.length === 0) return null

  return (
    <section id="guides" className="py-20 border-b border-[#E8E7E4]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-[#B3261E]">
              [ Packaging research ]
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] mt-2">
              New guides from the PreYT desk
            </h2>
            <p className="text-sm text-[#5A5A5A] mt-2 max-w-xl">
              Short, testable notes on titles, thumbnails and feed performance — published most days.
            </p>
          </div>
          <Link
            href="/blog"
            className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] border-b border-[#111111]/30 hover:border-[#111111] pb-0.5 transition-colors"
          >
            All guides
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[#E8E7E4] bg-white p-5 transition-colors hover:border-[#111111]/25"
            >
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#5A5A5A]">
                  {post.category}
                </span>
                <h3 className="mt-2 text-base font-bold leading-snug text-[#111111] group-hover:text-[#B3261E] transition-colors">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A5A5A] line-clamp-3">
                  {post.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-[#5A5A5A]">
                <span>{post.publishedAt}</span>
                <span>{post.readTime}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
