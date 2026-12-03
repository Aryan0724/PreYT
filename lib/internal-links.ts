/**
 * Contextual internal links injected into blog content at render time.
 *
 * One link per phrase per article, only on the first natural occurrence, never
 * inside an existing markdown link, and never pointing back at the same post.
 * This gives the indexed articles real in-body links to the tool pages and to
 * the two guides that need ranking help.
 */

export type InternalLinkTarget = {
  phrase: string
  href: string
}

export const INTERNAL_LINK_TARGETS: InternalLinkTarget[] = [
  { phrase: "youtube thumbnail tester", href: "/youtube-thumbnail-tester" },
  { phrase: "thumbnail tester", href: "/youtube-thumbnail-tester" },
  { phrase: "thumbnail test", href: "/youtube-thumbnail-tester" },
  { phrase: "youtube thumbnail preview", href: "/tools/youtube-feed-preview" },
  { phrase: "feed preview", href: "/tools/youtube-feed-preview" },
  { phrase: "title cut off", href: "/youtube-title-length-checker" },
  { phrase: "title length", href: "/youtube-title-length-checker" },
  { phrase: "character count", href: "/youtube-title-character-counter" },
  { phrase: "character limit", href: "/youtube-title-character-counter" },
  { phrase: "mobile truncation", href: "/youtube-title-analyzer" },
  { phrase: "title analyzer", href: "/youtube-title-analyzer" },
  { phrase: "content gap", href: "/youtube-content-gap-finder" },
  { phrase: "video ideas", href: "/youtube-video-idea-generator" },
  { phrase: "thumbnail contrast", href: "/youtube-thumbnail-analyzer" },
  { phrase: "thumbnail size", href: "/youtube-thumbnail-size-and-safe-zone" },
  { phrase: "safe zone", href: "/youtube-thumbnail-size-and-safe-zone" },
  { phrase: "duration badge", href: "/youtube-thumbnail-size-and-safe-zone" },
  { phrase: "packaging audit", href: "/tools/packaging-audit" },
  { phrase: "first 30 seconds", href: "/tools/hook-checker" },
  { phrase: "outlier video", href: "/tools/outlier-finder" },
  { phrase: "best time to upload", href: "/blog/when-is-the-best-time-to-upload-on-youtube" },
  { phrase: "who viewed your youtube video", href: "/blog/can-you-see-who-viewed-your-youtube-video" },
]

const isWordChar = (c: string | undefined) => Boolean(c && /[a-z0-9]/i.test(c))

function findPhrase(text: string, phrase: string): number {
  const lower = text.toLowerCase()
  const needle = phrase.toLowerCase()
  let from = 0
  while (from < lower.length) {
    const i = lower.indexOf(needle, from)
    if (i === -1) return -1
    const before = text[i - 1]
    const after = text[i + phrase.length]
    if (!isWordChar(before) && !isWordChar(after)) {
      const preceding = text.slice(0, i)
      const open = (preceding.match(/\[/g) || []).length
      const close = (preceding.match(/\]/g) || []).length
      if (open === close) return i
    }
    from = i + 1
  }
  return -1
}

function linkBlock(block: string, postSlug: string, used: Set<string>): string {
  const trimmed = block.trimStart()
  // Leave code, tables and headings alone; those render differently.
  if (trimmed.startsWith("```") || trimmed.startsWith("|") || /^#{1,6}\s/.test(trimmed)) return block

  let out = block
  for (const target of INTERNAL_LINK_TARGETS) {
    if (used.has(target.phrase)) continue
    const targetSlug = target.href.startsWith("/blog/") ? target.href.slice("/blog/".length) : ""
    if (targetSlug === postSlug) continue
    if (out.includes(`](${target.href})`)) continue
    const i = findPhrase(out, target.phrase)
    if (i === -1) continue
    out = `${out.slice(0, i)}[${out.slice(i, i + target.phrase.length)}](${target.href})${out.slice(i + target.phrase.length)}`
    used.add(target.phrase)
  }
  return out
}

/** Add one contextual link per phrase per article. */
export function addInternalLinks(content: string, postSlug: string): string {
  const used = new Set<string>()
  return content
    .split("\n\n")
    .map((block) => linkBlock(block, postSlug, used))
    .join("\n\n")
}
