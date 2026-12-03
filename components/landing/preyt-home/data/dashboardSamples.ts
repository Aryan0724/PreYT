const thumbAiTools = "/landing/thumb-ai-tools.webp";

export interface AuditSample {
  id: string;
  shortName: string;
  niche: string;
  defaultTitle: string;
  duration: string;
  viewsPreview: string;
  thumbImage?: string;
  thumbAlt: string;
  thumbHeadline: string;
  thumbSubtext: string;
  cornerBlockedText?: string;
  contrastScore: number;
  rimContrastRatio: string;
  glanceability: string;
  focalPoint: string;
  hookAlignment: number;
  introDelivery: string;
  bounceRisk: "LOW" | "MODERATE" | "HIGH";
  matchedKeywords: string[];
  outlierMultiplier: string;
  ctrMidpoint: string;
  ctrLiftLabel: string;
  /** 8 checkpoints from 1h to 7d: [baselineCTR, optimizedCTR] as percentages 0-100 for bar height */
  velocityBars: Array<{ label: string; base: number; optimized: number }>;
  /** Triad weights for the donut breakdown */
  triadBreakdown: {
    titleScore: number;
    thumbScore: number;
    hookScore: number;
  };
  aiTitles: Array<{ title: string; chars: number; angle: string }>;
  theme: "crimson" | "emerald" | "warning";
}

