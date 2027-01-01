import test from "node:test"
import assert from "node:assert/strict"
import {
  buildCompetitorInsight,
  buildExportPackageText,
  buildReportFixes,
  computeCompetitorOutliers,
  computeVerdictState,
  extractReportKeywords,
  formatCountLabel,
  isGenericSuggestion,
  isGroundedSuggestion,
} from "../lib/report-v2"
import { generateDescriptionSeo } from "../lib/packaging-suggestions"
import type { AnalysisResult } from "../lib/types/analysis"

const mockResult: AnalysisResult = {
  status: "success",
  metadata: {
    analysis_id: "test_12345678",
    processing_time: 0.2,
    engine_version: "v2",
  },
  data: {
    engine_version: "v2",
    score: 82,
    tier: "A",
    confidence: "90%",
    factors: {
      wcag_contrast_ratio: 4.1,
      mobile_readability: 68,
      timestamp_safe_score: 90,
      brightness: 130,
    },
    strengths: [],
    weaknesses: ["Contrast could be higher"],
    improvements: [],
    master_report: {
      summary: "Test summary",
      primary_bottleneck: "Title cutoff",
      diagnosis: {
        root_cause: "Title exceeds 50 characters",
        severity: "Critical",
        evidence: "55 chars",
        expected_consequence: "Truncated ending",
      },
      optimization_plan: [],
      title_suggestions: [
        {
          category: "Concise",
          title: "How Humans Built the Pyramid With No Tools",
          character_count: 42,
          safe_mobile: true,
          why_it_works: "Keeps Tools visible under 50 chars",
        },
        {
          category: "Generic",
          title: "The Complete Guide Built to Survive",
          character_count: 35,
          safe_mobile: true,
          why_it_works: "Should be filtered out",
        },
      ],
      thumbnail_fixes: {
        visual_diagnosis: "Low contrast",
        thumbnail_text_ideas: ["BUILT TO SURVIVE", "NO TOOLS USED", "THE HIDDEN EDGE"],
        how_to_fix: ["Boost contrast above 4.5:1"],
        title_patterns_to_use: [],
      },
      competitor_map: {
        query_used: "Great Pyramid tools",
        category: "Education",
        avg_title_length: 46,
        pct_with_numbers: 40,
        pct_with_questions: 60,
        takeaway: "Keep payoff in first 40 characters.",
        competitors: [
          {
            video_id: "v1",
            title: "Who Lifted These Giants?",
            channel_name: "Rival A",
            channel_avg_views: 80000,
            video_views: 400000,
            outlier_ratio: 5.0,
            thumbnail_url: "https://example.com/1.jpg",
            youtube_url: "https://youtube.com/watch?v=v1",
            published_at: "2026-12-01",
            title_length: 24,
            packaging_signals: ["Question"],
          },
          {
            video_id: "v2",
            title: "Inside the Great Pyramid",
            channel_name: "Rival B",
            channel_avg_views: 60000,
            video_views: 100000,
            outlier_ratio: 1.7,
            thumbnail_url: "https://example.com/2.jpg",
            youtube_url: "https://youtube.com/watch?v=v2",
            published_at: "2026-12-05",
            title_length: 24,
            packaging_signals: [],
          },
          {
            video_id: "v3",
            title: "Pyramid Stone Ramp Theory",
            channel_name: "Rival C",
            channel_avg_views: 50000,
            video_views: 50000,
            outlier_ratio: 1.0,
            thumbnail_url: "https://example.com/3.jpg",
            youtube_url: "https://youtube.com/watch?v=v3",
            published_at: "2026-12-08",
            title_length: 25,
            packaging_signals: [],
          },
        ],
      },
    },
    transcript_promise_audit: {
      score: 62,
      bounce_risk: "Medium",
      verdict: "Slow intro delays payoff",
      matched_keywords: ["humans"],
      missing_keywords: ["pyramid", "tools"],
      hook_advice: "Lead with tools in the first 10 seconds.",
      rewritten_opening_hook: "Here is how humans built the Great Pyramid with zero modern tools.",
      word_count: 40,
      estimated_delivery_time_sec: 16,
    },
  },
}

