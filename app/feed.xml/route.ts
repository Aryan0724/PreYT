import { getAllPosts } from "@/lib/blog-data"

export const dynamic = "force-static"
export const revalidate = 3600

const SITE = "https://preyt.integralgroups.in"

/**
 * RSS 2.0 feed for the resource hub.
 *
 * Why it exists: feed readers, newsletter tools and importers (dev.to,
 * Hashnode, Feedly) can pull the full post list without scraping /blog. It is
 * also the safe half of "automated backlinks" — syndication that points back
 * to the canonical URL instead of dropping links where they do not belong.
 */
function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

export async function GET() {
  const posts = getAllPosts().slice(0, 50)
  const lastBuild = posts[0] ? new Date(posts[0].publishedAt) : new Date()

  const items = posts
    .map((post) => {
      const url = `${SITE}/blog/${post.slug}`
      const pubDate = new Date(post.publishedAt).toUTCString()
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.description)}</description>
    </item>`
    })
    .join("")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>PreYT — YouTube packaging research</title>
    <link>${SITE}/blog</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Practical research on YouTube titles, thumbnails and click-through, with a free tool embedded in every guide.</description>
    <language>en</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>${items}
  </channel>
</rss>`

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  })
}
