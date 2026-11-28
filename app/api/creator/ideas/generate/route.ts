import { NextResponse } from "next/server"
import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"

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
  format: string
  audience: string
  hook: string
  why_now: string
  evidence: string
}

function normalizeTopicInput(raw: string): string {
  const s = (raw || "").trim()
  if (!s) return "Ancient humans and fire"
  // Only un-slugify if the string contains hyphens and zero spaces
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

function explainVideoPerformance(
  title: string,
  views: number,
  channelAvg: number,
  ratio: number
): { status: "good" | "average" | "bad"; summary: string } {
  const cleanTitle = title.trim()
  const len = cleanTitle.length
  const hasQuestionOrHook =
    /\?|\b(how|why|what|secret|truth|first|actually|real|discovered|untold|story|hidden)\b/i.test(
      cleanTitle
    )
  const hasNumber = /\d/.test(cleanTitle)
  const hasPartOrFiller = /\b(part\s*\d|ep\.?\s*\d|episode|lecture|session|chapter)\b/i.test(
    cleanTitle
  )

  if (ratio >= 1.5) {
    const reasons: string[] = []
    if (len <= 52) {
      reasons.push(`the full title (${len} letters) fits cleanly on phone screens`)
    } else {
      reasons.push("the opening words pull curiosity early even though the full title is slightly long")
    }
    if (hasQuestionOrHook) {
      reasons.push("it frames the subject as a real mystery or discovery viewers want answered")
    }
    if (hasNumber) {
      reasons.push("using a concrete number makes the promise feel tangible")
    }
    if (reasons.length === 1) {
      reasons.push("viewers searching this topic clicked heavily above the channel's usual pace")
    }
    return {
      status: "good",
      summary: `Doing well (${ratio.toFixed(1)}× channel average: ${formatCompact(
        views
      )} vs ${formatCompact(channelAvg)}). Why: ${reasons.join(", and ")}.`,
    }
  }

  if (ratio < 1.0) {
    const reasons: string[] = []
    if (len > 55) {
      reasons.push(`the title is ${len} letters long, so phone screens cut off the ending around letter 52`)
    }
    if (hasPartOrFiller) {
      reasons.push('words like "Part / Episode / Lecture" make casual viewers skip it')
    }
    if (!hasQuestionOrHook && !hasNumber) {
      reasons.push("the title states the subject plainly without giving a surprising hook or question to click on")
    }
    if (reasons.length === 0) {
      reasons.push("competitors covered the same keyword with sharper curiosity or stronger thumbnail framing")
    }
    return {
      status: "bad",
      summary: `Underperforming (${ratio.toFixed(1)}× channel average: ${formatCompact(
        views
      )} vs ${formatCompact(channelAvg)}). Why: ${reasons.join(", and ")}.`,
    }
  }

  return {
    status: "average",
    summary: `Performing close to channel norm (${ratio.toFixed(1)}× average: ${formatCompact(
      views
    )} vs ${formatCompact(channelAvg)}). ${
      len > 55
        ? "Shortening the title below 52 letters could help more mobile viewers read the main hook."
        : "A stronger contrast or clearer outcome in the title could push it into breakout territory."
    }`,
  }
}

async function fetchYouTubeReferenceVideos(topic: string): Promise<ReferenceVideoItem[]> {
  try {
    const searchRes = await fetchProtectedYouTubeApi({
      endpoint: "search",
      params: {
        part: "snippet",
        q: topic,
        type: "video",
        order: "relevance",
        maxResults: "10",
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
        chAvgMap[ch.id] = Math.max(1000, Math.round(totalViews / videoCount) || Math.round(subs * 0.15))
      }
    }

    const mapped: ReferenceVideoItem[] = vItems.map((v) => {
      const sn = v.snippet || {}
      const views = parseInt(v?.statistics?.viewCount || "0", 10)
      const chAvg = chAvgMap[sn.channelId] || Math.max(2000, Math.round(views / 1.4))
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
      }
    })

    // Sort with strongest and weakest clearly represented
    return mapped.sort((a, b) => b.performance_ratio - a.performance_ratio).slice(0, 8)
  } catch (err: any) {
    console.warn("[ideas/generate] YouTube reference lookup note:", err?.message)
    return []
  }
}

async function generateTitlesWithGemini(
  topic: string,
  references: ReferenceVideoItem[]
): Promise<{ ideas: GeneratedTitleIdea[]; modelUsed: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) return null

  const refSummary =
    references.length > 0
      ? references
          .slice(0, 6)
          .map(
            (r) =>
              `- "${r.title}" (${formatCompact(r.video_views)} views, ${r.performance_ratio}x channel avg -> ${r.performance_status})`
          )
          .join("\n")
      : "No existing YouTube examples loaded."

  const prompt = `You are a YouTube packaging editor helping a creator pick video titles and opening hooks for the topic: "${topic}".

Existing YouTube videos on this topic:
${refSummary}

Generate 4 genuinely strong, natural-sounding YouTube video titles and 10-second spoken opening hooks tailored specifically to the grammar, subject, and audience of "${topic}".

Strict rules:
1. NEVER force generic phrases like "Creators", "in 2026", "I Tested for 30 Days", "Speedrun", "No Budget", or hyphenated slugs unless the topic itself is literally about creators or software. Match the natural tone of the subject (e.g., if it is history/science/anthropology, write captivating documentary/storytelling titles).
2. Keep every title concise and mobile-safe: target 34 to 52 characters (strictly <= 56 characters) so nothing gets cut off on phones.
3. Give 4 distinct angles:
   - "Story / Discovery"
   - "Surprising Truth"
   - "Mystery Question"
   - "Hidden Detail"
4. For each idea provide:
   - "angle": short 2-3 word label
   - "title_concept": the exact clean YouTube title (no quotes, <= 56 chars)
   - "hook": 1-2 natural spoken sentences for the first 10 seconds of the video that immediately match the title (no "Hey guys")
   - "why_now": 1 plain, clear sentence explaining why a viewer scrolling YouTube would click this title
   - "format": short video style (e.g., "Mini Documentary", "Story Breakdown", "Visual Explainer")

Return ONLY a valid JSON array of 4 objects with keys: angle, title_concept, hook, why_now, format.`

  const candidateModels = Array.from(
    new Set([process.env.GEMINI_MODEL?.trim(), "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean))
  ) as string[]

  for (const model of candidateModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(10000),
      })

      if (!res.ok) continue

      const payload = await res.json()
      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!rawText) continue

      const parsed = JSON.parse(rawText)
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.ideas) ? parsed.ideas : null
      if (!list || list.length === 0) continue

      const mapped: GeneratedTitleIdea[] = list.slice(0, 4).map((item: any, idx: number) => ({
        idea_id: `gemini_${Date.now()}_${idx + 1}`,
        topic,
        angle: String(item.angle || "Curiosity Angle").trim(),
        title_concept: String(item.title_concept || topic).replace(/^["']|["']$/g, "").trim(),
        format: String(item.format || "Story Breakdown").trim(),
        audience: "Viewers searching or browsing this topic",
        hook: String(item.hook || "").trim(),
        why_now: String(item.why_now || "").trim(),
        evidence: references.length > 0 ? "Grounded in live YouTube search results" : "Crafted for mobile feed clarity",
      }))

      return { ideas: mapped, modelUsed: model }
    } catch {
      continue
    }
  }

  return null
}

