import type {
  CompetitorProfile,
  CreatorArchetypeName,
  CreatorVideoItem,
  DimensionScore,
  ThumbnailCvSummary,
  TopicGapComparison,
  VideoFormat,
} from "./types"

export const STOP_WORDS = new Set([
  "how", "why", "what", "when", "where", "who", "did", "do", "does", "can", "could", "would", "should",
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "from", "by",
  "into", "about", "this", "that", "these", "those", "your", "my", "our", "his", "her", "their",
  "you", "we", "they", "them", "its", "is", "are", "was", "were", "be", "been", "being", "will",
  "just", "more", "most", "very", "here", "there", "have", "has", "had", "not", "all", "new",
  "video", "videos", "part", "episode", "ep", "full", "official", "youtube", "channel", "shorts",
  "short", "vs", "made", "make", "making", "get", "got", "one", "out", "over", "after", "before",
  "wrong", "right", "good", "bad", "best", "worst", "real", "true", "actually", "thing", "things",
  "time", "people", "need", "never", "always", "every", "really", "going", "still", "used", "using",
  "stopped", "stop", "start", "started", "finally", "already", "again", "back", "now", "way", "ways",
  "explained", "explains", "explain", "guide", "tutorial", "review", "update", "report", "news",
  "than", "much", "many", "some", "such", "even", "also", "only", "like", "know", "think", "thought",
  "ever", "then", "open", "free", "less", "self", "both", "same", "each", "own", "well", "down",
  "take", "give", "come", "went", "look", "hear", "tell", "show", "find", "found", "seen", "done",
  "goes", "gone", "keep", "kept", "long", "high", "fast", "hard", "easy", "wait", "live", "life",
  "work", "want", "dont", "cant", "didnt", "isnt", "wasnt", "werent", "doesnt", "couldnt", "wouldnt",
  "shouldnt", "everything", "anything", "nothing", "something", "everyone", "someone", "nobody",
  "weird", "weirder", "important", "different", "better", "biggest", "inside", "behind",
  "through", "across", "around", "against", "between", "during", "while", "without", "within",
  "above", "below", "until", "since", "almost", "later", "early", "soon", "today", "tomorrow",
  "yesterday", "year", "years", "month", "months", "week", "weeks", "days", "day", "hour", "hours",
  "happen", "happens", "happened", "happening", "change", "changed", "changes", "become", "became",
  "turn", "turned", "seem", "seems", "might", "must", "actually", "literally", "story", "stories",
  "first", "last", "next", "huge", "massive", "crazy", "insane", "best", "top", "big", "small",
  "world", "human", "humans", "dead", "died", "kill", "killed", "save", "saved", "watch", "check",
  "tried", "tested", "bought", "spent", "built", "build", "broke", "broken", "launch", "launched",
  "2023", "2024", "2025", "2026", "2027",
])

export function clamp(val: number, min = 0, max = 100): number {
  if (!Number.isFinite(val)) return min
  return Math.max(min, Math.min(max, val))
}

export function round(val: number, digits = 1): number {
  const f = 10 ** digits
  return Math.round(val * f) / f
}

export function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid]
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((a, b) => a + b, 0) / values.length
}

export function stdDev(values: number[]): number {
  if (values.length < 2) return 0
  const avg = mean(values)
  const variance = values.reduce((s, v) => s + (v - avg) ** 2, 0) / values.length
  return Math.sqrt(variance)
}

export function scoreToGrade(score: number): "S" | "A" | "B" | "C" | "D" {
  if (score >= 88) return "S"
  if (score >= 76) return "A"
  if (score >= 62) return "B"
  if (score >= 48) return "C"
  return "D"
}

export function formatCompact(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return "0"
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return String(Math.round(num))
}

export function parseIsoDurationSeconds(iso = ""): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (
    parseInt(m[1] || "0", 10) * 3600 +
    parseInt(m[2] || "0", 10) * 60 +
    parseInt(m[3] || "0", 10)
  )
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
  return `${m}:${String(rem).padStart(2, "0")}`
}

export function formatChannelAge(createdAt: string): { label: string; days: number } {
  const createdMs = new Date(createdAt).getTime()
  if (!Number.isFinite(createdMs)) return { label: "Unknown", days: 0 }
  const days = Math.max(1, Math.round((Date.now() - createdMs) / 86_400_000))
  const years = Math.floor(days / 365)
  const months = Math.floor((days % 365) / 30)
  if (years >= 1) {
    return { label: months > 0 ? `${years}y ${months}m` : `${years}y`, days }
  }
  if (months >= 1) return { label: `${months}m`, days }
  return { label: `${days}d`, days }
}

