/**
 * lib/channel-niche.ts
 *
 * Detects the creator's real YouTube niche and topic keywords from their
 * connected channel metadata and recent uploaded video titles.
 */

import type { YouTubeChannel } from "@/lib/api/auth"

export const CREATOR_NICHE_OPTIONS = [
  "Faceless Documentary",
  "History & Science",
  "Education & Explainers",
  "Technology",
  "AI & Productivity",
  "Finance & Business",
  "Gaming",
  "Fitness & Health",
  "Cooking & Food",
  "Creator Vlogs & Storytelling",
  "Filmmaking & Editing",
  "Sports",
  "Beauty & Lifestyle",
  "Entertainment",
] as const

const TITLE_STOP_WORDS = new Set([
  "how", "why", "what", "when", "where", "who", "did", "do", "does", "can", "could",
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
  "from", "by", "into", "about", "this", "that", "these", "those", "your", "my", "our",
  "you", "we", "they", "is", "are", "was", "were", "be", "been", "being", "will", "just",
  "more", "most", "very", "here", "video", "part", "episode", "full", "new", "2024", "2025", "2026",
  "shorts", "short", "official", "youtube", "channel",
])

export function extractChannelTopicQuery(
  channel?: Pick<YouTubeChannel, "title" | "description" | "handle"> | null,
  videoTitles: string[] = []
): string {
  const validTitles = videoTitles.filter(
    (t) => t && !/^(private video|deleted video)$/i.test(t.trim())
  )
  if (validTitles.length === 0) {
    return (channel?.title || "").replace(/official|tv|channel/gi, "").trim()
  }

  const freq: Record<string, number> = {}
  for (const title of validTitles.slice(0, 12)) {
    const words = title
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !TITLE_STOP_WORDS.has(w))
    const uniqueInTitle = new Set(words)
    for (const w of uniqueInTitle) {
      freq[w] = (freq[w] || 0) + 1
    }
  }

  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 4)
    .map(([w]) => w)

  if (sorted.length >= 2) {
    return sorted.join(" ")
  }

  const firstClean = validTitles[0]
    .replace(/[\(\[\{].*?[\)\]\}]/g, "")
    .replace(/[^\w\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !TITLE_STOP_WORDS.has(w.toLowerCase()))
    .slice(0, 4)
    .join(" ")

  return firstClean || (channel?.title || "").trim()
}