test("formatCountLabel uses blocker/upgrade wording", () => {
  assert.equal(formatCountLabel(1, 2), "1 blocker, 2 upgrades")
  assert.equal(formatCountLabel(2, 0), "2 blockers")
  assert.equal(formatCountLabel(0, 1), "1 upgrade")
  assert.equal(formatCountLabel(0, 0), "Ready to upload")
})

test("generic slop & keyword grounding filters work strictly", () => {
  const kws = extractReportKeywords(
    "How Humans Built the Great Pyramid Without Modern Tools",
    mockResult.data
  )
  assert.equal(isGenericSuggestion("Built to Survive"), true)
  assert.equal(isGenericSuggestion("The Hidden Edge"), true)
  assert.equal(isGenericSuggestion("The Complete Guide"), true)
  assert.equal(isGroundedSuggestion("Built to Survive", kws), false)
  assert.equal(isGroundedSuggestion("Completely Unrelated Cats", kws), false)
  assert.equal(
    isGroundedSuggestion("How Humans Built the Pyramid With No Tools", kws),
    true
  )
})

test("buildReportFixes deduplicates to max 3 and computeVerdictState caps score below 70 with blockers", () => {
  const fixes = buildReportFixes(
    "How Humans Built the Great Pyramid Without Modern Tools",
    mockResult
  )
  assert.ok(fixes.length >= 2 && fixes.length <= 3)
  assert.equal(fixes[0].severity, "blocker")

  const initial = computeVerdictState(82, fixes, {})
  assert.equal(initial.label, "Not ready")
  assert.ok(initial.score < 70, `Expected < 70 when blocker open, got ${initial.score}`)
  assert.ok(initial.countLabel.includes("blocker"))

  // Apply all fixes -> Good to go
  const allApplied = Object.fromEntries(fixes.map((f) => [f.id, true]))
  const done = computeVerdictState(82, fixes, allApplied)
  assert.equal(done.label, "Good to go")
  assert.equal(done.blockers, 0)
  assert.equal(done.upgrades, 0)
  assert.ok(done.score >= 80)
})

test("computeCompetitorOutliers calculates real median view ratio", () => {
  const summary = computeCompetitorOutliers(mockResult.data.master_report.competitor_map, 5)
  assert.ok(summary)
  assert.equal(summary.medianViews, 100000)
  assert.equal(summary.items[0].video_id, "v1")
  assert.equal(summary.items[0].views_vs_median, 4.0)
  assert.equal(summary.items[2].views_vs_median, 0.5)
})

test("buildExportPackageText includes title and optional metadata", () => {
  const txt = buildExportPackageText({
    title: "How Humans Built the Pyramid With No Tools",
    thumbText: "NO TOOLS USED",
    openingHook: "Here is how humans built the Great Pyramid.",
  })
  assert.match(txt, /TITLE \(42 chars\):/)
  assert.match(txt, /NO TOOLS USED/)
  assert.match(txt, /OPENING LINE/)
})

test("buildCompetitorInsight generates specific draft-vs-outlier notes", () => {
  const summary = computeCompetitorOutliers(mockResult.data.master_report.competitor_map, 5)
  assert.ok(summary)
  const kws = extractReportKeywords("How Humans Built the Great Pyramid Without Modern Tools", mockResult.data)
  const insight = buildCompetitorInsight(
    summary.items[0],
    "How Humans Built the Great Pyramid Without Modern Tools",
    kws
  )
  assert.match(insight.whyItWorked, /4\.0×|median/)
  assert.match(insight.vsYourDraft, /chars longer/)
})

test("generateDescriptionSeo produces complete description with chapters, hashtags, and tips", () => {
  const seo = generateDescriptionSeo({
    title: "How Humans Built the Pyramid With No Tools",
    niche: "Education",
    competitors: mockResult.data.master_report.competitor_map?.competitors,
  })
  assert.ok(seo.optimized_description.length > 260)
  assert.ok(seo.chapters.length >= 4)
  assert.ok((seo.hashtags?.length || 0) >= 2)
  assert.ok((seo.what_works?.length || 0) >= 2)
  assert.ok((seo.avoid?.length || 0) >= 1)
})