export function parseChannelIdentifier(rawInput: string): {
  type: "channelId" | "handle" | "query"
  value: string
} {
  let s = (rawInput || "").trim()
  if (!s) return { type: "query", value: "" }

  if (s.includes("?")) s = s.split("?")[0]
  if (s.includes("#")) s = s.split("#")[0]
  s = s.replace(/\/+$/, "")

  // Direct channel ID (UC...)
  if (/^UC[\w-]{20,24}$/.test(s)) {
    return { type: "channelId", value: s }
  }

  // URL parsing
  if (/youtube\.com|youtu\.be/i.test(s)) {
    const channelMatch = s.match(/\/channel\/(UC[\w-]{20,24})/i)
    if (channelMatch?.[1]) return { type: "channelId", value: channelMatch[1] }

    const handleMatch = s.match(/\/@([\w.-]+)/)
    if (handleMatch?.[1]) return { type: "handle", value: handleMatch[1] }

    const customMatch = s.match(/\/(?:c|user)\/([\w.-]+)/i)
    if (customMatch?.[1]) return { type: "query", value: customMatch[1] }

    const trailing = s.split("/").pop() || ""
    if (trailing.startsWith("@")) return { type: "handle", value: trailing.slice(1) }
    if (trailing) return { type: "query", value: trailing }
  }

  if (s.startsWith("@")) {
    return { type: "handle", value: s.slice(1).trim() }
  }

  if (/^[a-zA-Z0-9._-]{3,40}$/.test(s) && !s.includes(" ")) {
    return { type: "handle", value: s }
  }

  return { type: "query", value: s }
}

export function extractTopicTokens(title: string): string[] {
  return title
    .toLowerCase()
    .replace(/#\w+/g, " ")
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w))
    .slice(0, 8)
}

export function classifyTitleStructure(title: string): string {
  const t = title.trim()
  if (/^\s*\d+\b|\btop\s+\d+\b|\b\d+\s+(ways|reasons|mistakes|tips|things|days|hours|rules|secrets|steps)\b/i.test(t)) {
    return "Numbered / Constraint"
  }
  if (t.includes("?")) return "Curiosity Question"
  if (/^how\s+(i|we|to)\b/i.test(t)) return "How-To / Process"
  if (/^why\b/i.test(t)) return "Why / Thesis"
  if (/\b(vs\.?|versus)\b/i.test(t)) return "Comparison / Versus"
  if (/\b(i tried|i tested|i built|i spent|i bought|experiment|challenge)\b/i.test(t)) {
    return "Experiment / First-Person"
  }
  if (/\b(never|stopped|mistake|wrong|lied|broke|failed|worst|ruined|truth|secret|actually|real reason)\b/i.test(t)) {
    return "Contrarian / Tension"
  }
  if (/[:|]/.test(t)) return "Two-Part / Label"
  return "Direct Statement"
}