export function detectChannelNiche(
  channel?: Pick<YouTubeChannel, "title" | "description" | "handle"> | null,
  videoTitles: string[] = [],
  savedNiche?: string | null
): string {
  const validTitles = videoTitles.filter(
    (t) => t && !/^(private video|deleted video)$/i.test(t.trim())
  )
  const titleText = `${channel?.title || ""} ${channel?.handle || ""} ${validTitles.slice(0, 14).join(" ")}`.toLowerCase()
  const descText = `${channel?.description || ""}`.toLowerCase()

  if ((titleText + descText).trim().length > 0) {
    const rules: Array<{ niche: string; pattern: RegExp }> = [
      {
        niche: "AI & Productivity",
        pattern: /\b(ai agent|ai agents|ai tool|ai tools|ai model|ai models|llm|llms|openai|anthropic|deepseek|chatgpt|claude|gemini|gpt-\d|neural network|machine learning|automation|productivity|notion|workflow|saas|startup|indie hacker|no-code)\b/i,
      },
      {
        niche: "Gaming",
        pattern: /\b(minecraft|fortnite|valorant|elden ring|gta|gaming|esports|speedrun|playthrough|gameplay|roblox|pubg|bgmi|free fire|ps5|xbox)\b/i,
      },
      {
        niche: "Cooking & Food",
        pattern: /\b(recipe|recipes|cook|cooking|chef|kitchen|bake|baking|food|steak|chicken|biryani|pasta|meal|street food|restaurant)\b/i,
      },
      {
        niche: "Fitness & Health",
        pattern: /\b(workout|gym|muscle|fitness|hypertrophy|diet|protein|fat loss|cardio|calisthenics|yoga|nutrition|running|marathon)\b/i,
      },
      {
        niche: "Finance & Business",
        pattern: /\b(finance|investing|stocks|nifty|crypto|wealth|money|real estate|economy|business|tax|budget|mutual fund|trading|ecommerce)\b/i,
      },
      {
        niche: "Sports",
        pattern: /\b(cricket|ipl|football|soccer|nba|f1|formula 1|tennis|badminton|athlete|match|highlights|coaching)\b/i,
      },
      {
        niche: "Filmmaking & Editing",
        pattern: /\b(filmmaking|cinematography|premiere pro|davinci resolve|after effects|video editing|color grading|b-roll|camera gear|sony|canon)\b/i,
      },
      {
        niche: "Beauty & Lifestyle",
        pattern: /\b(skincare|makeup|fashion|outfit|haircare|routine|grwm|aesthetic|grooming|perfume)\b/i,
      },
      {
        niche: "Technology",
        pattern: /\b(iphone|macbook|laptop|smartphone|gpu|hardware|gadget|tech review|unboxing|code|coding|programming|software|developer|developers|devops|docker|kubernetes|linux|android|javascript|typescript|react|nextjs|nodejs|python|rust|golang|compiler|api|database|sql|git|github|css|html|framework|web dev|open source|cli|terminal)\b/i,
      },
      {
        niche: "Faceless Documentary",
        pattern: /\b(faceless|prehistory|civilization|archaeology|anthropology|ice age|stone age|ancient humans|ancient history)\b/i,
      },
      {
        niche: "History & Science",
        pattern: /\b(history|science|physics|biology|chemistry|math|astronomy|nature|wildlife|universe|cosmos|space|neuroscience|psychology|brain)\b/i,
      },
      {
        niche: "Education & Explainers",
        pattern: /\b(learn|course|tutorial|study|exam|upsc|jee|neet|lesson|education|explained|how .* works|guide)\b/i,
      },
      {
        niche: "Creator Vlogs & Storytelling",
        pattern: /\b(vlog|day in my life|travel|solo|moving to|journey|my story|behind the scenes|podcast|interview)\b/i,
      },
    ]

    let bestNiche = ""
    let bestScore = 0
    for (const rule of rules) {
      const globalRe = new RegExp(
        rule.pattern.source,
        rule.pattern.flags.includes("g") ? rule.pattern.flags : `${rule.pattern.flags}g`
      )
      // Weight title/handle hits 3x higher than description boilerplate
      const titleHits = (titleText.match(globalRe) || []).length
      const descHits = (descText.match(globalRe) || []).length
      const score = titleHits * 3 + descHits
      if (score > bestScore) {
        bestScore = score
        bestNiche = rule.niche
      }
    }
    if (bestNiche && bestScore > 0) {
      return bestNiche
    }
  }

  const cleanSaved = (savedNiche || "").trim()
  if (cleanSaved && !/^(general|auto)$/i.test(cleanSaved)) {
    return cleanSaved
  }

  if (channel?.title) {
    return "YouTube Creator"
  }

  return "General"
}

export function buildOutlierSearchQueries(niche: string, topicQuery?: string): string[] {
  const queries: string[] = []
  const cleanTopic = (topicQuery || "").trim()
  if (cleanTopic.length >= 3) {
    queries.push(cleanTopic)
  }

  const n = niche.toLowerCase().trim()

  if (n.includes("faceless") || n.includes("documentary")) {
    queries.push(
      "ancient history mystery documentary",
      "untold true story mini documentary"
    )
  } else if (n.includes("history") || n.includes("science")) {
    queries.push(
      "history science documentary explained",
      "evolution biology physics explained"
    )
  } else if (n.includes("education") || n.includes("explainer")) {
    queries.push("concept explained video essay", "study learning breakdown")
  } else if (n.includes("ai") || n.includes("productivity")) {
    queries.push("ai agents workflow automation", "ai tools productivity comparison")
  } else if (n.includes("finance") || n.includes("business")) {
    queries.push("personal finance investing breakdown", "business case study")
  } else if (n.includes("gaming")) {
    queries.push("gaming video essay challenge", "gaming critique breakdown")
  } else if (n.includes("fitness") || n.includes("health")) {
    queries.push("science based workout training", "nutrition health explained")
  } else if (n.includes("cook") || n.includes("food")) {
    queries.push("food science recipe test", "culinary technique breakdown")
  } else if (n.includes("filmmaking") || n.includes("editing")) {
    queries.push("video editing storytelling tutorial", "cinematography lighting breakdown")
  } else if (n.includes("sport")) {
    queries.push("sports tactics analysis", "athlete training breakdown")
  } else if (n.includes("beauty") || n.includes("lifestyle")) {
    queries.push("skincare routine honest review", "lifestyle habits reset")
  } else if (n.includes("vlog") || n.includes("storytelling")) {
    queries.push("storytelling vlog cinematic", "creator journey breakdown")
  } else if (n.includes("tech")) {
    queries.push("tech hardware breakdown review", "smartphone laptop honest review")
  } else {
    queries.push(niche)
  }

  return Array.from(new Set(queries.map((q) => q.trim()).filter((q) => q.length >= 2)))
}
