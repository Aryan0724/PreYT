/**
 * lib/topic-competitors.ts
 *
 * Self-identifies real YouTube competitors covering the exact same topic/category
 * as a creator's candidate video using live YouTube Data API v3 calls.
 * Maps draft title length, hooks, and search positioning against real competing videos.
 */

import { fetchProtectedYouTubeApi } from "@/lib/server/youtube-api-guard"
import { extractTopicKeywords } from "@/lib/packaging-suggestions"
import type {
  TopicCompetitorMap,
  TopicCompetitorVideo,
} from "@/lib/types/analysis"

function parseIsoDurationSeconds(iso: string = ""): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (
    parseInt(m[1] || "0", 10) * 3600 +
    parseInt(m[2] || "0", 10) * 60 +
    parseInt(m[3] || "0", 10)
  )
}

function extractPackagingSignals(title: string): string[] {
  const signals: string[] = []
  if (title.length <= 50) signals.push(`Fits mobile (${title.length} chars)`)
  else if (title.length > 56) signals.push(`Cuts off on mobile (${title.length} chars)`)
  if (/\d/.test(title)) signals.push("Uses specific number")
  if (title.includes("?")) signals.push("Opens question")
  if (/\b(why|how|secret|mistake|stop|never|best|worst|truth|actually|vs|real|cost|without)\b/i.test(title)) {
    signals.push("Curiosity / stakes angle")
  }
  return signals.slice(0, 3)
}

export function buildTopicSearchQuery(
  title: string,
  niche: string,
  transcript?: string
): string {
  const titleKw = extractTopicKeywords(title, 5)
  const transcriptKw = transcript
    ? extractTopicKeywords(transcript.slice(0, 300), 3)
    : []

  const combined = Array.from(new Set([...titleKw, ...transcriptKw])).slice(0, 5)
  if (combined.length >= 2) {
    return combined.join(" ")
  }
  if (title.trim().length >= 4) {
    return title.trim().slice(0, 60)
  }
  return niche || "youtube video"
}