export function detectVideoFormat(durationSeconds: number, title: string): VideoFormat {
  if (/#shorts?\b/i.test(title)) return "short"
  if (durationSeconds > 0 && durationSeconds <= 62) return "short"
  return "long"
}

export function enrichVideos(
  rawVideos: Array<{
    videoId: string
    title: string
    description: string
    thumbnailUrl: string
    publishedAt: string
    durationSeconds: number
    views: number
    likes: number
    comments: number
  }>
): CreatorVideoItem[] {
  const now = Date.now()
  const base = rawVideos.map((v) => {
    const format = detectVideoFormat(v.durationSeconds, v.title)
    const tokens = extractTopicTokens(v.title)
    const ageDays = Math.max(
      1,
      Math.round((now - (new Date(v.publishedAt).getTime() || now)) / 86_400_000)
    )
    const eng = v.views > 0 ? round(((v.likes + v.comments) / v.views) * 100, 2) : 0
    return {
      ...v,
      ageDays,
      durationFormatted: formatDuration(v.durationSeconds),
      format,
      engagementRate: eng,
      performanceMultiple: 1,
      topicTokens: tokens,
      primaryTopic: tokens.slice(0, 2).join(" ") || "general",
      titleLength: v.title.length,
      isMobileSafe: v.title.length > 0 && v.title.length <= 52,
      hasNumber: /\d/.test(v.title),
      hasQuestion: v.title.includes("?"),
      hasContrastOrTension:
        /\b(never|stopped|mistake|wrong|truth|secret|actually|worst|ruined|failed|myth|vs|why|dead|broke|hidden|only)\b/i.test(
          v.title
        ),
      titleStructure: classifyTitleStructure(v.title),
    }
  })

  const longViews = base.filter((v) => v.format === "long" && v.views > 0).map((v) => v.views)
  const shortViews = base.filter((v) => v.format === "short" && v.views > 0).map((v) => v.views)
  const allViews = base.filter((v) => v.views > 0).map((v) => v.views)

  const overallMed = Math.max(1, median(allViews))
  const longMed = longViews.length >= 3 ? Math.max(1, median(longViews)) : overallMed
  const shortMed = shortViews.length >= 3 ? Math.max(1, median(shortViews)) : overallMed

  return base.map((v) => {
    const refMed = v.format === "short" ? shortMed : longMed
    const multiple = round(v.views / refMed, 2)
    return { ...v, performanceMultiple: multiple }
  })
}

export function computeUploadCadence(dates: string[]): {
  uploadsPerMonth: number
  avgGapDays: number | null
  consistencyCv: number | null
} {
  const ts = dates
    .map((d) => new Date(d).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => b - a)

  if (ts.length < 2) {
    return { uploadsPerMonth: ts.length, avgGapDays: null, consistencyCv: null }
  }

  const gaps: number[] = []
  for (let i = 0; i < ts.length - 1; i++) {
    const diff = (ts[i] - ts[i + 1]) / 86_400_000
    if (diff > 0.05 && diff < 365) gaps.push(diff)
  }
  if (gaps.length === 0) {
    return { uploadsPerMonth: Math.min(30, ts.length), avgGapDays: 1, consistencyCv: 0 }
  }

  const avgGap = mean(gaps)
  const sdGap = stdDev(gaps)
  const cv = avgGap > 0 ? round(sdGap / avgGap, 2) : null
  const spanDays = Math.max(7, (ts[0] - ts[ts.length - 1]) / 86_400_000)
  const perMonth = round((ts.length / spanDays) * 30, 1)

  return {
    uploadsPerMonth: Math.min(120, Math.max(0.2, perMonth)),
    avgGapDays: round(avgGap, 1),
    consistencyCv: cv,
  }
}

export function computeMomentum(videos: CreatorVideoItem[]): {
  trendDirection: "rising" | "steady" | "cooling" | "insufficient_data"
  recentMedian: number
  historicalMedian: number
  momentumPct: number | null
} {
  // Prefer long-form videos to avoid Shorts skewing baseline trend
  const longs = videos.filter((v) => v.format === "long" && v.views > 0)
  const pool = (longs.length >= 8 ? longs : videos.filter((v) => v.views > 0)).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )

  // Exclude ultra-fresh videos (< 3 days) when computing mature momentum if enough remain
  const mature = pool.filter((v) => v.ageDays >= 3)
  const working = mature.length >= 6 ? mature : pool
  if (working.length < 6) {
    const m = Math.round(median(working.map((v) => v.views)))
    return { trendDirection: "insufficient_data", recentMedian: m, historicalMedian: m, momentumPct: null }
  }

  const split = Math.max(3, Math.floor(working.length * 0.3))
  const recent = working.slice(0, split).map((v) => v.views)
  const older = working.slice(split).map((v) => v.views)
  const recentMed = Math.round(median(recent))
  const olderMed = Math.max(1, Math.round(median(older)))
  const pct = round(((recentMed - olderMed) / olderMed) * 100, 1)

  let trendDirection: "rising" | "steady" | "cooling" = "steady"
  if (pct >= 18) trendDirection = "rising"
  else if (pct <= -18) trendDirection = "cooling"

  return { trendDirection, recentMedian: recentMed, historicalMedian: olderMed, momentumPct: pct }
}

