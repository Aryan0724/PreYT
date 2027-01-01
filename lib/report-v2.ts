/**
 * lib/report-v2.ts
 *
 * Pure, deterministic helpers for the PreYT v2 pre-upload report:
 * - Single source of truth for report keywords & anti-slop grounding
 * - Deduplicates analysis findings into at most 3 concrete, actionable fixes
 * - Uses consistent "Blocker" / "Upgrade" severity labels (replaces Critical/Major/Minor)
 * - Caps displayed score below 70 whenever any blocker remains open
 * - Computes honest competitor outlier ratios relative to niche median views
 * - Formats exportable package text (title, thumb text, opening line, metadata)
 */

import {
  containsGenericSlop,
  diagnoseTitleIssues,
  extractTopicKeywords,
  generateSmartTitleAlternatives,
} from "@/lib/packaging-suggestions"
import type {
  AnalysisData,
  AnalysisResult,
  DescriptionSeoGuidance,
  TitleSuggestionItem,
  TopicCompetitorMap,
  TopicCompetitorVideo,
} from "@/lib/types/analysis"

export type FixSeverity = "blocker" | "upgrade"

export type FixId = "title" | "hook" | "thumbnail"

export interface ReportFix {
  id: FixId
  severity: FixSeverity
  heading: string
  /** Single short source/evidence line, e.g. "mobile cutoff ~50 chars · vs 5 similar videos" */
  evidence: string
  /** Current state or excerpt */
  before: string
  /** Concrete replacement to apply (or concrete edit when non-text) */
  after: string
  /** Whether clicking "Apply fix" mutates a live preview field */
  applyLabel: string
  /** Topic key sent to Ask PreYT chat when user clicks "Why?" */
  chatTopic: "title" | "hook" | "competitors"
}

export interface VerdictState {
  blockers: number
  upgrades: number
  score: number
  label: "Not ready" | "Almost ready" | "Good to go"
  tone: "red" | "amber" | "green"
  /** Exact concise count label, e.g. "1 blocker, 2 upgrades" */
  countLabel: string
  /** Plain-English next-action summary */
  subtitle: string
}

export interface OutlierCompetitor extends TopicCompetitorVideo {
  views_vs_median: number
}

export interface CompetitorCardInsight {
  whyItWorked: string
  vsYourDraft: string
  sharedKeywords: string[]
  descSignals: string[]
}

export interface OutlierSummary {
  medianViews: number
  sampleSize: number
  queryUsed: string
  category: string
  sourceLine: string
  items: OutlierCompetitor[]
}

/**
 * Produces concrete, video-specific takeaways comparing a single competitor outlier
 * directly against the creator's draft title & report keywords.
 */
export function buildCompetitorInsight(
  comp: OutlierCompetitor,
  draftTitle: string,
  reportKeywords: string[]
): CompetitorCardInsight {
  const cleanDraft = (draftTitle || "").trim()
  const draftLen = cleanDraft.length
  const compLen = comp.title_length || comp.title.length
  const diff = draftLen - compLen
  const sharedKeywords = findMatchedReportKeywords(comp.title, reportKeywords)

  const reasons: string[] = []
  if (comp.views_vs_median >= 1.5) {
    reasons.push(`Beat the topic median by ${comp.views_vs_median.toFixed(1)}×`)
  } else if (comp.outlier_ratio >= 1.5) {
    reasons.push(`${comp.outlier_ratio.toFixed(1)}× above its own channel average`)
  } else {
    reasons.push(`Ranks near the top for this search topic`)
  }

  if (comp.title.includes("?")) reasons.push("uses a direct question")
  else if (/\d/.test(comp.title)) reasons.push("anchors with a specific number")
  else if (compLen <= 46) reasons.push("keeps the full hook under 46 chars")

  const vsParts: string[] = []
  if (diff >= 8) {
    vsParts.push(`Your title is ${diff} chars longer (${draftLen} vs ${compLen}) — trim filler to match mobile punch`)
  } else if (diff <= -8) {
    vsParts.push(`Tighter than their title (${draftLen} vs ${compLen} chars) — clear mobile edge`)
  } else {
    vsParts.push(`Similar length (${draftLen} vs ${compLen} chars)`)
  }
  if (sharedKeywords.length > 0) {
    vsParts.push(`shares topic word${sharedKeywords.length > 1 ? "s" : ""}: ${sharedKeywords.slice(0, 3).join(", ")}`)
  }

  const descSignals: string[] = []
  if (comp.has_chapters) descSignals.push("Uses chapters")
  if (comp.description_length && comp.description_length >= 300) {
    descSignals.push(`${comp.description_length}ch description`)
  }
  if (comp.hashtags && comp.hashtags.length > 0) {
    descSignals.push(comp.hashtags.slice(0, 2).join(" "))
  }

  return {
    whyItWorked: reasons.join(" · "),
    vsYourDraft: vsParts.join(" · "),
    sharedKeywords,
    descSignals,
  }
}

