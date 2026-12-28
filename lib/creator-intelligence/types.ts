export type CreatorArchetypeName =
  | "The Attention Engineer"
  | "The Story Architect"
  | "The Educational Authority"
  | "The Experimenter"
  | "The Entertainment Machine"
  | "The Niche Specialist"
  | "The Trend Chaser"
  | "The Community Builder"

export type VideoFormat = "short" | "long"

export interface CreatorVideoItem {
  videoId: string
  title: string
  description: string
  thumbnailUrl: string
  publishedAt: string
  ageDays: number
  durationSeconds: number
  durationFormatted: string
  format: VideoFormat
  views: number
  likes: number
  comments: number
  engagementRate: number
  performanceMultiple: number // vs same-format median (or channel median if few videos)
  topicTokens: string[]
  primaryTopic: string
  titleLength: number
  isMobileSafe: boolean
  hasNumber: boolean
  hasQuestion: boolean
  hasContrastOrTension: boolean
  titleStructure: string
  reasons?: string[]
}

export interface DimensionScore {
  key:
    | "contentPerformance"
    | "titleIntelligence"
    | "thumbnailIntelligence"
    | "publishingStrategy"
    | "audienceResonance"
    | "contentStrategy"
    | "growthMomentum"
    | "competitivePosition"
  label: string
  shortLabel: string
  score: number // 0-100
  grade: "S" | "A" | "B" | "C" | "D"
  weight: number
  summary: string
  formula: string
  metrics: Array<{ label: string; value: string }>
  dataAvailability: "measured" | "partial" | "estimated"
}

export interface CompetitorProfile {
  channelId: string
  title: string
  handle: string
  avatarUrl: string
  subscriberCount: number
  totalViews: number
  videoCount: number
  primaryNiche: string
  sizeRatioVsTarget: number // competitor subs / target subs
  relevanceReason: string
  uploadsAnalyzed: number
  uploadsPerMonth: number
  medianViews: number
  avgViews: number
  medianViewsPerSub: number // views / max(1, subs)
  recentMedianViews: number
  breakoutRate: number // % of analyzed uploads >= 2x median
  engagementRate: number
  avgTitleLength: number
  shortsSharePct: number
  consistencyScore: number
  topTopics: string[]
  topTitlePatterns: string[]
  topVideo: {
    videoId: string
    title: string
    thumbnailUrl: string
    views: number
    multiple: number
    format: VideoFormat
  } | null
  sampleVideos: Array<{
    videoId: string
    title: string
    views: number
    publishedAt: string
    ageDays: number
    format: VideoFormat
    topicTokens: string[]
  }>
}

export interface TopicGapComparison {
  topic: string
  targetVideoCount: number
  targetMedianViews: number | null
  competitorVideoCount: number
  competitorMedianViews: number
  competitorChannels: string[]
  normalizedRatio: number | null // competitor median views/sub vs target median views/sub
  verdict: "competitor_edge" | "untapped_gap" | "target_edge"
  evidence: string
}

export interface CompetitorOutperformanceItem {
  title: string
  evidence: string
  competitorName: string
  metricComparison: string
  confidence: "high" | "medium"
}

export interface BottleneckItem {
  title: string
  severity: "critical" | "high" | "medium"
  evidence: string
  whyItMatters: string
  solution: string
}

export interface OpportunityIdea {
  title: string
  thumbnailConcept: string
  thumbText: string
  openingHook: string
  recommendedFormat: string
  whyItFits: string
  evidence: string
  opportunityScore: number // 0-100 estimated score, clearly labeled as estimate
}

export interface ActionPlanWeek {
  week: number
  theme: string
  goal: string
  tasks: string[]
  experiments: string[]
  kpis: string[]
}

export interface ThumbnailCvSummary {
  sampleCount: number
  avgContrastRatio: number
  avgBrightness: number
  avgSaturation: number
  avgEdgeDensity: number
  avgBottomRightClutter: number
  consistencyScore: number // 0-100 based on palette + brightness similarity
  dominantPalette: string[]
  topVisualNote: string
}

export interface CreatorIntelligenceReport {
  id: string
  slug: string
  generatedAt: string
  dataFreshUntil: string
  aiPowered: boolean
  aiStatusNote: string | null
  confidence: "high" | "medium" | "low"
  confidenceNote: string | null
  privateMetricsNote: string
  identity: {
    channelId: string
    title: string
    handle: string
    customUrl: string
    description: string
    avatarUrl: string
    bannerUrl: string | null
    country: string | null
    createdAt: string
    channelAgeLabel: string
    channelAgeDays: number
    subscriberCount: number
    totalViews: number
    totalVideos: number
    uploadsAnalyzed: number
    primaryNiche: string
    secondaryNiches: string[]
    uploadsPerMonth: number
    avgUploadGapDays: number | null
    avgViews: number
    medianViews: number
    longFormCount: number
    shortsCount: number
    longFormSharePct: number
    shortsSharePct: number
    longFormMedianViews: number | null
    shortsMedianViews: number | null
    typicalDurationSeconds: number
    typicalDurationFormatted: string
  }
  archetype: {
    name: CreatorArchetypeName
    tagline: string
    signals: string[]
  }
  scorecard: {
    overallScore: number
    grade: "S" | "A" | "B" | "C" | "D"
    dimensions: DimensionScore[]
    strengths: string[]
    weaknesses: string[]
    priorities: string[]
    surpriseInsight: string
  }
  channelDna: {
    dominantThemes: string[]
    emotionalTriggers: string[]
    winningFormats: string[]
    winningTitlePatterns: string[]
    winningThumbnailPatterns: string[]
    mostSuccessfulTopics: string[]
    audienceAppeal: string
    contentPersonality: string
    typicalVideoLength: string
    strongestPublishingFormat: string
    thumbnailSummary: string
    radarAxes: Array<{ label: string; score: number }>
  }
  performance: {
    videos: CreatorVideoItem[]
    breakoutVideos: CreatorVideoItem[]
    underperformingVideos: CreatorVideoItem[]
    trendDirection: "rising" | "steady" | "cooling" | "insufficient_data"
    recentMedianViews: number
    historicalMedianViews: number
    momentumPct: number | null
    breakoutFrequencyPct: number
    avgEngagementRate: number
    avgLikesPer1kViews: number
    avgCommentsPer1kViews: number
    viewsPerSubRatio: number
    consistencyCv: number | null
    titleDiversityScore: number
    mobileSafePct: number
    avgTitleLength: number
  }
  competitors: {
    list: CompetitorProfile[]
    selectionCriteria: string
    targetPositionRank: number
    totalCompared: number
    targetNormalizedViewsPerSub: number
    peerMedianViewsPerSub: number
    topicComparisons: TopicGapComparison[]
    whyOutperforming: CompetitorOutperformanceItem[]
    winningStrategies: string[]
    howToBeatThem: string[]
    positioningSummary: string
  }
  opportunities: OpportunityIdea[]
  bottlenecks: BottleneckItem[]
  actionPlan: {
    recommendedCadence: string
    weeks: ActionPlanWeek[]
    disclaimer: string
  }
  shareCard: {
    headlineStrength: string
    headlineWeakness: string
    surpriseInsight: string
    competitorPosition: string
    topOpportunity: string
  }
}
