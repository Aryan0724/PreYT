import test from "node:test"
import assert from "node:assert/strict"

import {
  buildTopicGapComparisons,
  buildXShareUrl,
  computeDimensionScorecard,
  computeMomentum,
  computeUploadCadence,
  deriveCreatorArchetype,
  enrichVideos,
  parseChannelIdentifier,
  parseIsoDurationSeconds,
} from "../lib/creator-intelligence/scoring"
import type { CompetitorProfile } from "../lib/creator-intelligence/types"

test("parseChannelIdentifier supports URL, @handle, channel ID, and bare username", () => {
  assert.deepEqual(parseChannelIdentifier("@veritasium"), { type: "handle", value: "veritasium" })
  assert.deepEqual(parseChannelIdentifier("https://www.youtube.com/@Fireship?sub=1"), {
    type: "handle",
    value: "Fireship",
  })
  assert.deepEqual(parseChannelIdentifier("https://www.youtube.com/channel/UCX6OQ3DkcsbYNE6H8uQQuVA"), {
    type: "channelId",
    value: "UCX6OQ3DkcsbYNE6H8uQQuVA",
  })
  assert.deepEqual(parseChannelIdentifier("UCX6OQ3DkcsbYNE6H8uQQuVA"), {
    type: "channelId",
    value: "UCX6OQ3DkcsbYNE6H8uQQuVA",
  })
  assert.deepEqual(parseChannelIdentifier("mkbhd"), { type: "handle", value: "mkbhd" })
  assert.deepEqual(parseChannelIdentifier("https://www.youtube.com/c/ThinkMediaTV"), {
    type: "query",
    value: "ThinkMediaTV",
  })
})

test("enrichVideos separates Shorts and long-form medians accurately", () => {
  assert.equal(parseIsoDurationSeconds("PT12M30S"), 750)
  assert.equal(parseIsoDurationSeconds("PT45S"), 45)

  const videos = enrichVideos([
    { videoId: "l1", title: "How AI Agents Work", description: "", thumbnailUrl: "https://i.ytimg.com/vi/l1/hqdefault.jpg", publishedAt: "2026-12-01T00:00:00Z", durationSeconds: 600, views: 10000, likes: 500, comments: 50 },
    { videoId: "l2", title: "AI Agents Mistake That Cost Millions", description: "", thumbnailUrl: "https://i.ytimg.com/vi/l2/hqdefault.jpg", publishedAt: "2026-11-24T00:00:00Z", durationSeconds: 700, views: 10000, likes: 400, comments: 40 },
    { videoId: "l3", title: "I Tested 5 AI Agents for Real Work", description: "", thumbnailUrl: "https://i.ytimg.com/vi/l3/hqdefault.jpg", publishedAt: "2026-11-17T00:00:00Z", durationSeconds: 800, views: 40000, likes: 2200, comments: 200 },
    { videoId: "s1", title: "Quick AI Tip #shorts", description: "", thumbnailUrl: "https://i.ytimg.com/vi/s1/hqdefault.jpg", publishedAt: "2026-12-02T00:00:00Z", durationSeconds: 40, views: 100000, likes: 4000, comments: 80 },
    { videoId: "s2", title: "AI Demo", description: "", thumbnailUrl: "https://i.ytimg.com/vi/s2/hqdefault.jpg", publishedAt: "2026-11-25T00:00:00Z", durationSeconds: 35, views: 100000, likes: 3800, comments: 90 },
    { videoId: "s3", title: "Fast Automation Hack", description: "", thumbnailUrl: "https://i.ytimg.com/vi/s3/hqdefault.jpg", publishedAt: "2026-11-18T00:00:00Z", durationSeconds: 45, views: 200000, likes: 9000, comments: 200 },
  ])

  const l3 = videos.find((v) => v.videoId === "l3")!
  const s3 = videos.find((v) => v.videoId === "s3")!
  assert.equal(l3.format, "long")
  assert.equal(l3.performanceMultiple, 4) // 40K vs 10K long-form median (NOT skewed by Shorts!)
  assert.equal(s3.format, "short")
  assert.equal(s3.performanceMultiple, 2) // 200K vs 100K short-form median
})

