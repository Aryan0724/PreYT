import { getAllPosts, getPostBySlug, type BlogPost } from "@/lib/blog-data"
import type { BlogShellRelatedPost } from "@/components/blog/blog-article-shell"

export function getRelatedPostsForSlug(slug: string, limit = 4): BlogShellRelatedPost[] {
  const all = getAllPosts()
  const current = all.find((p) => p.slug === slug)
  const pool = current
    ? all.filter(
        (p) =>
          p.slug !== slug &&
          (current.relatedSlugs.includes(p.slug) || p.categorySlug === current.categorySlug)
      )
    : all.filter((p) => p.slug !== slug)

  return pool.slice(0, limit).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    readTime: p.readTime,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
  }))
}

export function getStaticBlogMeta(slug: string): {
  post: BlogPost | undefined
  relatedPosts: BlogShellRelatedPost[]
} {
  return {
    post: getPostBySlug(slug),
    relatedPosts: getRelatedPostsForSlug(slug, 4),
  }
}
