// lib/credit-costs.ts - Shared client/server credit cost schedule & subscription tier limits.

export const CREDIT_COSTS = {
  title_check: 5,
  lookup: 5,
  thumbnail_check: 10,
  feed_sim: 10,
  outlier: 10,
  topic: 10,
  competitors: 10,
  ideas: 15,
  rescue: 15,
  radar: 15,
  analyze: 25,
  compare: 25,
  deep_research: 75,
} as const

export type CreditAction = keyof typeof CREDIT_COSTS

export interface CreditCostDescriptor {
  action: CreditAction
  label: string
  description: string
  cost: number
}

export const CREDIT_COST_ITEMS: readonly CreditCostDescriptor[] = [
  {
    action: "title_check",
    label: "Quick Title / Metadata Check",
    description: "Mobile cutoff preview, hook structure, and SEO check",
    cost: CREDIT_COSTS.title_check,
  },
  {
    action: "lookup",
    label: "Channel Benchmark Lookup",
    description: "Pull channel baseline views and authority tier",
    cost: CREDIT_COSTS.lookup,
  },
  {
    action: "thumbnail_check",
    label: "Thumbnail Visual Check",
    description: "Contrast, focal clarity, and safe-zone visual audit",
    cost: CREDIT_COSTS.thumbnail_check,
  },
  {
    action: "feed_sim",
    label: "Live Feed Simulator",
    description: "Compare your thumbnail + title inside live YouTube feeds",
    cost: CREDIT_COSTS.feed_sim,
  },
  {
    action: "outlier",
    label: "Niche Outlier Scan",
    description: "Find real breakout videos outperforming channel baselines",
    cost: CREDIT_COSTS.outlier,
  },
  {
    action: "topic",
    label: "Topic Volume & Keyword Research",
    description: "Autocomplete demand signals and keyword intent breakdown",
    cost: CREDIT_COSTS.topic,
  },
  {
    action: "competitors",
    label: "Competitor Channel Sync",
    description: "Track and refresh a competitor channel snapshot",
    cost: CREDIT_COSTS.competitors,
  },
  {
    action: "ideas",
    label: "AI Title & Hook Generator",
    description: "Generate mobile-safe titles & opening hooks from live winners",
    cost: CREDIT_COSTS.ideas,
  },
  {
    action: "rescue",
    label: "Video Rescue Diagnostic",
    description: "Flag underperforming uploads with concrete title/packaging fixes",
    cost: CREDIT_COSTS.rescue,
  },
  {
    action: "radar",
    label: "Creator Radar Topic Scan",
    description: "Live trending breakout topics and opportunity scores",
    cost: CREDIT_COSTS.radar,
  },
  {
    action: "analyze",
    label: "Full Video Packaging Audit",
    description: "Complete thumbnail + title + transcript + Gemini competitor report",
    cost: CREDIT_COSTS.analyze,
  },
  {
    action: "compare",
    label: "A/B Thumbnail & Title Split Test",
    description: "Head-to-head ranking across multiple packaging variants",
    cost: CREDIT_COSTS.compare,
  },
  {
    action: "deep_research",
    label: "Batch Outlier & Deep Research",
    description: "Multi-video batch scoring and deep competitor analysis",
    cost: CREDIT_COSTS.deep_research,
  },
] as const

export const TIER_ENTITLEMENTS = {
  free: {
    displayName: "Free",
    monthlyCredits: 150,
    maxChannels: 1,
    maxCompetitors: 2,
    historyDays: 7 as number | null,
  },
  pro: {
    displayName: "Pro",
    monthlyCredits: 2000,
    maxChannels: 3,
    maxCompetitors: 10,
    historyDays: 90 as number | null,
  },
  pro_max: {
    displayName: "Pro Max",
    monthlyCredits: 5000,
    maxChannels: 10,
    maxCompetitors: 30,
    historyDays: null as number | null,
  },
} as const