test("scorecard returns 8 bounded 0-100 dimensions and normalized peer rank", () => {
  const videos = enrichVideos([
    { videoId: "v1", title: "I Tested AI Automation Workflows", description: "", thumbnailUrl: "https://i.ytimg.com/vi/v1/hqdefault.jpg", publishedAt: "2026-12-20T00:00:00Z", durationSeconds: 720, views: 25000, likes: 1200, comments: 110 },
    { videoId: "v2", title: "I Built an AI Agent From Scratch", description: "", thumbnailUrl: "https://i.ytimg.com/vi/v2/hqdefault.jpg", publishedAt: "2026-12-13T00:00:00Z", durationSeconds: 680, views: 18000, likes: 900, comments: 75 },
    { videoId: "v3", title: "Why Automation Breaks at Scale?", description: "", thumbnailUrl: "https://i.ytimg.com/vi/v3/hqdefault.jpg", publishedAt: "2026-12-06T00:00:00Z", durationSeconds: 610, views: 11000, likes: 500, comments: 45 },
    { videoId: "v4", title: "5 AI Workflow Rules That Save Hours", description: "", thumbnailUrl: "https://i.ytimg.com/vi/v4/hqdefault.jpg", publishedAt: "2026-11-29T00:00:00Z", durationSeconds: 640, views: 9500, likes: 430, comments: 32 },
    { videoId: "v5", title: "Stop Using These AI Prompts", description: "", thumbnailUrl: "https://i.ytimg.com/vi/v5/hqdefault.jpg", publishedAt: "2026-11-22T00:00:00Z", durationSeconds: 590, views: 8800, likes: 380, comments: 28 },
    { videoId: "v6", title: "The Truth About No-Code AI Agents", description: "", thumbnailUrl: "https://i.ytimg.com/vi/v6/hqdefault.jpg", publishedAt: "2026-11-15T00:00:00Z", durationSeconds: 710, views: 10200, likes: 470, comments: 40 },
  ])

  const cadence = computeUploadCadence(videos.map((v) => v.publishedAt))
  const momentum = computeMomentum(videos)
  assert.equal(cadence.avgGapDays, 7)

  const comp: CompetitorProfile = {
    channelId: "UCcomp1",
    title: "Peer Lab",
    handle: "@peerlab",
    avatarUrl: "",
    subscriberCount: 100000,
    totalViews: 5000000,
    videoCount: 120,
    primaryNiche: "AI & Productivity",
    sizeRatioVsTarget: 1,
    relevanceReason: "Comparable channel size",
    uploadsAnalyzed: 6,
    uploadsPerMonth: 4.3,
    medianViews: 42000,
    avgViews: 45000,
    medianViewsPerSub: 0.42,
    recentMedianViews: 44000,
    breakoutRate: 33,
    engagementRate: 4.1,
    avgTitleLength: 42,
    shortsSharePct: 0,
    consistencyScore: 88,
    topTopics: ["automation", "agents"],
    topTitlePatterns: ["Experiment / First-Person"],
    topVideo: null,
    sampleVideos: [
      { videoId: "c1", title: "AI Automation Stack", views: 42000, publishedAt: "2026-12-10T00:00:00Z", ageDays: 18, format: "long", topicTokens: ["automation", "stack"] },
      { videoId: "c2", title: "Automation for Teams", views: 44000, publishedAt: "2026-12-01T00:00:00Z", ageDays: 27, format: "long", topicTokens: ["automation", "teams"] },
    ],
  }

  const card = computeDimensionScorecard({
    videos,
    subscriberCount: 100000,
    uploadsPerMonth: cadence.uploadsPerMonth,
    consistencyCv: cadence.consistencyCv,
    longFormSharePct: 100,
    shortsSharePct: 0,
    momentum,
    competitors: [comp],
  })

  assert.equal(card.dimensions.length, 8)
  assert.ok(card.overallScore >= 0 && card.overallScore <= 100)
  for (const d of card.dimensions) {
    assert.ok(d.score >= 0 && d.score <= 100, `${d.key} out of range`)
    assert.ok(d.formula.length > 10)
  }

  const gaps = buildTopicGapComparisons(videos, 100000, [comp])
  assert.ok(gaps.some((g) => g.topic === "automation" && g.verdict === "competitor_edge"))

  const arch = deriveCreatorArchetype({
    videos,
    primaryNiche: "AI & Productivity",
    uploadsPerMonth: cadence.uploadsPerMonth,
    avgEngagementRate: card.metrics.avgEngagementRate,
    breakoutFrequencyPct: card.metrics.breakoutFrequencyPct,
    shortsSharePct: 0,
    typicalDurationSec: 660,
  })
  assert.equal(arch.name, "The Experimenter")
})

test("buildXShareUrl encodes pre-filled Creator Report Card tweet accurately", () => {
  const url = buildXShareUrl({
    score: 84,
    archetype: "The Story Architect",
    opportunity: "Cover untapped niche gap",
    reportUrl: "https://preyt.integralgroups.in/creator-intelligence/ci_demo",
  })
  assert.ok(url.startsWith("https://twitter.com/intent/tweet?text="))
  const decoded = decodeURIComponent(url.split("?text=")[1])
  assert.ok(decoded.includes("84/100"))
  assert.ok(decoded.includes("The Story Architect"))
  assert.ok(decoded.includes("https://preyt.integralgroups.in/creator-intelligence/ci_demo"))
})

test("admin creator-intelligence route enforces admin auth and validates DELETE body", async () => {
  const { NextRequest } = await import("next/server")
  const { GET, DELETE } = await import("../app/api/admin/creator-intelligence/route")

  const prevKey = process.env.ADMIN_SECRET_KEY
  process.env.ADMIN_SECRET_KEY = "test-admin-secret-ci"
  try {
    const anonGet = await GET(new NextRequest("http://localhost:3000/api/admin/creator-intelligence"))
    assert.equal(anonGet.status, 401)

    const anonDel = await DELETE(
      new NextRequest("http://localhost:3000/api/admin/creator-intelligence", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: "ci_missing" }),
      })
    )
    assert.equal(anonDel.status, 401)

    const authGet = await GET(
      new NextRequest("http://localhost:3000/api/admin/creator-intelligence", {
        headers: { "x-admin-key": "test-admin-secret-ci" },
      })
    )
    assert.equal(authGet.status, 200)
    const getJson = (await authGet.json()) as { success?: boolean; reports?: unknown[] }
    assert.equal(getJson.success, true)
    assert.ok(Array.isArray(getJson.reports))

    const badJsonDel = await DELETE(
      new NextRequest("http://localhost:3000/api/admin/creator-intelligence", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "x-admin-key": "test-admin-secret-ci",
        },
        body: "{bad-json",
      })
    )
    assert.equal(badJsonDel.status, 400)

    const missingDel = await DELETE(
      new NextRequest("http://localhost:3000/api/admin/creator-intelligence", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "x-admin-key": "test-admin-secret-ci",
        },
        body: JSON.stringify({ id: "ci_does_not_exist_12345" }),
      })
    )
    assert.equal(missingDel.status, 404)
  } finally {
    if (prevKey === undefined) delete process.env.ADMIN_SECRET_KEY
    else process.env.ADMIN_SECRET_KEY = prevKey
  }
})