export function deriveCreatorArchetype(params: {
  videos: CreatorVideoItem[]
  primaryNiche: string
  uploadsPerMonth: number
  avgEngagementRate: number
  breakoutFrequencyPct: number
  shortsSharePct: number
  typicalDurationSec: number
}): { name: CreatorArchetypeName; tagline: string; signals: string[] } {
  const { videos, primaryNiche, uploadsPerMonth, avgEngagementRate, breakoutFrequencyPct, shortsSharePct, typicalDurationSec } = params
  const structures = videos.reduce<Record<string, number>>((acc, v) => {
    acc[v.titleStructure] = (acc[v.titleStructure] || 0) + 1
    return acc
  }, {})
  const total = Math.max(1, videos.length)
  const expShare = (structures["Experiment / First-Person"] || 0) / total
  const tensionShare = (structures["Contrarian / Tension"] || 0) / total
  const howWhyShare =
    ((structures["How-To / Process"] || 0) + (structures["Why / Thesis"] || 0)) / total
  const nicheLower = primaryNiche.toLowerCase()

  const signals: string[] = []
  if (expShare >= 0.2) {
    signals.push(`${Math.round(expShare * 100)}% experiment/first-person title framing`)
    if (avgEngagementRate >= 3) signals.push(`${avgEngagementRate}% avg engagement`)
    return {
      name: "The Experimenter",
      tagline: "Earns clicks through hands-on tests, proof, and outcome-driven titles.",
      signals: signals.slice(0, 3),
    }
  }

  if (nicheLower.includes("education") || nicheLower.includes("history") || nicheLower.includes("science") || howWhyShare >= 0.45) {
    signals.push(`${Math.round(howWhyShare * 100)}% explanatory (How/Why) titles`)
    signals.push(`Primary niche: ${primaryNiche}`)
    return {
      name: "The Educational Authority",
      tagline: "Builds trust and repeat viewership through clear mental models and explanations.",
      signals: signals.slice(0, 3),
    }
  }

  if (typicalDurationSec >= 720 && (nicheLower.includes("documentary") || nicheLower.includes("story") || tensionShare >= 0.2)) {
    signals.push(`${formatDuration(typicalDurationSec)} typical video length`)
    signals.push(`${Math.round(tensionShare * 100)}% curiosity/tension framing`)
    return {
      name: "The Story Architect",
      tagline: "Turns deep subjects into high-retention narrative arcs and tension-filled setups.",
      signals: signals.slice(0, 3),
    }
  }

  if (tensionShare >= 0.28 || breakoutFrequencyPct >= 25) {
    signals.push(`${Math.round(tensionShare * 100)}% contrarian/tension title structures`)
    signals.push(`${Math.round(breakoutFrequencyPct)}% breakout rate (≥2× median)`)
    return {
      name: "The Attention Engineer",
      tagline: "Engineered for high-stakes curiosity gaps and breakout Browse performance.",
      signals: signals.slice(0, 3),
    }
  }

  if (avgEngagementRate >= 4.5 && videos.some((v) => v.comments > 20)) {
    signals.push(`${avgEngagementRate}% engagement rate (strong audience resonance)`)
    signals.push(`Consistent audience dialogue in comments`)
    return {
      name: "The Community Builder",
      tagline: "Drives loyalty and conversation density well above typical view-to-comment norms.",
      signals: signals.slice(0, 3),
    }
  }

  if (uploadsPerMonth >= 12 || shortsSharePct >= 60) {
    signals.push(`${uploadsPerMonth} uploads/month cadence`)
    signals.push(`${Math.round(shortsSharePct)}% Shorts share`)
    return {
      name: "The Entertainment Machine",
      tagline: "Sustains feed presence through high-velocity publishing and rapid hook iteration.",
      signals: signals.slice(0, 3),
    }
  }

  if (uploadsPerMonth >= 6 && videos.some((v) => v.ageDays <= 14 && v.performanceMultiple >= 1.5)) {
    signals.push(`${uploadsPerMonth} uploads/month tracking active topics`)
    signals.push(`Recent timely uploads beating baseline`)
    return {
      name: "The Trend Chaser",
      tagline: "Captures momentum spikes by responding rapidly to timely niche developments.",
      signals: signals.slice(0, 3),
    }
  }

  return {
    name: "The Niche Specialist",
    tagline: "Owns a focused subject lane with dedicated repeat audience intent.",
    signals: [`Focused on ${primaryNiche}`, `${uploadsPerMonth} uploads/month cadence`],
  }
}

