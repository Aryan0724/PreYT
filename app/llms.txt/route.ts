import { getAllPosts } from "@/lib/blog-data"

export const dynamic = "force-static"
export const revalidate = 3600

const SITE = "https://preyt.integralgroups.in"

/**
 * llms.txt — a plain-text map of the site for language models and AI search
 * crawlers (see llmstxt.org). Generated from the same data the site renders,
 * so it cannot drift from the real post list.
 *
 * Deliberately short: a summary, the tools, and one line per guide. The point
 * is to tell a model what exists and where to read it, not to duplicate the
 * articles.
 */
const TOOLS = [
  {
    path: "/youtube-thumbnail-analyzer",
    name: "YouTube Thumbnail Analyzer",
    summary:
      "Scores a thumbnail's contrast, average luminance and phone-size legibility, and flags the timestamp zone.",
  },
  {
    path: "/youtube-thumbnail-tester",
    name: "YouTube Thumbnail Tester",
    summary: "Compares two thumbnail options side by side before upload.",
  },
  {
    path: "/youtube-title-analyzer",
    name: "YouTube Title Analyzer",
    summary:
      "Shows where a title gets cut off on mobile and checks length, power words, numbers and clarifier tags.",
  },
  {
    path: "/youtube-video-idea-generator",
    name: "YouTube Video Idea Generator",
    summary: "Turns a topic into a shortlist of video angles.",
  },
  {
    path: "/youtube-content-gap-finder",
    name: "YouTube Content Gap Finder",
    summary: "Finds subjects a niche keeps asking for but rarely publishes.",
  },
  {
    path: "/tools/youtube-feed-preview",
    name: "YouTube Feed Preview",
    summary: "Previews a thumbnail and title at phone size with the interface in place.",
  },
]

export async function GET() {
  const posts = getAllPosts()

  const toolLines = TOOLS.map(
    (tool) => `- [${tool.name}](${SITE}${tool.path}): ${tool.summary}`
  ).join("\n")

  const guideLines = posts
    .map((post) => `- [${post.title}](${SITE}/blog/${post.slug}): ${post.description}`)
    .join("\n")

  const body = `# PreYT

> PreYT is a free pre-upload research toolkit for YouTube creators. Each guide explains one packaging problem — a title, a thumbnail, a video idea — and embeds the tool that tests it.

PreYT writes practical, hedged guidance. It does not claim that a score predicts YouTube performance, and it does not publish invented statistics. Try 3 checks without an account, or sign in free for 150 monthly credits.

## Tools
${toolLines}

## Research
- [YouTube Thumbnail CTR Benchmark Report 2026](${SITE}/benchmark/yt-thumbnail-ctr-report): first-party methodology, findings and stated limitations.

## Guides
${guideLines}

## About
- [Pricing](${SITE}/pricing): Free (3 checks without an account, 150 credits/month), Pro (₹1,299/month), and Pro Max (₹2,499/month).
- [How PreYT works](${SITE}/features): what each tool checks and what it does not.
- [Resource hub](${SITE}/blog): the full guide index.
- [RSS feed](${SITE}/feed.xml): the same guides as RSS.

## Notes
- Canonical domain: ${SITE}
- Content is written in English and updated most weekdays.
- Tools run in the browser and do not require an account.
`

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  })
}
