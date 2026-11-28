/**
 * The tool catalogue used by every conversion surface (intent offer, article-end
 * callout, newsletter block). Copy is per-problem, not per-feature, because the
 * reader arrives with a problem and only cares about the tool that answers it.
 *
 * Keep this module free of "use client" so both server components (the article
 * template) and client components (the intent offer) can import the real object.
 */

export type OfferTool = {
  id: string
  name: string
  href: string
  /** One-line promise, used as the popup headline. */
  headline: string
  /** What the tool actually does, in the reader's words. */
  body: string
  /** Button label. */
  button: string
  /** Three short proof points; every one is a real check the tool runs. */
  points: string[]
}

export const OFFER_TOOLS: Record<string, OfferTool> = {
  "thumbnail-analyzer": {
    id: "thumbnail-analyzer",
    name: "YouTube Thumbnail Analyzer",
    href: "/youtube-thumbnail-analyzer",
    headline: "Want to know if your thumbnail survives the mobile feed?",
    body: "Upload the draft and get contrast, clutter and safe-zone checks at real feed size — before you publish.",
    button: "Check my thumbnail",
    points: [
      "Contrast measured against the dark feed background",
      "Safe-zone map so the duration badge never covers your subject",
      "Legibility test at the size viewers actually see",
    ],
  },
  "thumbnail-tester": {
    id: "thumbnail-tester",
    name: "YouTube Thumbnail Tester",
    href: "/youtube-thumbnail-tester",
    headline: "Stuck between two thumbnails?",
    body: "Put both designs in a simulated mobile and desktop feed and compare them side by side instead of guessing.",
    button: "Compare my two designs",
    points: [
      "Side-by-side mobile and desktop feed preview",
      "Contrast and subject-size comparison",
      "No upload to YouTube required",
    ],
  },
  "title-analyzer": {
    id: "title-analyzer",
    name: "YouTube Title Analyzer",
    href: "/youtube-title-analyzer",
    headline: "Is your title getting cut off on mobile?",
    body: "Paste the title and see the 50–55 character cutoff, the curiosity gap, and the words doing the work.",
    button: "Test my title",
    points: [
      "Mobile truncation at the real cutoff point",
      "Curiosity and specificity scoring",
      "Concrete alternative angles to test",
    ],
  },
  "idea-generator": {
    id: "idea-generator",
    name: "YouTube Video Idea Generator",
    href: "/youtube-video-idea-generator",
    headline: "Need an idea your audience is already searching for?",
    body: "Generate concepts tied to real demand in your niche, with the packaging angle attached.",
    button: "Generate ideas",
    points: [
      "Concepts matched to searchable demand",
      "Title and thumbnail angle included",
      "Works for channels without an audience yet",
    ],
  },
  "public-feed-previewer": {
    id: "public-feed-previewer",
    name: "YouTube Feed Preview",
    href: "/tools/youtube-feed-preview",
    headline: "See your packaging the way viewers will.",
    body: "Preview the title and thumbnail in a real mobile feed, including the timestamp overlay that eats your corner.",
    button: "Preview in the feed",
    points: [
      "Real mobile feed layout",
      "Timestamp and badge overlap check",
      "Works on a draft, before upload",
    ],
  },
  "content-gap-finder": {
    id: "content-gap-finder",
    name: "YouTube Content Gap Finder",
    href: "/youtube-content-gap-finder",
    headline: "Is your niche too crowded, or just badly covered?",
    body: "Find the questions viewers ask that the existing videos do not answer, and package a video around one.",
    button: "Find my gap",
    points: [
      "Demand measured from real search behaviour",
      "Coverage checked against existing videos",
      "Output is a title angle, not a keyword list",
    ],
  },
  "packaging-audit": {
    id: "packaging-audit",
    name: "Pre-Upload Packaging Audit Studio",
    href: "/tools/packaging-audit",
    headline: "Check your title & thumbnail together before upload",
    body: "Run a quick pre-upload packaging audit covering 50-character mobile cutoffs, corner badges, and contrast.",
    button: "Audit my packaging",
    points: [
      "Combined title cutoff and thumbnail readability score",
      "Dark mode edge separation and timestamp corner check",
      "Actionable pre-upload fixes before publishing",
    ],
  },
  "hook-checker": {
    id: "hook-checker",
    name: "First 30s Hook & Retention Checker",
    href: "/tools/hook-checker",
    headline: "Does your opening 30 seconds match your title?",
    body: "Paste your video title and opening script to catch slow greetings or promise mismatches before filming.",
    button: "Check my 30s hook",
    points: [
      "Title-to-intro promise alignment score",
      "Fluff and early drop-off phrase detection",
      "Spoken pacing check under 30 seconds",
    ],
  },
  "topic-volume": {
    id: "topic-volume",
    name: "YouTube Topic Search Volume Explorer",
    href: "/tools/topic-volume",
    headline: "Check what viewers actually search for on YouTube",
    body: "See estimated monthly search demand, competition difficulty, and rising queries before committing to a topic.",
    button: "Check topic volume",
    points: [
      "Estimated monthly YouTube search volume",
      "Exact autocomplete phrases viewers type",
      "Competition vs demand balance",
    ],
  },
  "outlier-finder": {
    id: "outlier-finder",
    name: "YouTube Outlier Breakout Finder",
    href: "/tools/outlier-finder",
    headline: "Spot 5x–30x breakout videos in your niche",
    body: "Find real YouTube uploads outperforming their channel average and study the title patterns behind the spike.",
    button: "Find niche outliers",
    points: [
      "Live outlier multiplier against channel baseline",
      "Real YouTube thumbnails and view counts",
      "Proven packaging patterns in your niche",
    ],
  },
  "channel-audit": {
    id: "channel-audit",
    name: "YouTube Channel Packaging Audit",
    href: "/tools/channel-audit",
    headline: "Inspect any channel's packaging performance live",
    body: "Enter any YouTube @handle to see subscriber benchmarks, upload averages, and packaging insights.",
    button: "Audit a channel",
    points: [
      "Live subscriber & average views per upload",
      "Channel baseline benchmark calculation",
      "No YouTube OAuth required for quick audit",
    ],
  },
}