export function buildTopicGapComparisons(
  targetVideos: CreatorVideoItem[],
  targetSubs: number,
  competitors: CompetitorProfile[]
): TopicGapComparison[] {
  const safeTargetSubs = Math.max(100, targetSubs)

  // Build topic frequency map across competitors + target
  const tokenStats = new Map<
    string,
    {
      targetViews: number[]
      compViews: number[]
      compNorm: number[]
      compChannels: Set<string>
    }
  >()

  for (const v of targetVideos) {
    // Only compare long-form with long-form for fairness when target has long-form
    for (const tok of new Set(v.topicTokens)) {
      const entry = tokenStats.get(tok) || {
        targetViews: [],
        compViews: [],
        compNorm: [],
        compChannels: new Set<string>(),
      }
      entry.targetViews.push(v.views)
      tokenStats.set(tok, entry)
    }
  }

  for (const comp of competitors) {
    const compSubs = Math.max(100, comp.subscriberCount)
    for (const cv of comp.sampleVideos) {
      for (const tok of new Set(cv.topicTokens)) {
        const entry = tokenStats.get(tok) || {
          targetViews: [],
          compViews: [],
          compNorm: [],
          compChannels: new Set<string>(),
        }
        entry.compViews.push(cv.views)
        entry.compNorm.push(cv.views / compSubs)
        entry.compChannels.add(comp.title)
        tokenStats.set(tok, entry)
      }
    }
  }

  const comparisons: TopicGapComparison[] = []
  for (const [topic, stat] of tokenStats.entries()) {
    if (topic.length < 3 || stat.compViews.length < 2) continue
    const compMed = Math.round(median(stat.compViews))
    const compNormMed = median(stat.compNorm)
    const targetMed = stat.targetViews.length > 0 ? Math.round(median(stat.targetViews)) : null
    const targetNormMed = stat.targetViews.length > 0 ? median(stat.targetViews) / safeTargetSubs : null

    const channels = Array.from(stat.compChannels).slice(0, 3)

    if (targetMed === null) {
      if (stat.compChannels.size >= 2 || stat.compViews.length >= 3) {
        comparisons.push({
          topic,
          targetVideoCount: 0,
          targetMedianViews: null,
          competitorVideoCount: stat.compViews.length,
          competitorMedianViews: compMed,
          competitorChannels: channels,
          normalizedRatio: null,
          verdict: "untapped_gap",
          evidence: `${stat.compViews.length} peer uploads hit ${formatCompact(compMed)} median views — 0 recent uploads from you.`,
        })
      }
    } else if (targetNormMed && targetNormMed > 0) {
      const ratio = round(compNormMed / targetNormMed, 2)
      const verdict: TopicGapComparison["verdict"] =
        ratio >= 1.25 ? "competitor_edge" : ratio <= 0.8 ? "target_edge" : "competitor_edge"
      if (ratio >= 1.25 || ratio <= 0.8) {
        comparisons.push({
          topic,
          targetVideoCount: stat.targetViews.length,
          targetMedianViews: targetMed,
          competitorVideoCount: stat.compViews.length,
          competitorMedianViews: compMed,
          competitorChannels: channels,
          normalizedRatio: ratio,
          verdict,
          evidence:
            verdict === "competitor_edge"
              ? `Peers hit ${formatCompact(compMed)} med (${ratio}× per sub) vs your ${formatCompact(targetMed)} med.`
              : `You pull ${formatCompact(targetMed)} med — ahead of peers (${formatCompact(compMed)}) per sub.`,
        })
      }
    }
  }

  return comparisons
    .sort((a, b) => {
      const scoreA =
        (a.verdict === "competitor_edge" ? 3 : a.verdict === "untapped_gap" ? 2 : 1) *
        a.competitorMedianViews
      const scoreB =
        (b.verdict === "competitor_edge" ? 3 : b.verdict === "untapped_gap" ? 2 : 1) *
        b.competitorMedianViews
      return scoreB - scoreA
    })
    .slice(0, 8)
}

