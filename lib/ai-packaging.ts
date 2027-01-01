/**
 * lib/ai-packaging.ts
 *
 * Multimodal Gemini Packaging & Transcript Strategist for PreYT.
 * Evaluates uploaded thumbnail + draft title + transcript/script + live topic competitors
 * to produce engineered, serious YouTube titles, transcript retention feedback,
 * video-specific optimization steps, and YouTube Description SEO packages.
 */

import {
  containsGenericSlop,
  generateDescriptionSeo,
  generateSmartTitleAlternatives,
  generateThumbnailFixPlaybook,
} from "@/lib/packaging-suggestions"
import { callGeminiJson } from "@/lib/server/gemini-json"
import type {
  DescriptionSeoGuidance,
  OptimizationStep,
  ThumbnailFixGuidance,
  TitleSuggestionItem,
  TopicCompetitorMap,
} from "@/lib/types/analysis"

export interface GeminiPackagingOutput {
  executive_summary?: string
  visual_diagnosis: string
  primary_bottleneck?: string
  title_suggestions: TitleSuggestionItem[]
  thumbnail_text_ideas: string[]
  how_to_fix: string[]
  title_patterns_to_use: string[]
  optimization_plan?: OptimizationStep[]
  transcript_critique?: {
    verdict?: string
    hook_advice?: string
    rewritten_opening_hook?: string
  }
  description_seo?: DescriptionSeoGuidance
  model_used: string
}

export interface GeminiDiagnosticResult {
  output: GeminiPackagingOutput | null
  errorReason?: "missing_key" | "invalid_key_401" | "quota_429" | "timeout" | "model_error"
  httpStatus?: number
}

export async function analyzePackagingWithGemini(params: {
  title: string
  niche: string
  thumbnailBuffer?: Buffer
  thumbnailMime?: string
  transcript?: string
  competitorMap?: TopicCompetitorMap | null
}): Promise<GeminiPackagingOutput | null> {
  const detailed = await analyzePackagingWithGeminiDetailed(params)
  return detailed.output
}

