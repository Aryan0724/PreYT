/**
 * lib/angle-insights.ts
 *
 * Local, instant packaging forensics + mobile-safe angle remix helpers.
 * Guardrails:
 * - Mobile-safe titles strictly <= 52 chars
 * - Thumbnail overlay text strictly 2–4 words, never duplicates the title verbatim
 * - No generic AI-slop templates ("Complete Guide", "Ultimate Guide", "for Beginners", etc.)
 */

export interface TitleAnatomy {
  length: number
  mobileVisible: string
  mobileTruncated: string
  isTruncatedOnMobile: boolean
  triggers: Array<{ label: string; kind: "positive" | "warning" }>
  topicCore: string
  score: number
}

export interface RemixedAngle {
  id: string
  label: "Curiosity Gap" | "Contrarian / Stakes" | "Specific Proof"
  title: string
  thumbText: string
  hook10s: string
  whyItWorks: string
}

export interface MistakeFix {
  flaw: string
  rewrite: string
  thumbText: string
  reason: string
}

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "into", "about", "that", "this", "these", "those",
  "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "how", "why", "what", "when", "where", "who", "your",
  "you", "we", "our", "they", "their", "its", "it", "most", "very", "just",
  "entire", "real", "full", "story", "theory", "mystery", "documentary",
  "unexplained", "official", "explained",
])

export function clampMobileTitle(raw: string, maxLen = 52): string {
  const cleaned = raw
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .replace(/\s*\|\s*.*$/, "")
    .replace(/\s+/g, " ")
    .trim()
  if (cleaned.length <= maxLen) return cleaned
  const sliced = cleaned.slice(0, maxLen)
  const lastSpace = sliced.lastIndexOf(" ")
  const trimmed = lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced
  return trimmed.replace(/[:,\-–—|]+$/, "").trim()
}

export function extractTopicCore(rawTitle: string): string {
  const main = rawTitle
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .split("|")[0]
    .replace(/\s*\(.*?\)\s*/g, " ")
    .replace(/[^\w\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  const words = main.split(" ").filter(Boolean)
  const keywords = words.filter((w) => {
    const lw = w.toLowerCase()
    return w.length >= 3 && !STOP_WORDS.has(lw)
  })

  if (keywords.length >= 2) {
    return keywords.slice(0, 4).join(" ")
  }
  return main.split(" ").slice(0, 4).join(" ") || "This Topic"
}

function toCompactTitleCase(text: string): string {
  const small = new Set(["a", "an", "and", "of", "the", "in", "on", "to", "for", "vs", "by", "from"])
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, idx) => {
      if (/^[A-Z0-9]{2,}$/.test(w)) return w
      const lw = w.toLowerCase()
      if (idx > 0 && small.has(lw)) return lw
      return lw.charAt(0).toUpperCase() + lw.slice(1)
    })
    .join(" ")
}

function buildThumbText(core: string, fallback: string): string {
  const words = core
    .replace(/[^\w\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()))
  if (words.length >= 2) {
    return words.slice(0, 2).join(" ").toUpperCase()
  }
  return fallback.toUpperCase()
}

