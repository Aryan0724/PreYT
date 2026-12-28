import { NextResponse } from "next/server"
import { z } from "zod"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { callGeminiJson } from "@/lib/server/gemini-json"
import { consumeCreditsForRequest, creditErrorResponse, isMasterPipelineRequest } from "@/lib/server/credits"
import { parseJsonBody, rejectUntrustedWebhookSignature } from "@/lib/server/validation"

const ideasRequestSchema = z
  .object({
    topic: z.string().trim().max(250).optional(),
    query: z.string().trim().max(250).optional(),
    topic_slug: z.string().trim().max(250).optional(),
    region: z.string().trim().max(12).optional(),
  })
  .strict()
  .refine(
    (data) => Boolean((data.topic || data.query || data.topic_slug || "").trim()),
    { message: "Provide a non-empty 'topic', 'query', or 'topic_slug'." }
  )

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface ReferenceVideoItem {
  video_id: string
  title: string
  channel_name: string
  video_views: number
  channel_avg_views: number
  performance_ratio: number
  performance_status: "good" | "average" | "bad"
  how_or_why: string
  thumbnail_url: string
  youtube_url: string
  published_at: string
}

interface GeneratedTitleIdea {
  idea_id: string
  topic: string
  angle: string
  title_concept: string
  thumbnail_text?: string
  format: string
  audience: string
  hook: string
  why_now: string
  evidence: string
}

const SMALL_WORDS = new Set([
  "a", "an", "and", "as", "at", "but", "by", "for", "from", "in",
  "into", "of", "on", "or", "the", "to", "vs", "with",
])

const BASE_VERB_MAP: Record<string, string> = {
  invented: "invent",
  discovered: "discover",
  created: "create",
  made: "make",
  built: "build",
  started: "start",
  changed: "change",
  lost: "lose",
  found: "find",
  used: "use",
  kept: "keep",
  learned: "learn",
  stopped: "stop",
  caused: "cause",
  ruined: "ruin",
  saved: "save",
  won: "win",
  broke: "break",
  killed: "kill",
  led: "lead",
}

