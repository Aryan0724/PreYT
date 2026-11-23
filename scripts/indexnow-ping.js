// IndexNow pinger — submits URLs to api.indexnow.org (Bing, Yandex, Seznam,
// Naver via the shared endpoint). Google ignores IndexNow; it relies on the
// sitemap and crawl, so do not expect this to move Google.
//
// Usage:
//   node scripts/indexnow-ping.js              -> sitemap + every tool page + every blog post
//   node scripts/indexnow-ping.js <url|path>   -> just those (https://... or blog/foo)
const fs = require("fs")
const path = require("path")

const KEY = "c851a62a2221f5e4c35eb826817c69fc"
const HOST = "preyt.integralgroups.in"
const BASE = "https://preyt.integralgroups.in"
const ROOT = path.resolve(__dirname, "..")

const TOOL_PATHS = [
  "youtube-thumbnail-analyzer",
  "youtube-thumbnail-tester",
  "youtube-title-analyzer",
  "youtube-video-idea-generator",
  "youtube-content-gap-finder",
  "tools/youtube-feed-preview",
]

/**
 * Read the published blog slugs from the data file instead of keeping a
 * hand-maintained list that silently goes stale. Only the BLOG_POSTS array is
 * scanned, so category slugs do not leak in.
 */
function blogPaths() {
  try {
    const src = fs.readFileSync(path.join(ROOT, "lib", "blog-data.ts"), "utf8")
    const start = src.indexOf("export const BLOG_POSTS")
    const body = start === -1 ? src : src.slice(start)
    return [...body.matchAll(/\bslug:\s*"([^"]+)"/g)].map((m) => `blog/${m[1]}`)
  } catch {
    return []
  }
}

function toUrl(entry) {
  if (/^https?:\/\//.test(entry)) return entry
  return `${BASE}/${entry.replace(/^\/+/, "")}`
}

;(async () => {
  const args = process.argv.slice(2)
  const urls =
    args.length > 0
      ? [...new Set(args.map(toUrl))]
      : [
          `${BASE}/sitemap.xml`,
          `${BASE}/feed.xml`,
          ...new Set([...TOOL_PATHS, ...blogPaths()].map(toUrl)),
        ]

  const res = await fetch("https://api.indexnow.org/indexnow/", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `${BASE}/${KEY}.txt`,
      urlList: urls,
    }),
  })
  console.log("IndexNow ping status=" + res.status + " urls=" + urls.length)
  if (res.status >= 400) console.log(await res.text())
})().catch((e) => {
  console.error("PING_FAIL: " + e.message)
  process.exit(1)
})