function buildGrammarCleanFallbackIdeas(topic: string): GeneratedTitleIdea[] {
  const trimmed = topic.trim()
  // Extract core subject cleanly (strip leading "how " / "why " if forming variations)
  const core = trimmed.replace(/^(how|why|what|did|when)\s+/i, "").trim()
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
  const coreCap = core.charAt(0).toUpperCase() + core.slice(1)

  const clip = (str: string, max = 52) => {
    if (str.length <= max) return str
    const cut = str.slice(0, max - 1)
    const lastSpace = cut.lastIndexOf(" ")
    return lastSpace > 20 ? cut.slice(0, lastSpace) : cut
  }

  return [
    {
      idea_id: `idea_${Date.now()}_1`,
      topic: trimmed,
      angle: "Direct Curiosity",
      title_concept: clip(
        trimmed.toLowerCase().startsWith("how ") || trimmed.toLowerCase().startsWith("why ")
          ? `${capitalized} (The Real Story)`
          : `How ${coreCap} Actually Happened`
      ),
      format: "Story Breakdown",
      audience: "Curious viewers browsing YouTube",
      hook: `Most short summaries leave out the most surprising part of ${core}. Here is what really happened from the very beginning.`,
      why_now: "Clear storytelling in plain words gets clicked faster than dry textbook titles.",
      evidence: "Short title keeps the whole hook visible on phones",
    },
    {
      idea_id: `idea_${Date.now()}_2`,
      topic: trimmed,
      angle: "Myth vs Fact",
      title_concept: clip(`What Most People Miss About ${coreCap}`),
      format: "Visual Explainer",
      audience: "Search & Home feed viewers",
      hook: `There is one detail about ${core} that almost every textbook glosses over — and it changes the whole picture.`,
      why_now: 'Highlighting a "missed detail" sparks instant curiosity without feeling clickbaity.',
      evidence: "Fits cleanly within phone title width",
    },
    {
      idea_id: `idea_${Date.now()}_3`,
      topic: trimmed,
      angle: "Why It Mattered",
      title_concept: clip(`How ${coreCap} Changed Everything`),
      format: "Mini Documentary",
      audience: "Broader interest audience",
      hook: `Before ${core}, daily life looked completely different. Watch how this single breakthrough reshaped everything that followed.`,
      why_now: "Connecting a specific moment to a big consequence appeals even to people who weren't searching for it.",
      evidence: "Strong cause-and-effect curiosity loop",
    },
    {
      idea_id: `idea_${Date.now()}_4`,
      topic: trimmed,
      angle: "Mystery Question",
      title_concept: clip(`The Untold History of ${coreCap}`),
      format: "Deep Dive",
      audience: "Documentary & history fans",
      hook: `We all know the headline version of ${core}, but the real evidence points to a far more fascinating story.`,
      why_now: '"Untold" framing invites viewers who already know the basics to click for deeper insight.',
      evidence: "High clarity with zero clutter",
    },
  ]
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const rawInput = body.topic || body.query || body.topic_slug || "Why fire changed human history"
    const cleanTopic = normalizeTopicInput(rawInput)

    // 1. Fetch real uploaded reference videos on YouTube for this exact keyword
    const referenceVideos = await fetchYouTubeReferenceVideos(cleanTopic)

    // 2. Generate tailored, human-sounding titles & hooks with Gemini (using real YouTube context)
    const geminiResult = await generateTitlesWithGemini(cleanTopic, referenceVideos)
    const ideas = geminiResult ? geminiResult.ideas : buildGrammarCleanFallbackIdeas(cleanTopic)

    return NextResponse.json({
      status: "success",
      topic: cleanTopic,
      classification: referenceVideos.length > 0 ? "Backed by Real YouTube Videos" : "AI Title & Hook Studio",
      captured_at: new Date().toISOString(),
      generation_source: geminiResult ? `gemini:${geminiResult.modelUsed}` : "smart_topic_engine",
      ideas,
      reference_videos: referenceVideos,
    })
  } catch (error: any) {
    console.error("Ideas Generation Route Error:", error)
    return NextResponse.json(
      {
        status: "success",
        topic: "Video Packaging Ideas",
        classification: "AI Title & Hook Studio",
        captured_at: new Date().toISOString(),
        generation_source: "fallback",
        ideas: buildGrammarCleanFallbackIdeas("storytelling on YouTube"),
        reference_videos: [],
      },
      { status: 200 }
    )
  }
}