export const DEFAULT_OFFER_TOOL = OFFER_TOOLS["thumbnail-analyzer"]

export function getOfferTool(id?: string | null): OfferTool {
  if (!id) return DEFAULT_OFFER_TOOL
  return OFFER_TOOLS[id] ?? DEFAULT_OFFER_TOOL
}

/**
 * Posts where the generic tool inference does not answer the actual question.
 * The popup checks this before any inherited props so the panel copy always
 * matches the article's H1 and the query that ranks for it.
 */
export const PAGE_OFFER_OVERRIDES: Record<
  string,
  { toolId: string; eyebrow: string; headline: string; body: string; button: string; href: string }
> = {
  "can-you-see-who-viewed-your-youtube-video": {
    toolId: "content-gap-finder",
    eyebrow: "CAN'T SEE WHO WATCHED?",
    headline: "See what your audience asks in public",
    body: "Viewer identities stay private. Comments and questions don't — find the gap your niche leaves open.",
    button: "Find my gap",
    href: "/youtube-content-gap-finder",
  },
}

/** Which tool answers a given search query. Longer/more specific terms win. */
const QUERY_MATCHES: Array<{ toolId: string; terms: string[] }> = [
  {
    toolId: "thumbnail-tester",
    terms: ["a/b", "a b test", "compare thumbnail", "two thumbnail", "variant", "which thumbnail", "test thumbnail"],
  },
  {
    toolId: "public-feed-previewer",
    terms: ["feed preview", "feed simulator", "simulate feed", "timestamp badge", "duration badge", "how will it look"],
  },
  {
    toolId: "title-analyzer",
    terms: ["title", "truncat", "cut off", "character limit", "headline", "hook", "title length", "mobile title"],
  },
  {
    toolId: "content-gap-finder",
    terms: ["content gap", "whitespace", "underserved", "competition", "gap analysis", "what to make"],
  },
  {
    toolId: "idea-generator",
    terms: ["idea", "topic", "video idea", "generate", "what should i make"],
  },
  {
    toolId: "thumbnail-analyzer",
    terms: ["thumbnail", "contrast", "clutter", "safe zone", "dark mode", "blurry", "legib", "focal", "feed size"],
  },
]

/** Pick the tool whose terms appear in a query. Returns null when nothing matches. */
export function matchToolFromQuery(query: string): OfferTool | null {
  const q = query.toLowerCase()
  for (const group of QUERY_MATCHES) {
    if (group.terms.some((term) => q.includes(term))) return OFFER_TOOLS[group.toolId]
  }
  return null
}

/** Pick the tool from a page path (useful when the panel is dropped on a feature page). */
export function matchToolFromPath(pathname: string): OfferTool | null {
  const p = pathname.toLowerCase()
  if (p.includes("title")) return OFFER_TOOLS["title-analyzer"]
  if (p.includes("thumbnail-tester")) return OFFER_TOOLS["thumbnail-tester"]
  if (p.includes("thumbnail") || p.includes("contrast") || p.includes("safe-zone")) return OFFER_TOOLS["thumbnail-analyzer"]
  if (p.includes("content-gap")) return OFFER_TOOLS["content-gap-finder"]
  if (p.includes("idea")) return OFFER_TOOLS["idea-generator"]
  if (p.includes("feed")) return OFFER_TOOLS["public-feed-previewer"]
  return null
}

/** Read an inbound search query from the referrer when the engine passes one. */
export function getSearchQueryFromReferrer(referrer: string): string | null {
  if (!referrer) return null
  try {
    const url = new URL(referrer)
    const host = url.hostname.replace(/^www\./, "")
    const engines = [
      "google.", "bing.", "duckduckgo.", "yahoo.", "brave.", "ecosia.",
      "startpage.", "yandex.", "search.", "mojeek.", "qwant.",
    ]
    if (!engines.some((e) => host.includes(e))) return null
    for (const key of ["q", "query", "text", "p"]) {
      const value = url.searchParams.get(key)
      if (value && value.trim()) return value.trim().slice(0, 120)
    }
    return null
  } catch {
    return null
  }
}