const EXTRA_GENERIC_CLICHE_REGEX =
  /\b(built to survive|the hidden edge|hidden edge|change your life|you won'?t believe|mind[- ]?blowing|game[- ]?changer|unlock the secret|secret nobody tells you|wait until the end|must watch|in 202\d)\b/i

export const MOBILE_TITLE_LIMIT = 50
export const HARD_MOBILE_SAFE_LIMIT = 52

export function isGenericSuggestion(text: string): boolean {
  const clean = (text || "").trim()
  if (!clean) return true
  return containsGenericSlop(clean) || EXTRA_GENERIC_CLICHE_REGEX.test(clean)
}

/**
 * Extracts concrete keywords from the draft title, promise audit, and competitor query
 * so every suggestion (in UI and Gemini chat) stays anchored to this exact video.
 */
export function extractReportKeywords(
  title: string,
  data?: Partial<AnalysisData> | null
): string[] {
  const raw = new Set<string>()
  for (const kw of extractTopicKeywords(title, 6)) {
    const clean = kw.trim().toLowerCase()
    if (clean.length >= 3) raw.add(clean)
  }

  const audit = data?.transcript_promise_audit
  const auditWords = [
    ...(Array.isArray(audit?.matched_keywords) ? audit.matched_keywords : []),
    ...(Array.isArray(audit?.missing_keywords) ? audit.missing_keywords : []),
  ]
  for (const w of auditWords) {
    const clean = String(w || "").trim().toLowerCase()
    if (clean.length >= 3) raw.add(clean)
  }

  const query = data?.master_report?.competitor_map?.query_used || ""
  for (const kw of extractTopicKeywords(query, 4)) {
    const clean = kw.trim().toLowerCase()
    if (clean.length >= 3) raw.add(clean)
  }

  return Array.from(raw).slice(0, 12)
}

/**
 * Returns matched report keywords inside a candidate suggestion text.
 */
export function findMatchedReportKeywords(
  text: string,
  reportKeywords: string[]
): string[] {
  const lower = (text || "").toLowerCase()
  return reportKeywords.filter((kw) => {
    const clean = kw.trim().toLowerCase()
    if (clean.length < 3) return false
    const stem = clean.length > 4 ? clean.slice(0, clean.length - 1) : clean
    return lower.includes(clean) || lower.includes(stem)
  })
}

export function isGroundedSuggestion(
  text: string,
  reportKeywords: string[]
): boolean {
  const clean = (text || "").trim()
  if (clean.length < 4) return false
  if (isGenericSuggestion(clean)) return false
  if (reportKeywords.length === 0) return true
  return findMatchedReportKeywords(clean, reportKeywords).length > 0
}

/**
 * Collects grounded, mobile-safe (<= 52 char) title alternatives from the report
 * (never returns generic filler).
 */
export function getGroundedTitleAlternatives(
  currentTitle: string,
  data?: Partial<AnalysisData> | null
): TitleSuggestionItem[] {
  const keywords = extractReportKeywords(currentTitle, data)
  const pool: TitleSuggestionItem[] = []
  const seen = new Set<string>([currentTitle.trim().toLowerCase()])

  const addIfValid = (item: TitleSuggestionItem) => {
    const title = (item.title || "").replace(/\s+/g, " ").trim()
    if (!title || title.length < 10 || title.length > HARD_MOBILE_SAFE_LIMIT + 2) return
    const key = title.toLowerCase()
    if (seen.has(key)) return
    if (!isGroundedSuggestion(title, keywords)) return
    seen.add(key)
    pool.push({
      ...item,
      title,
      character_count: title.length,
      safe_mobile: title.length <= HARD_MOBILE_SAFE_LIMIT,
    })
  }

  for (const s of data?.master_report?.title_suggestions || []) {
    addIfValid(s)
  }

  for (const a of data?.master_report?.recommended_angles || []) {
    const ang = (a?.angle || "").trim()
    if (ang.split(/\s+/).length >= 4 && ang.length <= HARD_MOBILE_SAFE_LIMIT + 2) {
      addIfValid({
        category: "Report Angle",
        title: ang,
        character_count: ang.length,
        safe_mobile: ang.length <= HARD_MOBILE_SAFE_LIMIT,
        why_it_works: a.reason || "Derived from this report's packaging analysis.",
      })
    }
  }

  if (pool.length < 3) {
    const generated = generateSmartTitleAlternatives(
      currentTitle,
      data?.master_report?.competitor_map?.category
    )
    for (const g of generated) {
      addIfValid(g)
      if (pool.length >= 4) break
    }
  }

  return pool.slice(0, 4)
}

/**
 * Picks grounded 2-4 word thumbnail text ideas from the report (zero clichés).
 */
export function getGroundedThumbTextIdeas(
  currentTitle: string,
  data?: Partial<AnalysisData> | null
): string[] {
  const keywords = extractReportKeywords(currentTitle, data)
  const titleLower = currentTitle.trim().toLowerCase()
  const raw = data?.master_report?.thumbnail_fixes?.thumbnail_text_ideas || []
  const valid: string[] = []
  const seen = new Set<string>()

  for (const idea of raw) {
    const clean = String(idea || "").replace(/\s+/g, " ").trim()
    const words = clean.split(/\s+/).filter(Boolean)
    if (words.length < 2 || words.length > 4) continue
    if (clean.toLowerCase() === titleLower) continue
    if (isGenericSuggestion(clean)) continue
    if (keywords.length > 0 && findMatchedReportKeywords(clean, keywords).length === 0) {
      // Allow crisp punchlines only if at least one word is 5+ chars and non-cliche? No, user requested report keywords in every suggestion.
      continue
    }
    const key = clean.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    valid.push(clean.toUpperCase())
  }

  return valid.slice(0, 3)
}

function getHiddenCutoffWords(title: string, limit = MOBILE_TITLE_LIMIT): string {
  const trimmed = title.trim()
  if (trimmed.length <= limit) return ""
  const hidden = trimmed.slice(limit).trim()
  return hidden || trimmed.slice(limit)
}

/**
 * Deduplicates report diagnostics into at most 3 concrete, high-signal fixes.
 * Never invents generic advice when data is healthy or missing.
 */
export function buildReportFixes(
  draftTitle: string,
  result: AnalysisResult
): ReportFix[] {
  const data = result.data
  const compCount = data.master_report?.competitor_map?.competitors?.length || 0
  const compSource =
    compCount > 0 ? ` · vs ${compCount} similar videos` : ""
  const fixes: ReportFix[] = []
  const cleanTitle = (draftTitle || result.metadata?.title || "").trim()
  const titleIssues = diagnoseTitleIssues(cleanTitle)
  const titleAlts = getGroundedTitleAlternatives(cleanTitle, data)

  // 1. Title fix (single canonical entry — eliminates 5x repetition)
  const isTruncated = cleanTitle.length > MOBILE_TITLE_LIMIT
  const hasCompound = titleIssues.some(
    (i) => i.severity === "high" && i.issue.toLowerCase().includes("two ideas")
  )
  const hasMediumTitleIssue = titleIssues.some((i) => i.severity === "medium")

  if (isTruncated || hasCompound) {
    const hidden = getHiddenCutoffWords(cleanTitle, MOBILE_TITLE_LIMIT)
    const bestAlt = titleAlts.find((a) => a.title.length <= MOBILE_TITLE_LIMIT) || titleAlts[0]
    if (bestAlt) {
      fixes.push({
        id: "title",
        severity: isTruncated ? "blocker" : "upgrade",
        heading: isTruncated
          ? "Title is cut off on phones"
          : "Title stacks two ideas at once",
        evidence: isTruncated
          ? `“${hidden}” is hidden after char ${MOBILE_TITLE_LIMIT}${compSource}.`
          : `Split into one clear promise under ${MOBILE_TITLE_LIMIT} chars${compSource}.`,
        before: cleanTitle,
        after: bestAlt.title,
        applyLabel: "Apply title",
        chatTopic: "title",
      })
    }
  } else if (hasMediumTitleIssue && titleAlts[0]) {
    fixes.push({
      id: "title",
      severity: "upgrade",
      heading: "Title hook can be sharper",
      evidence: `${titleIssues.find((i) => i.severity === "medium")?.issue || "Weak tension"}${compSource}.`,
      before: cleanTitle,
      after: titleAlts[0].title,
      applyLabel: "Apply title",
      chatTopic: "title",
    })
  }

  // 2. Promise vs Opening Script fix
  const audit = data.transcript_promise_audit
  if (audit) {
    const matched: string[] = Array.isArray(audit.matched_keywords)
      ? audit.matched_keywords
      : []
    const missing: string[] = Array.isArray(audit.missing_keywords)
      ? audit.missing_keywords
      : []
    const totalPromise = matched.length + missing.length
    const auditScore = Number(audit.score ?? 100)
    const isBlocker =
      audit.bounce_risk === "High" ||
      (totalPromise >= 2 && matched.length / totalPromise < 0.5)
    const isUpgrade =
      !isBlocker &&
      (audit.bounce_risk === "Medium" || missing.length > 0 || auditScore < 80)

    if ((isBlocker || isUpgrade) && (audit.rewritten_opening_hook || audit.hook_advice)) {
      const timing = audit.estimated_delivery_time_sec
        ? `~${audit.estimated_delivery_time_sec}s opening analyzed`
        : "first 30s of script"
      const ratioPart =
        totalPromise > 0
          ? `${matched.length} of ${totalPromise} promise words matched. `
          : ""

      fixes.push({
        id: "hook",
        severity: isBlocker ? "blocker" : "upgrade",
        heading: isBlocker
          ? "Opening does not pay off your promise"
          : "Tighten your opening line",
        evidence: `${ratioPart}Based on ${timing}.`,
        before: audit.verdict || `${audit.bounce_risk || "Medium"} bounce risk`,
        after: audit.rewritten_opening_hook || audit.hook_advice,
        applyLabel: "Use opening line",
        chatTopic: "hook",
      })
    }
  }

  // 3. Thumbnail visual/text fix (concrete metrics only)
  const factors = data.factors || {}
  const contrastRatio = Number(factors.wcag_contrast_ratio ?? 0)
  const safeZoneScore = Number(factors.timestamp_safe_score ?? 100)
  const mobileReadability = Number(factors.mobile_readability ?? 100)
  const clutterRating = Number(factors.clutter_level_rating ?? 0)
  const weakText = (data.weaknesses || []).join(" ").toLowerCase()

  const hasSafeZoneIssue = safeZoneScore > 0 && safeZoneScore < 75
  const hasContrastIssue = contrastRatio > 0 && contrastRatio < 4.5
  const hasClutterOrReadabilityIssue =
    (mobileReadability > 0 && mobileReadability < 72) ||
    clutterRating > 6.5 ||
    weakText.includes("danger zone") ||
    weakText.includes("timestamp") ||
    weakText.includes("too much text") ||
    weakText.includes("clutter")

  if (hasSafeZoneIssue || hasContrastIssue || hasClutterOrReadabilityIssue) {
    const thumbIdeas = getGroundedThumbTextIdeas(cleanTitle, data)
    const concreteHowTo = data.master_report?.thumbnail_fixes?.how_to_fix?.[0] || ""
    const details: string[] = []
    if (hasContrastIssue) {
      details.push(`Contrast ${contrastRatio.toFixed(1)}:1 (target 4.5:1+)`)
    }
    if (hasSafeZoneIssue) {
      details.push(`Bottom-right timer safe zone ${Math.round(safeZoneScore)}/100`)
    }
    if (!hasContrastIssue && !hasSafeZoneIssue && mobileReadability > 0 && mobileReadability < 72) {
      details.push(`Phone readability ${Math.round(mobileReadability)}/100`)
    }
    if (details.length === 0) {
      details.push("Visual check from thumbnail preview")
    }

    const afterText = thumbIdeas[0]
      ? thumbIdeas[0]
      : concreteHowTo || "Move key text clear of bottom-right timer badge and raise subject contrast."

    fixes.push({
      id: "thumbnail",
      severity: hasSafeZoneIssue ? "blocker" : "upgrade",
      heading: hasSafeZoneIssue
        ? "Duration badge covers key area"
        : hasContrastIssue
        ? "Thumbnail contrast is low on phones"
        : "Thumbnail needs cleaner phone readability",
      evidence: `${details.join(" · ")}${compSource}.`,
      before: hasSafeZoneIssue
        ? "Important element inside bottom-right 24% × 26% corner"
        : hasContrastIssue
        ? `Measured ${contrastRatio.toFixed(1)}:1 subject contrast`
        : "Dense text or competing focal elements",
      after: afterText,
      applyLabel: thumbIdeas[0] ? "Preview thumb text" : "Mark fixed",
      chatTopic: "competitors",
    })
  }

  // Sort blockers first, cap at 3
  return fixes
    .sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "blocker" ? -1 : 1))
    .slice(0, 3)
}