function toTitleCase(input: string): string {
  const words = input.trim().split(/\s+/).filter(Boolean)
  return words
    .map((w, idx) => {
      const lower = w.toLowerCase()
      if (idx > 0 && idx < words.length - 1 && SMALL_WORDS.has(lower)) {
        return lower
      }
      if (/^[A-Z0-9]{2,}$/.test(w)) return w
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(" ")
}

function normalizeTopicInput(raw: string): string {
  const s = (raw || "").trim()
  if (!s) return "Ancient humans and fire"
  if (!/\s/.test(s) && s.includes("-")) {
    return s.replace(/-/g, " ").trim()
  }
  return s
}

function formatCompact(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

function extractCoreKeywords(topic: string): string {
  const stop = new Set([
    "how", "why", "what", "when", "where", "who", "did", "do", "does", "to",
    "a", "an", "the", "is", "are", "was", "were", "can", "could", "should",
    "in", "on", "of", "for", "with", "from", "by", "about",
  ])
  const words = topic
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stop.has(w))
  return words.slice(0, 4).join(" ") || topic
}

function explainVideoPerformance(
  title: string,
  views: number,
  channelAvg: number,
  ratio: number
): { status: "good" | "average" | "bad"; summary: string } {
  const cleanTitle = title.trim()
  const len = cleanTitle.length
  const pipeCount = (cleanTitle.match(/\|/g) || []).length
  const hashtagCount = (cleanTitle.match(/#\w+/g) || []).length
  const hasQuestionOrHook =
    /\?|\b(how|why|what|secret|truth|first|actually|real|discovered|untold|story|hidden)\b/i.test(
      cleanTitle
    )
  const hasNumber = /\d/.test(cleanTitle)
  const hasPartOrFiller = /\b(part\s*\d|ep\.?\s*\d|episode|lecture|session|chapter)\b/i.test(
    cleanTitle
  )

  if (ratio >= 1.4 || (views >= 250_000 && ratio >= 0.9)) {
    const reasons: string[] = []
    if (len <= 52) {
      reasons.push(`its ${len}-letter title stays completely visible on phone screens`)
    } else {
      reasons.push("the first 4–6 words immediately state the core hook even though the full title wraps")
    }
    if (hasQuestionOrHook) {
      reasons.push("it frames the topic as an intriguing question or real story instead of a dry summary")
    }
    if (hasNumber) {
      reasons.push("using a concrete number makes the payoff feel specific")
    }
    if (reasons.length === 1) {
      reasons.push("the packaging clearly matches what people are searching for on this topic")
    }
    return {
      status: "good",
      summary: `Doing well (${formatCompact(views)} views, ${ratio.toFixed(1)}x their ${formatCompact(
        channelAvg
      )} avg). How it worked: ${reasons.join(", and ")}.`,
    }
  }

  if (ratio < 1.0) {
    const reasons: string[] = []
    if (hashtagCount >= 2) {
      reasons.push(
        `stuffing ${hashtagCount} hashtags (#tags) in the title looks spammy and wastes space on mobile`
      )
    }
    if (pipeCount >= 2) {
      reasons.push(
        `splitting the title into ${pipeCount + 1} chunks with "|" dilutes the main hook`
      )
    } else if (len > 55) {
      reasons.push(
        `at ${len} letters, phones cut off the ending around letter 52 before viewers get the point`
      )
    }
    if (hasPartOrFiller) {
      reasons.push('"Part / Episode / Lecture" labels rarely convert new viewers scrolling the feed')
    }
    if (!hasQuestionOrHook && !hasNumber && reasons.length === 0) {
      reasons.push("the title states the subject plainly without giving a surprising hook or clear stakes")
    }
    if (reasons.length === 0) {
      reasons.push(
        "other videos on this topic sparked stronger curiosity or used cleaner mobile-first framing"
      )
    }
    return {
      status: "bad",
      summary: `Got fewer views (${formatCompact(views)} views vs ${formatCompact(
        channelAvg
      )} avg, ${ratio.toFixed(1)}x). Why: ${reasons.join(", and ")}.`,
    }
  }

  return {
    status: "average",
    summary: `Steady results (${formatCompact(views)} views, ${ratio.toFixed(1)}x their ${formatCompact(
      channelAvg
    )} avg). ${
      len > 55
        ? "Tightening the title under 52 letters would stop mobile truncation and lift clicks."
        : "Adding a sharper curiosity question could push this above channel average."
    }`,
  }
}

async function fetchVideosForQuery(query: string, order: "relevance" | "viewCount", maxResults = 10) {
  const searchRes = await fetchProtectedYouTubeApi({
    endpoint: "search",
    params: {
      part: "snippet",
      q: query,
      type: "video",
      order,
      maxResults: String(maxResults),
      relevanceLanguage: "en",
      fields: "items(id/videoId,snippet(channelId,channelTitle,title,publishedAt,thumbnails))",
    },
    costUnits: 100,
    ttlSeconds: 21600,
  })

  const items: any[] = searchRes?.data?.items || []
  const videoIds = items.map((i) => i?.id?.videoId).filter(Boolean)
  if (videoIds.length === 0) return []

  const videosRes = await fetchProtectedYouTubeApi({
    endpoint: "videos",
    params: {
      part: "snippet,statistics",
      id: videoIds.join(","),
      fields:
        "items(id,snippet(title,channelId,channelTitle,publishedAt,thumbnails),statistics(viewCount))",
    },
    costUnits: 1,
    ttlSeconds: 21600,
  })

  const vItems: any[] = videosRes?.data?.items || []
  const channelIds = Array.from(
    new Set(vItems.map((v) => v?.snippet?.channelId).filter(Boolean))
  ) as string[]

  const chAvgMap: Record<string, number> = {}
  if (channelIds.length > 0) {
    const chRes = await fetchProtectedYouTubeApi({
      endpoint: "channels",
      params: {
        part: "statistics",
        id: channelIds.slice(0, 25).join(","),
        fields: "items(id,statistics(viewCount,videoCount,subscriberCount))",
      },
      costUnits: 1,
      ttlSeconds: 21600,
    })

    for (const ch of chRes?.data?.items || []) {
      const totalViews = parseInt(ch?.statistics?.viewCount || "0", 10)
      const videoCount = Math.max(1, parseInt(ch?.statistics?.videoCount || "1", 10))
      const subs = parseInt(ch?.statistics?.subscriberCount || "0", 10)
      const calcAvg = totalViews > 0 ? Math.round(totalViews / videoCount) : Math.round(subs * 0.15)
      chAvgMap[ch.id] = Math.max(250, calcAvg || 1000)
    }
  }

  return vItems.map((v) => {
    const sn = v.snippet || {}
    const views = parseInt(v?.statistics?.viewCount || "0", 10)
    const chAvg = chAvgMap[sn.channelId] || Math.max(500, Math.round(views / 1.4))
    const ratio = Math.round((views / chAvg) * 10) / 10
    const explanation = explainVideoPerformance(sn.title || "", views, chAvg, ratio)
    const thumb =
      sn.thumbnails?.high?.url ||
      sn.thumbnails?.medium?.url ||
      `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`

    return {
      video_id: v.id,
      title: sn.title || "Untitled",
      channel_name: sn.channelTitle || "YouTube Creator",
      video_views: views,
      channel_avg_views: chAvg,
      performance_ratio: ratio,
      performance_status: explanation.status,
      how_or_why: explanation.summary,
      thumbnail_url: thumb,
      youtube_url: `https://www.youtube.com/watch?v=${v.id}`,
      published_at: sn.publishedAt || "",
    } as ReferenceVideoItem
  })
}

async function fetchYouTubeReferenceVideos(topic: string): Promise<ReferenceVideoItem[]> {
  try {
    const exactVideos = await fetchVideosForQuery(topic, "relevance", 10)
    const goodExact = exactVideos.filter((v) => v.performance_status === "good" && v.video_views >= 500)

    let merged = [...exactVideos]

    // If an ultra-specific query didn't return strong breakout examples, pull popular ones on core keywords
    if (goodExact.length < 2) {
      const broaderQuery = extractCoreKeywords(topic)
      if (broaderQuery.toLowerCase() !== topic.toLowerCase()) {
        const popularVideos = await fetchVideosForQuery(broaderQuery, "viewCount", 8)
        merged = [...exactVideos, ...popularVideos]
      } else {
        const popularSame = await fetchVideosForQuery(topic, "viewCount", 8)
        merged = [...exactVideos, ...popularSame]
      }
    }

    // Deduplicate by video_id and drop ultra-tiny (<100 views) spam if enough real videos exist
    const uniqueMap = new Map<string, ReferenceVideoItem>()
    for (const v of merged) {
      if (!uniqueMap.has(v.video_id)) uniqueMap.set(v.video_id, v)
    }
    const allUnique = Array.from(uniqueMap.values())
    const substantive = allUnique.filter((v) => v.video_views >= 100)
    const pool = substantive.length >= 4 ? substantive : allUnique

    const winners = pool
      .filter((v) => v.performance_status === "good")
      .sort((a, b) => b.performance_ratio - a.performance_ratio)
      .slice(0, 4)

    const steady = pool
      .filter((v) => v.performance_status === "average")
      .sort((a, b) => b.video_views - a.video_views)
      .slice(0, 2)

    const weaker = pool
      .filter((v) => v.performance_status === "bad")
      .sort((a, b) => b.video_views - a.video_views)
      .slice(0, 4)

    const combined = [...winners, ...steady, ...weaker]
    return (combined.length > 0 ? combined : pool).slice(0, 8)
  } catch (err: any) {
    console.warn("[ideas/generate] YouTube reference lookup note:", err?.message)
    return []
  }
}

async function generateTitlesWithGemini(
  topic: string,
  references: ReferenceVideoItem[]
): Promise<{ ideas: GeneratedTitleIdea[]; modelUsed: string } | null> {
  const winners = references
    .filter((r) => r.performance_status === "good" || r.performance_ratio >= 1.5)
    .slice(0, 5)
  const losers = references
    .filter((r) => r.performance_status === "bad" || r.performance_ratio < 0.9)
    .slice(0, 4)

  const winnerBlock =
    winners.length > 0
      ? winners
          .map((r) => `- "${r.title}" (${formatCompact(r.video_views)} views, ${r.performance_ratio.toFixed(1)}× avg)`)
          .join("\n")
      : references.length > 0
      ? references
          .slice(0, 5)
          .map((r) => `- "${r.title}" (${formatCompact(r.video_views)} views, ${r.performance_ratio.toFixed(1)}× avg)`)
          .join("\n")
      : "(No live winners loaded yet)"

  const loserBlock =
    losers.length > 0
      ? losers
          .map((r) => `- "${r.title}" (${formatCompact(r.video_views)} views, ${r.performance_ratio.toFixed(2)}× avg)`)
          .join("\n")
      : "(None)"

  const prompt = `You are a world-class YouTube title & packaging strategist (trained on Veritasium, Johnny Harris, MagnatesMedia, MKBHD, and Fireship).
Write 4 GENUINELY CLICKABLE, human-sounding titles for a video about: "${topic}".

LIVE YOUTUBE WINNERS ON THIS TOPIC (study their rhythm & tension — do NOT copy them):
${winnerBlock}

LIVE UNDERPERFORMERS ON THIS TOPIC (avoid these weak patterns):
${loserBlock}

What separates a GREAT title from garbage:
- BAD (boring/AI-slop): "The Complete Guide to Early Humans", "How Fire Changed History: An Overview", "Understanding ADHD in 2026", "Why Fire Matters"
- GOOD (sharp, concrete, instant tension): "Humans Shouldn't Have Survived This", "The 1 Mistake That Wiped Out 90% of Rome", "Your Brain Was Built for a Different World", "We Found What Really Killed the Mammoth"

Hard rules:
1. Write 4 COMPLETELY DIFFERENT psychological angles (never repeat the same opening word or sentence template):
   - #1 Counter-Intuitive Truth (flip a belief the viewer holds)
   - #2 Direct Tension / Stakes (what went wrong, broke, or almost failed)
   - #3 Concrete Proof / Number (specific constraint, clue, or real number)
   - #4 Open Curiosity Gap (one specific unanswered question viewers must click to resolve)
2. Every title_concept MUST be 26 to 52 characters (strictly <= 52 chars so mobile feeds never cut it off).
3. NO colons followed by subtitles, NO pipe characters (|), NO emojis, NO "Guide", "Explained", "For Beginners", "in 2026", "30 Days", or clickbait ALL CAPS.
4. For each title, include thumbnail_text: 2 to 4 BOLD WORDS that add tension and NEVER duplicate the title verbatim.
5. For each title, hook MUST be the exact speakable first 10-15 seconds a creator reads aloud on camera (no meta instructions like "start with a question").

Return ONLY valid JSON:
{
  "ideas": [
    {
      "angle": "Counter-Intuitive Truth",
      "title_concept": "sharp title <= 52 chars",
      "thumbnail_text": "2-4 BOLD WORDS",
      "hook": "Exact spoken 10-15 second opening line.",
      "why_now": "1 concrete sentence referencing why this beats the underperformers above.",
      "format": "Documentary / Explainer / Case Study / Challenge"
    }
  ]
}`

  const ai = await callGeminiJson<{ ideas?: Array<Record<string, unknown>> }>({
    prompt,
    temperature: 0.72,
    timeoutMs: 26000,
    perAttemptTimeoutMs: 18000,
  })

  if (!ai.ok || !Array.isArray(ai.data?.ideas) || ai.data.ideas.length === 0) {
    return null
  }

  const mapped: GeneratedTitleIdea[] = ai.data.ideas.slice(0, 4).map((item, idx) => {
    const rawTitle = String(item.title_concept || topic)
      .replace(/^["']|["']$/g, "")
      .replace(/\s*\|.*$/, "")
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
      .trim()
    const safeTitle = rawTitle.length <= 52 ? rawTitle : rawTitle.slice(0, 52).replace(/\s+\S*$/, "").trim()
    return {
      idea_id: `gemini_${Date.now()}_${idx + 1}`,
      topic,
      angle: String(item.angle || "Packaging Angle").trim(),
      title_concept: safeTitle,
      thumbnail_text: String(item.thumbnail_text || "")
        .split(/\s+/)
        .slice(0, 4)
        .join(" ")
        .toUpperCase()
        .trim(),
      format: String(item.format || "Story Breakdown").trim(),
      audience: "Viewers browsing & searching this topic",
      hook: String(item.hook || "").trim(),
      why_now: String(item.why_now || "").trim(),
      evidence:
        winners.length > 0
          ? `Modeled against ${winners.length} live winner(s) vs ${losers.length} weak upload(s)`
          : "Crafted by PreYT Packaging Engine",
    }
  })

  return { ideas: mapped, modelUsed: ai.model }
}

function pickWithinLimit(candidates: string[], fallback: string): string {
  for (const c of candidates) {
    const clean = c.replace(/\s+/g, " ").trim()
    if (clean.length >= 16 && clean.length <= 52) return clean
  }
  for (const c of candidates) {
    const clean = c.replace(/\s+/g, " ").trim()
    if (clean.length >= 16 && clean.length <= 58) return clean
  }
  return fallback
}

function buildGrammarCleanFallbackIdeas(
  topic: string,
  references: ReferenceVideoItem[]
): GeneratedTitleIdea[] {
  const cleaned = topic.trim().replace(/[?.!]+$/, "")
  const leadMatch = cleaned.match(/^(how to|how|why|what|when|did|do|can|is|are)\s+(.+)$/i)
  const leadWord = leadMatch ? leadMatch[1].toLowerCase() : ""
  const body = leadMatch ? leadMatch[2].trim() : cleaned

  // Detect clause structure: "<subject> <action verb> <object>"
  const verbMatch = body.match(
    /^(.+?)\s+(invented|discovered|created|made|built|started|changed|lose|lost|find|found|use|used|kept|learn|learned|stopped|caused|ruined|saved|won|broke|killed|led)\s+(.+)$/i
  )

  const winnerNote =
    references.find((r) => r.performance_status === "good")
      ? `Top videos on this topic get ${references
          .find((r) => r.performance_status === "good")!
          .performance_ratio.toFixed(1)}x their normal views when the hook is upfront.`
      : "Keeping the main hook under 52 letters prevents YouTube phone cutoffs."

  if (verbMatch) {
    const subject = toTitleCase(verbMatch[1].trim())
    const verbRaw = verbMatch[2].toLowerCase()
    const verbTitle = toTitleCase(verbRaw)
    const baseVerb = toTitleCase(BASE_VERB_MAP[verbRaw] || verbRaw)
    const objectShort = toTitleCase(verbMatch[3].trim())
    const shortNounPair = toTitleCase(`${verbMatch[1].trim()} & ${verbMatch[3].trim()}`)

    const isPast = Boolean(BASE_VERB_MAP[verbRaw] && BASE_VERB_MAP[verbRaw] !== verbRaw)
    const auxVerb = isPast ? "Did" : "Do"

    const t1 = pickWithinLimit(
      [
        leadWord === "why"
          ? `Why ${subject} ${verbTitle} ${objectShort}`
          : `How ${subject} ${verbTitle} ${objectShort}`,
        `${subject} ${verbTitle} ${objectShort}`,
      ],
      toTitleCase(cleaned)
    )

    const t2 = pickWithinLimit(
      [
        `${auxVerb} ${subject} Really ${baseVerb} ${objectShort}?`,
        `${auxVerb} ${subject} ${baseVerb} ${objectShort}?`,
        `Did ${subject} Really Do It?`,
      ],
      `${auxVerb} ${subject} ${baseVerb} ${objectShort}?`
    )

    const t3 = pickWithinLimit(
      [
        `The Hidden Story: ${shortNounPair}`,
        `What History Missed: ${shortNounPair}`,
        `The Untold Truth About ${shortNounPair}`,
        `Inside the Story of ${shortNounPair}`,
      ],
      `The Story of ${shortNounPair}`
    )

    const t4 = pickWithinLimit(
      [
        `What Most People Miss About ${shortNounPair}`,
        `The Real Truth About ${shortNounPair}`,
        `Why ${shortNounPair} Matters`,
      ],
      `The Truth About ${shortNounPair}`
    )

    return [
      {
        idea_id: `idea_${Date.now()}_1`,
        topic,
        angle: "Direct & Clear",
        title_concept: t1,
        format: "Story Breakdown",
        audience: "Viewers searching this exact topic",
        hook: `${auxVerb} ${verbMatch[1].toLowerCase()} really ${baseVerb.toLowerCase()} ${verbMatch[3].toLowerCase()}? Most summaries gloss over what actually happened — here is the real story.`,
        why_now: `Matches exact search intent while staying short enough to read in full on phones. ${winnerNote}`,
        evidence: winnerNote,
      },
      {
        idea_id: `idea_${Date.now()}_2`,
        topic,
        angle: "Curiosity Question",
        title_concept: t2,
        format: "Myth vs Evidence",
        audience: "Browse & Home feed viewers",
        hook: `For a long time, most people assumed one simple version of how ${verbMatch[3].toLowerCase()} started. Looking closely at the evidence tells a much more surprising story.`,
        why_now: "Questions create an open loop that makes casual scrollers pause and tap to hear the answer.",
        evidence: "Fits comfortably on mobile feeds without truncation",
      },
      {
        idea_id: `idea_${Date.now()}_3`,
        topic,
        angle: "Hidden Story",
        title_concept: t3,
        format: "Mini Documentary",
        audience: "Curious story & explainer viewers",
        hook: `Behind the usual headline about ${verbMatch[1].toLowerCase()} and ${verbMatch[3].toLowerCase()}, there is a detail almost everyone overlooks.`,
        why_now: "Frames the video as an overlooked story rather than a dry school lecture.",
        evidence: winnerNote,
      },
      {
        idea_id: `idea_${Date.now()}_4`,
        topic,
        angle: "Myth Busting",
        title_concept: t4,
        format: "Visual Explainer",
        audience: "Broad curiosity audience",
        hook: `When people talk about ${verbMatch[1].toLowerCase()} and ${verbMatch[3].toLowerCase()}, one key detail usually gets left out completely. Let's look at why it changes everything.`,
        why_now: 'Invites viewers who think they already know the topic to click for the missing piece.',
        evidence: "Clear, conversational wording with zero clickbait fluff",
      },
    ]
  }

  // Noun-phrase topics (e.g. "budget home recording studio", "personal finance")
  const noun = toTitleCase(body)
  const coreNouns = toTitleCase(extractCoreKeywords(body))

  const n1 = pickWithinLimit(
    [
      leadWord === "how to" ? `How to Master ${noun}` : `How ${noun} Actually Works`,
      `${coreNouns}: What Actually Works`,
      `The Smart Approach to ${coreNouns}`,
    ],
    `${coreNouns}: What Actually Works`
  )

  const n2 = pickWithinLimit(
    [
      `What Nobody Tells You About ${coreNouns}`,
      `What Most People Miss About ${coreNouns}`,
      `The Hidden Side of ${coreNouns}`,
    ],
    `What People Miss About ${coreNouns}`
  )

  const n3 = pickWithinLimit(
    [
      `Stop Making These ${coreNouns} Mistakes`,
      `${coreNouns}: Why Most People Get It Wrong`,
      `Why ${coreNouns} Is Harder Than It Looks`,
    ],
    `${coreNouns} Mistakes to Avoid`
  )

  const n4 = pickWithinLimit(
    [
      `${coreNouns}: Where to Actually Start`,
      `How to Approach ${coreNouns} Properly`,
      `Why ${coreNouns} Matters Right Now`,
    ],
    `How to Start ${coreNouns}`
  )

  return [
    {
      idea_id: `idea_${Date.now()}_1`,
      topic,
      angle: "Clear How-To",
      title_concept: n1,
      format: "Practical Guide",
      audience: "People actively searching this topic",
      hook: `If you want real results with ${body.toLowerCase()} without wasting weeks on trial and error, start with these fundamentals.`,
      why_now: `Leads with practical value in a short phone-friendly title. ${winnerNote}`,
      evidence: winnerNote,
    },
    {
      idea_id: `idea_${Date.now()}_2`,
      topic,
      angle: "Honest Truth",
      title_concept: n2,
      format: "Deep Dive",
      audience: "Viewers tired of generic advice",
      hook: `Most videos about ${body.toLowerCase()} repeat the exact same surface tips. Here is the part people rarely mention up front.`,
      why_now: "Honest framing stands out in feeds crowded with hype.",
      evidence: "Short title fits without getting cut off",
    },
    {
      idea_id: `idea_${Date.now()}_3`,
      topic,
      angle: "Common Mistakes",
      title_concept: n3,
      format: "Fix-It Breakdown",
      audience: "Beginners & intermediates",
      hook: `If ${body.toLowerCase()} feels harder than it should be, it usually comes down to three avoidable mistakes.`,
      why_now: "Fixing mistakes creates immediate urgency to watch.",
      evidence: "Strong loss-aversion click trigger",
    },
    {
      idea_id: `idea_${Date.now()}_4`,
      topic,
      angle: "Beginner Friendly",
      title_concept: n4,
      format: "Step-by-Step",
      audience: "Newcomers looking for clarity",
      hook: `Skip the confusing jargon. Here is the clearest way to understand ${body.toLowerCase()} in plain steps.`,
      why_now: "Evergreen beginner searches keep pulling steady views long after upload.",
      evidence: "Matches high-intent YouTube search queries",
    },
  ]
}

export async function POST(req: Request) {
  const sigRejection = rejectUntrustedWebhookSignature(req)
  if (sigRejection) return sigRejection

  const parsed = await parseJsonBody(req, ideasRequestSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const rawInput = body.topic || body.query || body.topic_slug || "Why fire changed human history"
    const cleanTopic = normalizeTopicInput(rawInput)

    let creditExtra: Record<string, any> = {}
    if (!isMasterPipelineRequest(req)) {
      const creditOutcome = await consumeCreditsForRequest(req, "ideas", {
        allowGuest: true,
        enforceGuestLimit: true,
      })
      if (!creditOutcome.ok) return creditErrorResponse(creditOutcome)
      if (creditOutcome.balance) {
        creditExtra = { _credits: creditOutcome.balance, charged_credits: creditOutcome.chargedCredits }
      }
    }

    const referenceVideos = await fetchYouTubeReferenceVideos(cleanTopic)
    const geminiResult = await generateTitlesWithGemini(cleanTopic, referenceVideos)
    const ideas = geminiResult
      ? geminiResult.ideas
      : buildGrammarCleanFallbackIdeas(cleanTopic, referenceVideos)

    return NextResponse.json({
      status: "success",
      topic: cleanTopic,
      classification:
        referenceVideos.length > 0 ? "Backed by Real YouTube Videos" : "AI Title & Hook Studio",
      captured_at: new Date().toISOString(),
      generation_source: geminiResult ? `gemini:${geminiResult.modelUsed}` : "smart_topic_engine",
      ideas,
      reference_videos: referenceVideos,
      ...creditExtra,
    })
  } catch (error: unknown) {
    console.error("Ideas Generation Route Error:", error)
    return NextResponse.json(
      {
        error: "Failed to generate title ideas. Please try again.",
      },
      { status: 500 }
    )
  }
}