export function computeDimensionScorecard(params: {
  videos: CreatorVideoItem[]
  subscriberCount: number
  uploadsPerMonth: number
  consistencyCv: number | null
  longFormSharePct: number
  shortsSharePct: number
  momentum: ReturnType<typeof computeMomentum>
  competitors: CompetitorProfile[]
  thumbnailCv?: ThumbnailCvSummary | null
}): {
  overallScore: number
  grade: "S" | "A" | "B" | "C" | "D"
  dimensions: DimensionScore[]
  metrics: {
    medianViews: number
    viewsPerSubRatio: number
    breakoutFrequencyPct: number
    avgEngagementRate: number
    avgLikesPer1kViews: number
    avgCommentsPer1kViews: number
    titleDiversityScore: number
    mobileSafePct: number
    avgTitleLength: number
    targetNormalizedViewsPerSub: number
    peerMedianViewsPerSub: number
    targetPositionRank: number
  }
} {
  const { videos, subscriberCount, uploadsPerMonth, consistencyCv, longFormSharePct, shortsSharePct, momentum, competitors, thumbnailCv } = params
  const safeSubs = Math.max(100, subscriberCount)
  const validViews = videos.filter((v) => v.views > 0).map((v) => v.views)
  const medViews = Math.round(median(validViews))
  const viewsPerSub = round(medViews / safeSubs, 3)

  const breakouts = videos.filter((v) => v.performanceMultiple >= 2.0)
  const breakoutFreqPct = videos.length > 0 ? round((breakouts.length / videos.length) * 100, 1) : 0

  const engValues = videos.filter((v) => v.views >= 50).map((v) => v.engagementRate)
  const avgEng = round(mean(engValues), 2)
  const likesPer1k = round(
    mean(videos.filter((v) => v.views >= 50).map((v) => (v.likes / v.views) * 1000)),
    1
  )
  const commentsPer1k = round(
    mean(videos.filter((v) => v.views >= 50).map((v) => (v.comments / v.views) * 1000)),
    2
  )

  // A. Content Performance (20%)
  const vpsScore = clamp(Math.log10(Math.max(0.01, viewsPerSub) * 100 + 1) * 42)
  const viewLogSpread = validViews.length >= 3 ? stdDev(validViews.map((v) => Math.log10(v + 1))) : 0.4
  const consistencyPerf = clamp(100 - viewLogSpread * 55)
  const breakoutBonus = clamp(breakoutFreqPct * 2.8, 0, 100)
  const contentPerfScore = Math.round(
    clamp(vpsScore * 0.45 + consistencyPerf * 0.3 + breakoutBonus * 0.25)
  )

  // B. Title Intelligence (15%)
  const mobileSafePct = videos.length > 0 ? round((videos.filter((v) => v.isMobileSafe).length / videos.length) * 100, 0) : 0
  const avgTitleLen = Math.round(mean(videos.map((v) => v.titleLength)))
  const hookSignalPct =
    videos.length > 0
      ? round(
          (videos.filter((v) => v.hasNumber || v.hasQuestion || v.hasContrastOrTension).length /
            videos.length) *
            100,
          0
        )
      : 0
  const uniqueStructures = new Set(videos.map((v) => v.titleStructure)).size
  const titleDiversityScore = Math.round(clamp((uniqueStructures / Math.min(6, Math.max(1, videos.length))) * 100))
  const winnerMobilePct =
    breakouts.length > 0
      ? (breakouts.filter((v) => v.isMobileSafe).length / breakouts.length) * 100
      : mobileSafePct
  const titleIntelScore = Math.round(
    clamp(mobileSafePct * 0.35 + hookSignalPct * 0.3 + titleDiversityScore * 0.2 + winnerMobilePct * 0.15)
  )

  // C. Thumbnail Intelligence (10% baseline unless CV pixels measured -> 12%)
  let thumbScore = 62
  let thumbSummary = "Estimated from high-resolution thumbnail availability and visual diversity cues. Open in browser for live pixel CV telemetry (no CTR assumed)."
  let thumbAvail: DimensionScore["dataAvailability"] = "partial"
  let thumbMetrics: Array<{ label: string; value: string }> = [
    { label: "HD Thumbnails", value: `${videos.filter((v) => /maxres|hq|sd/i.test(v.thumbnailUrl)).length}/${videos.length}` },
    { label: "CTR Status", value: "Private (not inferred)" },
  ]
  if (thumbnailCv && thumbnailCv.sampleCount > 0) {
    const contrastPts = clamp((thumbnailCv.avgContrastRatio / 7) * 100)
    const safeCornerPts = clamp(100 - thumbnailCv.avgBottomRightClutter * 2.5)
    const edgeSweet =
      thumbnailCv.avgEdgeDensity >= 10 && thumbnailCv.avgEdgeDensity <= 32
        ? 92
        : clamp(100 - Math.abs(thumbnailCv.avgEdgeDensity - 21) * 3)
    thumbScore = Math.round(
      clamp(contrastPts * 0.35 + safeCornerPts * 0.25 + edgeSweet * 0.2 + thumbnailCv.consistencyScore * 0.2)
    )
    thumbSummary = thumbnailCv.topVisualNote
    thumbAvail = "measured"
    thumbMetrics = [
      { label: "Avg Contrast", value: `${thumbnailCv.avgContrastRatio}:1` },
      { label: "Corner Safety", value: `${Math.round(safeCornerPts)}/100` },
      { label: "Visual Consistency", value: `${thumbnailCv.consistencyScore}/100` },
      { label: "CTR Status", value: "Private (not inferred)" },
    ]
  } else {
    // Deterministic metadata-only proxy: HD thumbnail presence + clear topic branding
    const hdPct =
      videos.length > 0
        ? (videos.filter((v) => /maxresdefault|hqdefault|sddefault/i.test(v.thumbnailUrl)).length /
            videos.length) *
          100
        : 0
    thumbScore = Math.round(clamp(48 + hdPct * 0.2))
  }

  // D. Publishing Strategy (12%)
  const freqScore =
    uploadsPerMonth >= 4 && uploadsPerMonth <= 24
      ? 88 + Math.min(12, (uploadsPerMonth - 4) * 0.6)
      : uploadsPerMonth >= 2
      ? 62 + (uploadsPerMonth - 2) * 12
      : uploadsPerMonth > 24
      ? 84
      : clamp(uploadsPerMonth * 30)
  const schedScore =
    consistencyCv !== null ? clamp(100 - consistencyCv * 48) : 50
  const formatClarity = Math.max(longFormSharePct, shortsSharePct) >= 65 ? 88 : 68
  const publishingScore = Math.round(clamp(freqScore * 0.45 + schedScore * 0.35 + formatClarity * 0.2))

  // E. Audience Resonance (13%)
  const engScore = clamp((avgEng / 5.5) * 100)
  const commentScore = clamp((commentsPer1k / 3.5) * 100)
  const resonanceScore = Math.round(clamp(engScore * 0.5 + commentScore * 0.25 + vpsScore * 0.25))

  // F. Content Strategy (10%)
  const allTokens = videos.flatMap((v) => v.topicTokens)
  const uniqueTokens = new Set(allTokens).size
  const tokenFreq = new Map<string, number>()
  for (const t of allTokens) tokenFreq.set(t, (tokenFreq.get(t) || 0) + 1)
  const recurringTopics = Array.from(tokenFreq.values()).filter((c) => c >= 3).length
  const seriesScore = clamp(recurringTopics * 18, 25, 95)
  const focusRatio = allTokens.length > 0 ? clamp(100 - (uniqueTokens / allTokens.length) * 65) : 50
  const strategyScore = Math.round(clamp(seriesScore * 0.45 + focusRatio * 0.35 + titleDiversityScore * 0.2))

  // G. Growth Momentum (10%)
  let momentumScore = 55
  if (momentum.momentumPct !== null) {
    momentumScore = Math.round(clamp(55 + momentum.momentumPct * 0.85))
  } else if (breakoutFreqPct >= 20) {
    momentumScore = 72
  }

  // H. Competitive Position (10%)
  const peerVps = competitors.map((c) => c.medianViewsPerSub).filter((n) => n > 0)
  const peerMedianVps = peerVps.length > 0 ? round(median(peerVps), 3) : viewsPerSub
  const allRanked = [
    { isTarget: true, vps: viewsPerSub },
    ...competitors.map((c) => ({ isTarget: false, vps: c.medianViewsPerSub })),
  ].sort((a, b) => b.vps - a.vps)
  const targetRank = Math.max(1, allRanked.findIndex((r) => r.isTarget) + 1)
  const competitiveRatio = peerMedianVps > 0 ? viewsPerSub / peerMedianVps : 1
  const competitiveScore =
    competitors.length > 0
      ? Math.round(clamp(50 + Math.log2(Math.max(0.125, competitiveRatio)) * 22))
      : 55

  const dimensions: DimensionScore[] = [
    {
      key: "contentPerformance",
      label: "Content Performance",
      shortLabel: "Performance",
      score: contentPerfScore,
      grade: scoreToGrade(contentPerfScore),
      weight: 0.2,
      summary: `Median ${formatCompact(medViews)} views (${round(viewsPerSub * 100, 1)}% of subscriber count) with ${breakoutFreqPct}% breakout rate.`,
      formula: "45% log-scaled Views/Subs + 30% view consistency + 25% breakout frequency (≥2× median).",
      metrics: [
        { label: "Median Views", value: formatCompact(medViews) },
        { label: "Views / Subs", value: `${round(viewsPerSub * 100, 1)}%` },
        { label: "Breakout Rate", value: `${breakoutFreqPct}%` },
      ],
      dataAvailability: "measured",
    },
    {
      key: "titleIntelligence",
      label: "Title Intelligence",
      shortLabel: "Titles",
      score: titleIntelScore,
      grade: scoreToGrade(titleIntelScore),
      weight: 0.15,
      summary: `${mobileSafePct}% mobile-safe (≤52c), ${hookSignalPct}% carry hook triggers, avg length ${avgTitleLen} chars.`,
      formula: "35% mobile-safe (≤52c) + 30% hook signals (number/question/tension) + 20% structure diversity + 15% breakout mobile fit.",
      metrics: [
        { label: "Mobile Safe", value: `${mobileSafePct}%` },
        { label: "Avg Length", value: `${avgTitleLen}c` },
        { label: "Diversity", value: `${titleDiversityScore}/100` },
      ],
      dataAvailability: "measured",
    },
    {
      key: "thumbnailIntelligence",
      label: "Thumbnail Intelligence",
      shortLabel: "Thumbnails",
      score: thumbScore,
      grade: scoreToGrade(thumbScore),
      weight: 0.1,
      summary: thumbSummary,
      formula: "Live browser pixel CV: 35% WCAG contrast + 25% corner safe-zone + 20% edge hierarchy + 20% visual consistency. CTR never assumed.",
      metrics: thumbMetrics,
      dataAvailability: thumbAvail,
    },
    {
      key: "publishingStrategy",
      label: "Publishing Strategy",
      shortLabel: "Publishing",
      score: publishingScore,
      grade: scoreToGrade(publishingScore),
      weight: 0.12,
      summary: `${uploadsPerMonth} uploads/month (${Math.round(longFormSharePct)}% long-form / ${Math.round(shortsSharePct)}% Shorts).`,
      formula: "45% upload cadence + 35% schedule regularity (inverse gap CV) + 20% format focus.",
      metrics: [
        { label: "Cadence", value: `${uploadsPerMonth}/mo` },
        { label: "Gap CV", value: consistencyCv !== null ? String(consistencyCv) : "N/A" },
        { label: "Format Mix", value: `${Math.round(longFormSharePct)}%L / ${Math.round(shortsSharePct)}%S` },
      ],
      dataAvailability: "measured",
    },
    {
      key: "audienceResonance",
      label: "Audience Resonance",
      shortLabel: "Resonance",
      score: resonanceScore,
      grade: scoreToGrade(resonanceScore),
      weight: 0.13,
      summary: `${avgEng}% avg engagement (${likesPer1k} likes & ${commentsPer1k} comments per 1K views).`,
      formula: "50% engagement rate (vs 5.5% benchmark) + 25% comments/1K views + 25% views/subs reach.",
      metrics: [
        { label: "Engagement", value: `${avgEng}%` },
        { label: "Likes / 1K", value: String(likesPer1k) },
        { label: "Comments / 1K", value: String(commentsPer1k) },
      ],
      dataAvailability: "measured",
    },
    {
      key: "contentStrategy",
      label: "Content Strategy",
      shortLabel: "Strategy",
      score: strategyScore,
      grade: scoreToGrade(strategyScore),
      weight: 0.1,
      summary: `${recurringTopics} recurring content pillar(s) across ${uniqueTokens} distinct topic signals.`,
      formula: "45% recurring series/pillars (≥3 videos) + 35% topic focus + 20% title frame diversity.",
      metrics: [
        { label: "Pillars", value: String(recurringTopics) },
        { label: "Topic Tokens", value: String(uniqueTokens) },
        { label: "Format Mix", value: Math.max(longFormSharePct, shortsSharePct) >= 65 ? "Focused" : "Split" },
      ],
      dataAvailability: "measured",
    },
    {
      key: "growthMomentum",
      label: "Growth Momentum",
      shortLabel: "Momentum",
      score: momentumScore,
      grade: scoreToGrade(momentumScore),
      weight: 0.1,
      summary:
        momentum.momentumPct !== null
          ? `Recent uploads are ${momentum.momentumPct >= 0 ? "+" : ""}${momentum.momentumPct}% vs historical median (${formatCompact(momentum.recentMedian)} vs ${formatCompact(momentum.historicalMedian)}).`
          : "Limited upload history — momentum baseline needs at least 6 uploads.",
      formula: "55 baseline + 0.85 × (% change of recent 30% median vs older 70% median views, clamped 0–100).",
      metrics: [
        { label: "Recent Med.", value: formatCompact(momentum.recentMedian) },
        { label: "Older Med.", value: formatCompact(momentum.historicalMedian) },
        { label: "Trend", value: momentum.momentumPct !== null ? `${momentum.momentumPct > 0 ? "+" : ""}${momentum.momentumPct}%` : "N/A" },
      ],
      dataAvailability: momentum.momentumPct !== null ? "measured" : "partial",
    },
    {
      key: "competitivePosition",
      label: "Competitive Position",
      shortLabel: "Position",
      score: competitiveScore,
      grade: scoreToGrade(competitiveScore),
      weight: 0.1,
      summary:
        competitors.length > 0
          ? `Ranked #${targetRank} of ${competitors.length + 1} comparable channels on normalized views/subscriber.`
          : "No comparable peer baseline retrieved yet.",
      formula: "50 + 22 × log₂(target views/sub ÷ peer median views/sub), normalized for channel size.",
      metrics: [
        { label: "Peer Rank", value: competitors.length > 0 ? `#${targetRank}/${competitors.length + 1}` : "N/A" },
        { label: "Your V/S", value: `${round(viewsPerSub * 100, 1)}%` },
        { label: "Peer V/S", value: `${round(peerMedianVps * 100, 1)}%` },
      ],
      dataAvailability: competitors.length > 0 ? "measured" : "partial",
    },
  ]

  const overallScore = Math.round(
    dimensions.reduce((sum, d) => sum + d.score * d.weight, 0) /
      dimensions.reduce((sum, d) => sum + d.weight, 0)
  )

  return {
    overallScore,
    grade: scoreToGrade(overallScore),
    dimensions,
    metrics: {
      medianViews: medViews,
      viewsPerSubRatio: viewsPerSub,
      breakoutFrequencyPct: breakoutFreqPct,
      avgEngagementRate: avgEng,
      avgLikesPer1kViews: likesPer1k,
      avgCommentsPer1kViews: commentsPer1k,
      titleDiversityScore,
      mobileSafePct,
      avgTitleLength: avgTitleLen,
      targetNormalizedViewsPerSub: viewsPerSub,
      peerMedianViewsPerSub: peerMedianVps,
      targetPositionRank: targetRank,
    },
  }
}

export function buildXShareUrl(params: {
  score: number
  archetype: string
  opportunity: string
  reportUrl: string
}): string {
  const shortOpp = params.opportunity.replace(/\s+/g, " ").trim().slice(0, 110)
  const text = `I just got my YouTube Creator Report Card from PreYT.\n\nMy Creator Score: ${params.score}/100\nMy Creator Archetype: ${params.archetype}\nMy biggest growth opportunity: ${shortOpp}\n\nAnalyze your channel: ${params.reportUrl}`
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
}