export async function findTopicCompetitors(params: {
  title: string
  niche: string
  region?: string
  transcript?: string
  limit?: number
}): Promise<TopicCompetitorMap | null> {
  const queryUsed = buildTopicSearchQuery(params.title, params.niche, params.transcript)
  const limit = Math.min(8, Math.max(4, params.limit ?? 6))
  const region = (params.region || "US").toUpperCase()

  try {
    const searchParams: Record<string, string> = {
      part: "snippet",
      q: queryUsed,
      type: "video",
      order: "relevance",
      maxResults: "16",
      relevanceLanguage: "en",
      fields: "items(id/videoId,snippet(channelId,channelTitle,title,publishedAt,thumbnails))",
    }
    if (region && region !== "GLOBAL" && /^[A-Z]{2}$/.test(region)) {
      searchParams.regionCode = region
    }

    const searchRes = await fetchProtectedYouTubeApi({
      endpoint: "search",
      params: searchParams,
      costUnits: 100,
      ttlSeconds: 3600,
    })

    const searchItems = (searchRes?.data?.items || []) as Array<{ id?: { videoId?: string } }>
    const videoIds = searchItems.map((i) => i?.id?.videoId).filter(Boolean) as string[]
    if (videoIds.length === 0) return null

    const videosRes = await fetchProtectedYouTubeApi({
      endpoint: "videos",
      params: {
        part: "snippet,statistics,contentDetails",
        id: videoIds.join(","),
        fields:
          "items(id,snippet(title,description,channelId,channelTitle,publishedAt,thumbnails),statistics(viewCount),contentDetails(duration))",
      },
      costUnits: 1,
      ttlSeconds: 3600,
    })

    const videoItems = (videosRes?.data?.items || []) as Array<{
      id: string
      snippet?: {
        title?: string
        description?: string
        channelId?: string
        channelTitle?: string
        publishedAt?: string
        thumbnails?: {
          maxres?: { url?: string }
          high?: { url?: string }
          medium?: { url?: string }
        }
      }
      statistics?: { viewCount?: string }
      contentDetails?: { duration?: string }
    }>
    if (videoItems.length === 0) return null

    const longForm = videoItems.filter(
      (v) => parseIsoDurationSeconds(v?.contentDetails?.duration) >= 65
    )
    const pool = longForm.length >= 4 ? longForm : videoItems

    const channelIds = Array.from(
      new Set(pool.map((v) => v?.snippet?.channelId).filter(Boolean))
    ) as string[]

    const channelAvgMap: Record<string, number> = {}
    if (channelIds.length > 0) {
      try {
        const chRes = await fetchProtectedYouTubeApi({
          endpoint: "channels",
          params: {
            part: "statistics",
            id: channelIds.slice(0, 20).join(","),
            fields: "items(id,statistics(viewCount,videoCount,subscriberCount))",
          },
          costUnits: 1,
          ttlSeconds: 3600,
        })
        for (const ch of chRes?.data?.items || []) {
          const totalViews = parseInt(ch?.statistics?.viewCount || "0", 10)
          const videoCount = Math.max(1, parseInt(ch?.statistics?.videoCount || "1", 10))
          const subs = parseInt(ch?.statistics?.subscriberCount || "0", 10)
          const avg = Math.round(totalViews / videoCount)
          channelAvgMap[ch.id] = Math.max(1500, avg || Math.round(subs * 0.15) || 10000)
        }
      } catch {}
    }

    const mapped: TopicCompetitorVideo[] = []
    const seenChannels = new Set<string>()
    for (const v of pool) {
      const sn = v.snippet || {}
      const chId = String(sn.channelId || sn.channelTitle || "")
      const chKey = `${chId}:${String(sn.channelTitle || "").toLowerCase()}`
      if (seenChannels.has(chKey)) continue
      seenChannels.add(chKey)

      const title = String(sn.title || "Untitled").trim()
      const videoViews = parseInt(v?.statistics?.viewCount || "0", 10)
      const chAvg = channelAvgMap[chId] || Math.max(5000, Math.round(videoViews / 2))
      const ratio = chAvg > 0 ? Math.round((videoViews / chAvg) * 10) / 10 : 1
      const thumb =
        sn.thumbnails?.maxres?.url ||
        sn.thumbnails?.high?.url ||
        sn.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`

      const rawDesc = String(sn.description || "").trim()
      const hasChapters = /(?:^|\n)\s*(?:0?\d:)?[0-5]?\d:[0-5]\d\s+\S+/m.test(rawDesc)
      const hashtags = Array.from(
        new Set(
          (rawDesc.match(/#[a-zA-Z0-9_]{2,28}/g) || []).map((h) => h.toLowerCase())
        )
      ).slice(0, 6)
      const descSnippet = rawDesc.replace(/\s+/g, " ").slice(0, 220)

      mapped.push({
        video_id: v.id,
        title,
        channel_name: String(sn.channelTitle || "YouTube Creator"),
        channel_avg_views: chAvg,
        video_views: videoViews,
        outlier_ratio: ratio,
        thumbnail_url: thumb,
        youtube_url: `https://www.youtube.com/watch?v=${v.id}`,
        published_at: sn.publishedAt || "",
        title_length: title.length,
        packaging_signals: extractPackagingSignals(title),
        description_snippet: descSnippet || undefined,
        description_length: rawDesc.length || undefined,
        has_chapters: hasChapters,
        hashtags: hashtags.length > 0 ? hashtags : undefined,
      })
    }

    if (mapped.length === 0) return null

    const ranked = [...mapped]
      .sort((a, b) => b.outlier_ratio - a.outlier_ratio || b.video_views - a.video_views)
      .slice(0, limit)

    const avgLen = Math.round(
      ranked.reduce((sum, item) => sum + item.title_length, 0) / ranked.length
    )
    const pctNumbers = Math.round(
      (ranked.filter((item) => /\d/.test(item.title)).length / ranked.length) * 100
    )
    const pctQuestions = Math.round(
      (ranked.filter((item) => item.title.includes("?")).length / ranked.length) * 100
    )

    const draftLen = params.title.trim().length
    const lenDiff = draftLen - avgLen
    const takeawayParts: string[] = []
    if (draftLen > 52 && avgLen <= 52) {
      takeawayParts.push(
        `Competing "${params.niche}" videos on "${queryUsed}" average ${avgLen} chars, while your draft (${draftLen} chars) is ${lenDiff} chars longer and clips on phones.`
      )
    } else {
      takeawayParts.push(
        `Top competing videos covering "${queryUsed}" average ${avgLen} characters per title (${pctNumbers}% use specific numbers, ${pctQuestions}% ask a direct question).`
      )
    }
    if (ranked[0]) {
      takeawayParts.push(
        `Standout benchmark: "${ranked[0].title}" by ${ranked[0].channel_name} (${ranked[0].outlier_ratio.toFixed(1)}× normal channel views).`
      )
    }

    // Real description pattern mining across matched competitors (zero extra API units)
    const descLengths = ranked.map((item) => item.description_length || 0).filter((n) => n > 0)
    const avgDescLen =
      descLengths.length > 0
        ? Math.round(descLengths.reduce((s, n) => s + n, 0) / descLengths.length)
        : 0
    const pctChapters = Math.round(
      (ranked.filter((item) => item.has_chapters).length / ranked.length) * 100
    )
    const pctHashtags = Math.round(
      (ranked.filter((item) => (item.hashtags?.length || 0) > 0).length / ranked.length) * 100
    )
    const hashtagCounts = new Map<string, number>()
    for (const item of ranked) {
      for (const tag of item.hashtags || []) {
        hashtagCounts.set(tag, (hashtagCounts.get(tag) || 0) + 1)
      }
    }
    const commonHashtags = Array.from(hashtagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag)
      .slice(0, 5)

    const descWhatWorks: string[] = []
    const descAvoid: string[] = []
    if (pctChapters >= 40) {
      descWhatWorks.push(`${pctChapters}% of top competitors include timestamped chapters (00:00)`)
    } else {
      descWhatWorks.push("Adding 00:00 chapters helps you stand out for search snippets & key moments")
    }
    if (avgDescLen >= 350) {
      descWhatWorks.push(`Winning descriptions average ~${avgDescLen.toLocaleString()} chars — give YouTube real context, not 1 line`)
    } else {
      descWhatWorks.push("Keep lines 1–2 under 150 chars with the main topic keywords before the 'more' fold")
    }
    if (commonHashtags.length > 0) {
      descWhatWorks.push(`Recurring hashtags across competitors: ${commonHashtags.slice(0, 3).join(" ")}`)
    }
    descAvoid.push("Don't dump links, sponsor text, or greetings inside the first 150 characters")
    if (pctHashtags < 50) {
      descAvoid.push("Skip stuffing 10+ hashtags — use 3–5 focused topic tags max")
    } else {
      descAvoid.push("Avoid repeating the exact title verbatim without adding new search terms")
    }

    return {
      query_used: queryUsed,
      category: params.niche || "General",
      avg_title_length: avgLen,
      pct_with_numbers: pctNumbers,
      pct_with_questions: pctQuestions,
      takeaway: takeawayParts.join(" "),
      description_insights: {
        avg_length: avgDescLen,
        pct_with_chapters: pctChapters,
        pct_with_hashtags: pctHashtags,
        common_hashtags: commonHashtags,
        what_works: descWhatWorks,
        avoid: descAvoid,
      },
      competitors: ranked,
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    console.warn("[PreYT Topic Competitors] Live lookup skipped:", message)
    return null
  }
}