export const auditSamples: AuditSample[] = [
  {
    id: "ai-tools",
    shortName: "4 Local AI Tools",
    niche: "Tech & Coding",
    defaultTitle: "I Replaced My Paid Apps With 4 Free AI Tools",
    duration: "14:20",
    viewsPreview: "184K views · 3 hours ago",
    thumbImage: thumbAiTools,
    thumbAlt: "Creator reacting to glowing local AI tool icons in dark crimson lighting",
    thumbHeadline: "4 FREE AI TOOLS",
    thumbSubtext: "$0/MO SETUP",
    contrastScore: 96,
    rimContrastRatio: "6.4 : 1",
    glanceability: "94%",
    focalPoint: "X=68% Y=44%",
    hookAlignment: 91,
    introDelivery: "19s",
    bounceRisk: "LOW",
    matchedKeywords: ["Free AI", "Local Setup", "$0/mo", "Workflow", "Open Source"],
    outlierMultiplier: "14.5×",
    ctrMidpoint: "9.8%",
    ctrLiftLabel: "+3.4% vs niche avg",
    velocityBars: [
      { label: "1h", base: 42, optimized: 78 },
      { label: "3h", base: 48, optimized: 88 },
      { label: "6h", base: 52, optimized: 94 },
      { label: "12h", base: 44, optimized: 82 },
      { label: "24h", base: 38, optimized: 76 },
      { label: "48h", base: 34, optimized: 70 },
      { label: "72h", base: 31, optimized: 64 },
      { label: "7d", base: 28, optimized: 60 },
    ],
    triadBreakdown: { titleScore: 96, thumbScore: 95, hookScore: 91 },
    aiTitles: [
      { title: "I Replaced My Paid Apps With 4 Free AI Tools", chars: 44, angle: "Direct Savings" },
      { title: "4 Free Local AI Apps That Beat Paid Tools", chars: 41, angle: "Contrarian" },
      { title: "Stop Paying for AI: 4 Free Offline Tools", chars: 40, angle: "Urgency Warning" },
    ],
    theme: "crimson",
  },
  {
    id: "saas-story",
    shortName: "$14K/Mo Solo App",
    niche: "Creator Business",
    defaultTitle: "How One Simple Idea Reached $14,000/Month",
    duration: "11:48",
    viewsPreview: "92K views · 5 hours ago",
    thumbAlt: "MRR growth chart thumbnail showing $0 to $14K/mo progression",
    thumbHeadline: "$0 → $14K/MO",
    thumbSubtext: "REAL STRIPE DATA",
    contrastScore: 93,
    rimContrastRatio: "5.8 : 1",
    glanceability: "91%",
    focalPoint: "X=62% Y=46%",
    hookAlignment: 88,
    introDelivery: "24s",
    bounceRisk: "LOW",
    matchedKeywords: ["$14,000", "Revenue", "Solo App", "Pricing", "Growth"],
    outlierMultiplier: "8.2×",
    ctrMidpoint: "8.6%",
    ctrLiftLabel: "+2.6% vs niche avg",
    velocityBars: [
      { label: "1h", base: 38, optimized: 72 },
      { label: "3h", base: 44, optimized: 80 },
      { label: "6h", base: 47, optimized: 86 },
      { label: "12h", base: 42, optimized: 79 },
      { label: "24h", base: 36, optimized: 71 },
      { label: "48h", base: 30, optimized: 63 },
      { label: "72h", base: 29, optimized: 59 },
      { label: "7d", base: 26, optimized: 55 },
    ],
    triadBreakdown: { titleScore: 93, thumbScore: 92, hookScore: 88 },
    aiTitles: [
      { title: "How One Simple Idea Reached $14,000/Month", chars: 41, angle: "Case Study" },
      { title: "I Built a $14K/Mo App With Zero Employees", chars: 41, angle: "Constraint Proof" },
      { title: "The 1-Feature App Earning $14,000 Monthly", chars: 41, angle: "Simplicity Hook" },
    ],
    theme: "emerald",
  },
  {
    id: "bad-example",
    shortName: "Warning Test (Needs Fix)",
    niche: "Desk Setup",
    defaultTitle:
      "My Honest 6-Month Desk Setup Review And The Biggest Mistakes You Must Avoid",
    duration: "18:45",
    viewsPreview: "12K views · 1 day ago",
    thumbAlt: "Low-contrast dark desk setup thumbnail with corner badge overlap warning",
    thumbHeadline: "DESK REVIEW",
    thumbSubtext: "2026 EDITION",
    cornerBlockedText: "SECRET TIP!",
    contrastScore: 64,
    rimContrastRatio: "2.9 : 1",
    glanceability: "61%",
    focalPoint: "X=51% Y=76%",
    hookAlignment: 58,
    introDelivery: "68s",
    bounceRisk: "HIGH",
    matchedKeywords: ["Desk", "Setup", "Review"],
    outlierMultiplier: "1.1×",
    ctrMidpoint: "3.1%",
    ctrLiftLabel: "-2.9% below baseline",
    velocityBars: [
      { label: "1h", base: 22, optimized: 68 },
      { label: "3h", base: 25, optimized: 76 },
      { label: "6h", base: 24, optimized: 82 },
      { label: "12h", base: 20, optimized: 74 },
      { label: "24h", base: 18, optimized: 68 },
      { label: "48h", base: 15, optimized: 62 },
      { label: "72h", base: 14, optimized: 58 },
      { label: "7d", base: 12, optimized: 54 },
    ],
    triadBreakdown: { titleScore: 46, thumbScore: 54, hookScore: 58 },
    aiTitles: [
      { title: "Stop Making These 5 Desk Setup Mistakes", chars: 38, angle: "Fix Rewrite (Safe)" },
      { title: "My $0 Fix Fixed 6 Months of Desk Regrets", chars: 41, angle: "Specific Outcome" },
      { title: "6 Months on This Desk: What Actually Broke", chars: 43, angle: "Honest Teardown" },
    ],
    theme: "warning",
  },
];

export interface OutlierBenchmark {
  title: string;
  channel: string;
  baseline: string;
  views: string;
  ratio: string;
  niche: string;
  titleChars: number;
}

export const outlierBenchmarks: OutlierBenchmark[] = [
  {
    title: "Which really matters: MONEY or KNOWLEDGE?",
    channel: "Marshal James",
    baseline: "71K",
    views: "3.4M",
    ratio: "48.5×",
    niche: "Philosophy & Finance",
    titleChars: 42,
  },
  {
    title: "HOW RBI SAVED THE INDIAN RUPEE FROM FALLING",
    channel: "Aism India",
    baseline: "154K",
    views: "2.5M",
    ratio: "16.2×",
    niche: "Macro & Business",
    titleChars: 44,
  },
  {
    title: "Why Senior Engineers Quit Clean Code",
    channel: "DevPulse",
    baseline: "48K",
    views: "540K",
    ratio: "11.2×",
    niche: "Tech & Coding",
    titleChars: 36,
  },
  {
    title: "Trump Just Started The Debt Spiral",
    channel: "Andrei Jikh",
    baseline: "334K",
    views: "2.4M",
    ratio: "7.3×",
    niche: "Personal Finance",
    titleChars: 34,
  },
];