export function formatCountLabel(blockers: number, upgrades: number): string {
  const parts: string[] = []
  if (blockers > 0) parts.push(`${blockers} ${blockers === 1 ? "blocker" : "blockers"}`)
  if (upgrades > 0) parts.push(`${upgrades} ${upgrades === 1 ? "upgrade" : "upgrades"}`)
  return parts.length > 0 ? parts.join(", ") : "Ready to upload"
}

/**
 * Computes consistent verdict state + secondary score.
 * Rule: any open blocker caps the displayed score strictly below 70.
 */
export function computeVerdictState(
  baseScore: number,
  fixes: ReportFix[],
  applied: Partial<Record<FixId, boolean>>
): VerdictState {
  const safeBase = Number.isFinite(baseScore) && baseScore > 0 ? Math.round(baseScore) : 70
  const remaining = fixes.filter((f) => !applied[f.id])
  const blockers = remaining.filter((f) => f.severity === "blocker").length
  const upgrades = remaining.filter((f) => f.severity === "upgrade").length

  const resolvedBlockers = fixes.filter((f) => f.severity === "blocker" && applied[f.id]).length
  const resolvedUpgrades = fixes.filter((f) => f.severity === "upgrade" && applied[f.id]).length

  let score = safeBase + resolvedBlockers * 11 + resolvedUpgrades * 5
  if (blockers > 0) {
    // Any unresolved blocker strictly caps the score at 69 so the score never contradicts the verdict.
    score = Math.min(score, 69 - Math.max(0, blockers - 1) * 4)
  } else if (upgrades > 0) {
    score = Math.min(score, 89)
  } else {
    score = Math.max(Math.min(score, 98), 80)
  }
  score = Math.max(25, Math.min(98, Math.round(score)))

  let label: VerdictState["label"]
  let tone: VerdictState["tone"]
  if (blockers > 0) {
    label = "Not ready"
    tone = "red"
  } else if (upgrades > 0) {
    label = "Almost ready"
    tone = "amber"
  } else {
    label = "Good to go"
    tone = "green"
  }

  const countLabel = formatCountLabel(blockers, upgrades)
  const subtitle =
    remaining.length > 0
      ? `Still to fix: ${remaining.map((f) => f.heading.toLowerCase()).join("; ")}.`
      : "No blockers or upgrades left. Export your package and upload."

  return { blockers, upgrades, score, label, tone, countLabel, subtitle }
}