export function analyzeTitleAnatomy(title: string): TitleAnatomy {
  const clean = (title || "").trim()
  const cutoff = 50
  const isTruncatedOnMobile = clean.length > cutoff
  const mobileVisible = isTruncatedOnMobile ? clean.slice(0, cutoff) : clean
  const mobileTruncated = isTruncatedOnMobile ? clean.slice(cutoff) : ""

  const triggers: TitleAnatomy["triggers"] = []
  let score = 58

  if (/\?/.test(clean) || /^(how|why|what|did|can|is|will)\b/i.test(clean)) {
    triggers.push({ label: "Open curiosity question", kind: "positive" })
    score += 12
  }
  if (/\d/.test(clean)) {
    triggers.push({ label: "Specific number anchor", kind: "positive" })
    score += 8
  }
  if (/\b(never|wrong|stopped|lost|secret|truth|hidden|mistake|actually|inside|origin|first|last|died|vanished)\b/i.test(clean)) {
    triggers.push({ label: "High-stakes / contrast word", kind: "positive" })
    score += 9
  }
  if (clean.length >= 30 && clean.length <= 52) {
    triggers.push({ label: "Fits mobile feed without cutoff", kind: "positive" })
    score += 10
  } else if (clean.length > 54) {
    triggers.push({ label: `Truncates after ${cutoff} chars on phone`, kind: "warning" })
    score -= 10
  }
  if (/\|/.test(clean)) {
    triggers.push({ label: "Pipe suffix dilutes mobile punch", kind: "warning" })
    score -= 6
  }
  if (/[\u{1F300}-\u{1FAFF}]/gu.test(clean)) {
    triggers.push({ label: "Emoji eats mobile character budget", kind: "warning" })
    score -= 4
  }
  if (/\b(ep\.?\s*\d+|part\s*\d+|episode\s*\d+|vlog\s*#?\d+)\b/i.test(clean)) {
    triggers.push({ label: "Series label hides value for new viewers", kind: "warning" })
    score -= 8
  }

  return {
    length: clean.length,
    mobileVisible,
    mobileTruncated,
    isTruncatedOnMobile,
    triggers,
    topicCore: extractTopicCore(clean),
    score: Math.max(25, Math.min(98, score)),
  }
}

export function generateRemixedAngles(params: {
  sourceTitle: string
  niche: string
  channelName?: string
}): RemixedAngle[] {
  const core = toCompactTitleCase(extractTopicCore(params.sourceTitle))
  const coreShort = core.split(/\s+/).slice(0, 3).join(" ")
  const thumbBase = buildThumbText(coreShort, "WHOA")

  const curiosity = clampMobileTitle(`Why Nobody Explains ${coreShort}`)
  const contrarian = clampMobileTitle(`What We Got Wrong About ${coreShort}`)
  const proof = clampMobileTitle(`3 Clues That Explain ${coreShort}`)

  return [
    {
      id: "curiosity",
      label: "Curiosity Gap",
      title: curiosity,
      thumbText: `${thumbBase} GAP`.split(/\s+/).slice(0, 3).join(" "),
      hook10s: `"Most videos on ${coreShort.toLowerCase()} repeat the same headline — here's the one missing piece that actually flips the timeline."`,
      whyItWorks: "Opens an immediate unanswered question inside 45 characters without copying the source title.",
    },
    {
      id: "contrarian",
      label: "Contrarian / Stakes",
      title: contrarian,
      thumbText: "MYTH BUSTED",
      hook10s: `"Everything you were told about ${coreShort.toLowerCase()} leaves out one uncomfortable detail. Let's look at the actual evidence."`,
      whyItWorks: "Challenges an assumption viewers already hold, which stops passive scrolling faster than neutral summaries.",
    },
    {
      id: "proof",
      label: "Specific Proof",
      title: proof,
      thumbText: "3 KEY CLUES",
      hook10s: `"Three separate clues point to the same conclusion about ${coreShort.toLowerCase()} — and the third one changes how you read the first two."`,
      whyItWorks: "Uses a concrete number to signal structured payoff while staying well under the 52-char mobile cutoff.",
    },
  ]
}

export function generateMistakeFixes(sourceTitle: string): MistakeFix[] {
  const core = toCompactTitleCase(extractTopicCore(sourceTitle || "this topic"))
  const coreShort = core.split(/\s+/).slice(0, 3).join(" ")
  const anatomy = analyzeTitleAnatomy(sourceTitle || "")
  const mainFlaw =
    anatomy.triggers.find((t) => t.kind === "warning")?.label ||
    "Weak opening hook that delays the viewer payoff"

  return [
    {
      flaw: mainFlaw,
      rewrite: clampMobileTitle(`The Real Reason ${coreShort} Happened`),
      thumbText: "NOT AN ACCIDENT",
      reason: "Front-loads the payoff in under 45 chars and drops filler suffixes or emojis.",
    },
    {
      flaw: "Low curiosity tension on small phone screens",
      rewrite: clampMobileTitle(`How ${coreShort} Changed Everything`),
      thumbText: "TURNING POINT",
      reason: "Short, readable at a glance on mobile, with a clear before/after contrast.",
    },
  ]
}

export const THUMBNAIL_SAFE_ZONE_CHECKLIST = [
  "One dominant focal subject occupying 45–60% of the frame.",
  "Keep faces, text, and arrows out of the bottom-right duration badge (~24% × 26%).",
  "Use 2–4 bold words max — never repeat your video title verbatim.",
  "High contrast foreground vs. background so it reads clearly at phone feed size (~180px wide).",
]