export async function analyzePackagingWithGeminiDetailed(params: {
  title: string
  niche: string
  thumbnailBuffer?: Buffer
  thumbnailMime?: string
  transcript?: string
  competitorMap?: TopicCompetitorMap | null
}): Promise<GeminiDiagnosticResult> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim()
  if (!apiKey || !params.title.trim()) {
    return { output: null, errorReason: "missing_key" }
  }

  const cleanTitle = params.title.trim()
  const cleanTranscript = (params.transcript || "").trim()
  const hasTranscript = cleanTranscript.length > 20

  const transcriptBlock = hasTranscript
    ? `\nCreator's spoken transcript / opening script (${cleanTranscript.split(/\s+/).length} words):\n"""\n${cleanTranscript.slice(0, 2200)}\n"""`
    : "\nNo transcript was provided."

  const competitorBlock =
    params.competitorMap && params.competitorMap.competitors.length > 0
      ? `\nLive competing YouTube videos on this same topic ("${params.competitorMap.query_used}"):\n` +
        params.competitorMap.competitors
          .slice(0, 5)
          .map(
            (c, idx) =>
              `${idx + 1}. "${c.title}" by ${c.channel_name} (${c.title_length} chars, ${c.outlier_ratio.toFixed(1)}x channel baseline)`
          )
          .join("\n")
      : ""

  const prompt = `You are a veteran YouTube packaging editor, retention producer, and YouTube Search strategist.
A creator in the "${params.niche}" niche is preparing a video with draft title:
"${cleanTitle}" (${cleanTitle.length} chars; mobile YouTube feeds cut off after ~50 chars)${transcriptBlock}${competitorBlock}

${
  params.thumbnailBuffer && params.thumbnailBuffer.length > 0
    ? "Inspect the attached thumbnail image carefully alongside the title, transcript, and competitors."
    : "Evaluate the title, transcript, and competitors to guide thumbnail framing."
}

Return ONLY valid JSON matching this exact structure:
{
  "executive_summary": "2-3 crisp sentences evaluating ALL parts together: title hook & phone fit, thumbnail readability, ${hasTranscript ? "how well the opening transcript delivers on the title without wasting the first 30 seconds," : "search appeal,"} and how this stands out against competing videos.",
  "visual_diagnosis": "1-2 specific sentences on what works or weakens clicks in this thumbnail (text length, contrast, dark-mode separation, bottom-right duration zone clutter, or focal subject).",
  "primary_bottleneck": "Plain, unmistakable 5-10 word problem statement (no vague jargon—e.g. 'Title cuts off after 50 chars hiding the payoff' or 'First 20s transcript delays the main promise').",
  "title_suggestions": [
    {
      "category": "Curiosity & Stakes | Direct Mechanism | Contrast Angle",
      "title": "Serious, engineered YouTube title written like a top creator (32-50 chars, strictly <= 54 chars)",
      "why_it_works": "1 concise sentence explaining why this beats the draft and stands out in the niche."
    }
  ],
  "thumbnail_text_ideas": [
    "2 TO 4 WORDS MAX",
    "SECOND 2-4 WORD TEXT",
    "THIRD 2-4 WORD TEXT"
  ],
  "how_to_fix": [
    "Specific fix #1 referencing this exact thumbnail or title",
    "Specific fix #2 referencing composition or mobile legibility",
    "Specific fix #3 referencing duration badge corner or text contrast"
  ],
  "title_patterns_to_use": [
    "Specific title improvement tip for this video",
    "Competitor differentiation pattern tip"
  ],
  "optimization_plan": [
    {
      "priority": 1,
      "action": "Most urgent concrete edit unique to THIS video's title/thumbnail/transcript",
      "rationale": "Exact reason referencing words, character cutoff, visual flaw, or transcript delay found here."
    },
    {
      "priority": 2,
      "action": "Second concrete edit unique to THIS video",
      "rationale": "Exact impact on feed scroll-stop or first-30s retention."
    },
    {
      "priority": 3,
      "action": "Third concrete edit covering transcript hook or YouTube search description",
      "rationale": "Exact reason this lifts watch time or search ranking."
    }
  ],
  "transcript_critique": {
    "verdict": "1 sentence verdict on whether the transcript's opening pays off the title and thumbnail immediately.",
    "hook_advice": "Concrete edit to tighten the first 15-30 seconds based on the actual transcript text.",
    "rewritten_opening_hook": "A punchy 1-2 sentence spoken opening hook rewritten specifically for this video's topic."
  },
  "description_seo": {
    "search_hook": "Keyword-rich first 2 lines for YouTube Search results (strictly <= 150 characters).",
    "optimized_description": "Complete ready-to-paste YouTube description (150-char search hook + 2 concrete value paragraphs + 3 bullet takeaways + 4-6 timestamped 00:00 chapters + natural related topics line + 3-5 #hashtags). Never output a short stub.",
    "chapters": ["00:00 Specific hook for this video", "01:15 Core mechanism", "03:30 Key evidence", "05:30 Practical takeaway"],
    "target_keywords": ["keyword phrase 1", "keyword phrase 2", "keyword phrase 3", "keyword phrase 4", "keyword phrase 5"],
    "hashtags": ["#tag1", "#tag2", "#tag3"],
    "what_works": ["1 concrete description pattern working in this niche", "1 concrete structural rule for lines 1-2 / chapters"],
    "avoid": ["1 concrete mistake to avoid in this video's description"]
  }
}

COMPETITOR DESCRIPTION PATTERNS (if available):
${
  params.competitorMap?.description_insights
    ? `Avg length: ${params.competitorMap.description_insights.avg_length} chars | Chapters: ${params.competitorMap.description_insights.pct_with_chapters}% | Hashtags: ${params.competitorMap.description_insights.pct_with_hashtags}% | Common tags: ${params.competitorMap.description_insights.common_hashtags.join(" ") || "none"}\nSample openings:\n${(params.competitorMap.competitors || [])
        .slice(0, 3)
        .filter((c) => c.description_snippet)
        .map((c) => `- ${c.channel_name}: "${c.description_snippet?.slice(0, 140)}"`)
        .join("\n")}`
    : "No live competitor descriptions available — ground strictly in the title and transcript."
}

STRICT RULES:
1. NEVER write childish, cheesy, or generic AI-slop titles: NO "Complete Guide", NO "Ultimate Guide", NO "for Beginners", NO "Step-by-Step", NO "Before It's Too Late", NO "in 2026", NO "I Tested This for 30 Days", NO "Actually Works", NO "Nobody Tells You", NO "Why Everyone Gets X Wrong".
2. Title suggestions MUST sound serious, intelligent, concrete, and authentic to "${cleanTitle}"${hasTranscript ? " and the actual transcript claims" : ""}. Every title MUST be <= 52 characters (strict max 54).
3. Thumbnail text ideas MUST be 2 to 4 words max, complementing (never copying) the title.
4. Every item in "optimization_plan" MUST reference specifics from this video (not generic boilerplate).`

  const hasInlineImage = Boolean(
    params.thumbnailBuffer &&
      params.thumbnailBuffer.length > 0 &&
      params.thumbnailBuffer.length < 3_500_000
  )

  const ai = await callGeminiJson<any>({
    prompt,
    temperature: 0.45,
    timeoutMs: 28000,
    perAttemptTimeoutMs: 20000,
    inlineImageBase64: hasInlineImage ? params.thumbnailBuffer!.toString("base64") : undefined,
    inlineImageMime: hasInlineImage ? params.thumbnailMime || "image/jpeg" : undefined,
  })

  if (!ai.ok) {
    const errorReason: GeminiDiagnosticResult["errorReason"] =
      ai.reason === "missing_key"
        ? "missing_key"
        : ai.reason === "invalid_key"
        ? "invalid_key_401"
        : ai.reason === "quota"
        ? "quota_429"
        : ai.reason === "timeout"
        ? "timeout"
        : "model_error"
    console.warn("[ai-packaging] Gemini call failed:", ai.error)
    return {
      output: null,
      errorReason,
      httpStatus: ai.status,
    }
  }

  const parsed = ai.data
  const model = ai.model

  const rawTitles: any[] = Array.isArray(parsed?.title_suggestions)
    ? parsed.title_suggestions
    : []

  const validTitles: TitleSuggestionItem[] = rawTitles
    .map((item) => {
      const t = String(item?.title || "").replace(/\s+/g, " ").trim()
      if (!t || t.length < 12 || containsGenericSlop(t)) return null
      const trimmed = t.length <= 54 ? t : t.slice(0, 52).replace(/\s+\S*$/, "")
      return {
        category: String(item?.category || "Engineered Hook").trim(),
        title: trimmed,
        character_count: trimmed.length,
        safe_mobile: trimmed.length <= 52,
        why_it_works: String(
          item?.why_it_works ||
            "Sharpens the core promise before mobile cutoff."
        ).trim(),
      }
    })
    .filter((x): x is TitleSuggestionItem => Boolean(x))
    .slice(0, 3)

  const fallbackTitles = generateSmartTitleAlternatives(
    cleanTitle,
    params.niche,
    cleanTranscript
  )
  const finalTitles = validTitles.length >= 2 ? validTitles : fallbackTitles

  const rawThumbText: string[] = Array.isArray(parsed?.thumbnail_text_ideas)
    ? parsed.thumbnail_text_ideas.map((s: any) => String(s || "").trim())
    : []

  const cleanThumbTexts = rawThumbText
    .map((s) => s.replace(/["']/g, "").replace(/\s+/g, " ").trim())
    .filter((s) => {
      const wc = s.split(" ").filter(Boolean).length
      return wc >= 1 && wc <= 4 && s.length <= 28
    })
    .slice(0, 3)

  const fallbackPlaybook = generateThumbnailFixPlaybook(cleanTitle)
  const howToFix: string[] = Array.isArray(parsed?.how_to_fix)
    ? parsed.how_to_fix
        .map((s: any) => String(s || "").trim())
        .filter((s: string) => s.length > 10)
        .slice(0, 4)
    : fallbackPlaybook.how_to_fix

  const titlePatterns: string[] = Array.isArray(parsed?.title_patterns_to_use)
    ? parsed.title_patterns_to_use
        .map((s: any) => String(s || "").trim())
        .filter((s: string) => s.length > 10)
        .slice(0, 3)
    : fallbackPlaybook.title_patterns_to_use

  const optPlan: OptimizationStep[] = Array.isArray(parsed?.optimization_plan)
    ? parsed.optimization_plan
        .map((step: any, i: number) => ({
          priority: Number(step?.priority || i + 1),
          action: String(step?.action || "").trim(),
          rationale: String(step?.rationale || "").trim(),
        }))
        .filter((s: OptimizationStep) => s.action.length > 10)
        .slice(0, 4)
    : []

  const fallbackSeo = generateDescriptionSeo({
    title: cleanTitle,
    niche: params.niche,
    transcript: cleanTranscript,
    competitors: params.competitorMap?.competitors,
  })

  const seoObj = parsed?.description_seo
  const searchHookRaw = String(seoObj?.search_hook || "").trim()
  const descInsights = params.competitorMap?.description_insights
  const descriptionSeo: DescriptionSeoGuidance = {
    search_hook:
      searchHookRaw.length >= 25
        ? searchHookRaw.slice(0, 155)
        : fallbackSeo.search_hook,
    optimized_description:
      String(seoObj?.optimized_description || "").trim().length >= 160
        ? String(seoObj.optimized_description).trim()
        : fallbackSeo.optimized_description,
    chapters:
      Array.isArray(seoObj?.chapters) && seoObj.chapters.length >= 3
        ? seoObj.chapters.map((c: any) => String(c || "").trim()).filter(Boolean).slice(0, 7)
        : fallbackSeo.chapters,
    target_keywords:
      Array.isArray(seoObj?.target_keywords) && seoObj.target_keywords.length >= 3
        ? seoObj.target_keywords.map((k: any) => String(k || "").trim()).filter(Boolean).slice(0, 8)
        : fallbackSeo.target_keywords,
    hashtags:
      Array.isArray(seoObj?.hashtags) && seoObj.hashtags.length >= 2
        ? seoObj.hashtags
            .map((h: any) => String(h || "").trim())
            .filter((h: string) => h.startsWith("#") && h.length >= 3)
            .slice(0, 5)
        : descInsights?.common_hashtags?.length
        ? Array.from(new Set([...descInsights.common_hashtags, ...(fallbackSeo.hashtags || [])])).slice(0, 5)
        : fallbackSeo.hashtags,
    what_works:
      Array.isArray(seoObj?.what_works) && seoObj.what_works.length >= 2
        ? seoObj.what_works.map((w: any) => String(w || "").trim()).filter(Boolean).slice(0, 4)
        : descInsights?.what_works?.length
        ? descInsights.what_works
        : fallbackSeo.what_works,
    avoid:
      Array.isArray(seoObj?.avoid) && seoObj.avoid.length >= 1
        ? seoObj.avoid.map((a: any) => String(a || "").trim()).filter(Boolean).slice(0, 3)
        : descInsights?.avoid?.length
        ? descInsights.avoid
        : fallbackSeo.avoid,
    source_line:
      params.competitorMap?.competitors?.length
        ? `Calibrated against ${params.competitorMap.competitors.length} similar videos' descriptions`
        : fallbackSeo.source_line,
  }

  return {
    output: {
      executive_summary: String(parsed?.executive_summary || "").trim() || undefined,
      visual_diagnosis:
        String(parsed?.visual_diagnosis || "").trim() ||
        fallbackPlaybook.visual_diagnosis,
      primary_bottleneck: String(parsed?.primary_bottleneck || "").trim() || undefined,
      title_suggestions: finalTitles,
      thumbnail_text_ideas:
        cleanThumbTexts.length >= 2
          ? cleanThumbTexts
          : fallbackPlaybook.thumbnail_text_ideas,
      how_to_fix:
        howToFix.length >= 2 ? howToFix : fallbackPlaybook.how_to_fix,
      title_patterns_to_use:
        titlePatterns.length >= 2
          ? titlePatterns
          : fallbackPlaybook.title_patterns_to_use,
      optimization_plan: optPlan.length >= 2 ? optPlan : undefined,
      transcript_critique: parsed?.transcript_critique
        ? {
            verdict: String(parsed.transcript_critique.verdict || "").trim() || undefined,
            hook_advice: String(parsed.transcript_critique.hook_advice || "").trim() || undefined,
            rewritten_opening_hook:
              String(parsed.transcript_critique.rewritten_opening_hook || "").trim() || undefined,
          }
        : undefined,
      description_seo: descriptionSeo,
      model_used: model,
    },
  }
}

export function applyGeminiEnrichmentToReport(
  analysisPayload: any,
  gemini: GeminiPackagingOutput
): any {
  if (!analysisPayload?.data) return analysisPayload
  const data = analysisPayload.data
  const report = data.master_report || {}

  const thumbnailFixes: ThumbnailFixGuidance = {
    visual_diagnosis: gemini.visual_diagnosis,
    thumbnail_text_ideas: gemini.thumbnail_text_ideas,
    how_to_fix: gemini.how_to_fix,
    title_patterns_to_use: gemini.title_patterns_to_use,
  }

  const optimizationPlan: OptimizationStep[] =
    gemini.optimization_plan && gemini.optimization_plan.length >= 2
      ? gemini.optimization_plan
      : [
          {
            priority: 1,
            action: gemini.how_to_fix[0] || report.optimization_plan?.[0]?.action,
            rationale: gemini.visual_diagnosis,
          },
          {
            priority: 2,
            action: gemini.how_to_fix[1] || report.optimization_plan?.[1]?.action,
            rationale: "Improves readability on small mobile YouTube feeds.",
          },
          {
            priority: 3,
            action:
              gemini.how_to_fix[2] ||
              report.optimization_plan?.[2]?.action ||
              "Ensure your first 15 seconds validate the title promise without slow greetings.",
            rationale: "Protects first-30-second viewer retention.",
          },
        ]

  if (data.transcript_promise_audit && gemini.transcript_critique) {
    data.transcript_promise_audit = {
      ...data.transcript_promise_audit,
      verdict:
        gemini.transcript_critique.verdict || data.transcript_promise_audit.verdict,
      hook_advice:
        gemini.transcript_critique.hook_advice ||
        data.transcript_promise_audit.hook_advice,
      rewritten_opening_hook:
        gemini.transcript_critique.rewritten_opening_hook ||
        data.transcript_promise_audit.rewritten_opening_hook,
    }
  }

  data.master_report = {
    ...report,
    summary: gemini.executive_summary || report.summary,
    primary_bottleneck:
      gemini.primary_bottleneck || report.primary_bottleneck,
    title_suggestions: gemini.title_suggestions,
    thumbnail_fixes: thumbnailFixes,
    recommended_angles: gemini.title_suggestions.map((t) => ({
      angle: t.title,
      reason: t.why_it_works,
    })),
    optimization_plan: optimizationPlan,
    description_seo: gemini.description_seo || report.description_seo,
  }

  data.ai = {
    ...(data.ai || {}),
    status: "success",
    model: gemini.model_used,
  }

  return analysisPayload
}