/**
 * Computes real median views across the fetched competitor set and returns 3-5 outlier cards.
 */
export function computeCompetitorOutliers(
  competitorMap?: TopicCompetitorMap | null,
  maxItems = 5
): OutlierSummary | null {
  const list = competitorMap?.competitors || []
  if (!competitorMap || list.length === 0) return null

  const viewsSorted = list
    .map((c) => Number(c.video_views || 0))
    .filter((v) => v > 0)
    .sort((a, b) => a - b)

  const mid = Math.floor(viewsSorted.length / 2)
  const medianViews =
    viewsSorted.length === 0
      ? 0
      : viewsSorted.length % 2 === 1
      ? viewsSorted[mid]
      : Math.round((viewsSorted[mid - 1] + viewsSorted[mid]) / 2)

  const items: OutlierCompetitor[] = list
    .map((c) => {
      const views = Number(c.video_views || 0)
      const vsMedian =
        medianViews > 0 && views > 0
          ? views / medianViews
          : Number(c.outlier_ratio || 1)
      return {
        ...c,
        views_vs_median: Number(vsMedian.toFixed(1)),
      }
    })
    .sort((a, b) => b.views_vs_median - a.views_vs_median)
    .slice(0, maxItems)

  const queryPart = competitorMap.query_used ? ` on “${competitorMap.query_used}”` : ""
  const sourceLine = `vs ${list.length} similar videos${queryPart}`

  return {
    medianViews,
    sampleSize: list.length,
    queryUsed: competitorMap.query_used || "",
    category: competitorMap.category || "",
    sourceLine,
    items,
  }
}

export function formatCompactViews(num: number): string {
  if (!num || num <= 0) return "0"
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return String(num)
}

export function buildExportPackageText(params: {
  title: string
  thumbText?: string
  openingHook?: string
  descriptionSeo?: DescriptionSeoGuidance
}): string {
  const lines: string[] = [
    "=== PreYT Upload Package ===",
    "",
    `TITLE (${params.title.length} chars):`,
    params.title,
  ]

  if (params.thumbText) {
    lines.push("", "THUMBNAIL TEXT:", params.thumbText)
  }

  if (params.openingHook) {
    lines.push("", "OPENING LINE (0:00–0:15):", params.openingHook)
  }

  if (params.descriptionSeo?.optimized_description) {
    lines.push("", "DESCRIPTION:", params.descriptionSeo.optimized_description)
  }

  if (params.descriptionSeo?.chapters?.length) {
    lines.push("", "CHAPTERS:", params.descriptionSeo.chapters.join("\n"))
  }

  if (params.descriptionSeo?.target_keywords?.length) {
    lines.push("", "KEYWORDS:", params.descriptionSeo.target_keywords.join(", "))
  }

  return lines.join("\n")
}
