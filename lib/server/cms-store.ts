import fs from "fs"
import os from "os"
import path from "path"
import { BLOG_POSTS, BlogPost } from "@/lib/blog-data"

export interface CMSAnnouncement {
  badge: string
  message: string
  linkUrl: string
  variant: "gradient-red" | "dark-slate" | "emerald-success" | "amber-warning"
  isActive: boolean
  updatedAt: string
}

export interface CMSTestimonial {
  id: string
  creatorName: string
  channelHandle: string
  avatarUrl: string
  subscriberCount: string
  beforeCtr: string
  afterCtr: string
  quote: string
  isFeatured: boolean
  createdAt: string
}

export interface CMSPlaybook {
  id: string
  niche: string
  formulaName: string
  multiplier: string
  exampleTitle: string
  powerWords: string[]
  visualRules: string[]
}

export interface CMSPricingTier {
  id: string
  name: string
  monthlyPrice: string
  yearlyPrice: string
  period: string
  monthlyBilled: string
  yearlyBilled: string
  desc: string
  features: string[]
  cta: string
  popular: boolean
}

export interface CMSSiteConfig {
  heroBadge: string
  heroEyebrow: string
  heroHeadline: string
  heroPrimaryCta: string
  defaultOutlierNiche: string
  featuredDemoHandle: string
  topicQuickTopics: string[]
  hooksQuickTopics: string[]
  reviewsHeading: string
  reviewsSubheading: string
  reviewsRating: string
  reviewsRatingLabel: string
  pricingHeading: string
  pricingSubheading: string
  maintenanceMode: boolean
  updatedAt: string
}

export interface CMSDataStore {
  articles: BlogPost[]
  announcement: CMSAnnouncement
  testimonials: CMSTestimonial[]
  playbooks: CMSPlaybook[]
  pricing: CMSPricingTier[]
  siteConfig: CMSSiteConfig
}

const PRIMARY_STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const PRIMARY_STORAGE_FILE = path.join(PRIMARY_STORAGE_DIR, "cms_data.json")
const FALLBACK_STORAGE_FILE = path.join(os.tmpdir(), "preyt_cms_data.json")

export const DEFAULT_ANNOUNCEMENT: CMSAnnouncement = {
  badge: "LIVE",
  message: "Mobile Feed Safe Zone & Pre-Upload Studio is live — audit titles and thumbnails before publishing.",
  linkUrl: "/dashboard/lab",
  variant: "gradient-red",
  isActive: false,
  updatedAt: new Date().toISOString(),
}

export const DEFAULT_TESTIMONIALS: CMSTestimonial[] = [
  {
    id: "test-01",
    creatorName: "Marcus T.",
    channelHandle: "Tech YouTuber",
    avatarUrl: "",
    subscriberCount: "210K subs",
    beforeCtr: "4.1%",
    afterCtr: "7.8%",
    quote: "I used to upload unlisted videos just to see how my title looked on my iPhone. preYT checks everything in 20 seconds.",
    isFeatured: true,
    createdAt: "2026-03-01T10:00:00.000Z",
  },
  {
    id: "test-02",
    creatorName: "Priya K.",
    channelHandle: "Creator & Educator",
    avatarUrl: "",
    subscriberCount: "95K subs",
    beforeCtr: "3.9%",
    afterCtr: "8.2%",
    quote: "It caught that YouTube’s 14:20 time badge was covering the punchline on my thumbnail before we went live. Saved the launch.",
    isFeatured: true,
    createdAt: "2026-03-02T10:00:00.000Z",
  },
  {
    id: "test-03",
    creatorName: "Daniel R.",
    channelHandle: "Channel Manager",
    avatarUrl: "",
    subscriberCount: "6 Channels",
    beforeCtr: "4.5%",
    afterCtr: "7.4%",
    quote: "Everything is explained in plain English. Even when I hand it to a new thumbnail designer, they know what to fix right away.",
    isFeatured: true,
    createdAt: "2026-03-03T10:00:00.000Z",
  },
  {
    id: "test-04",
    creatorName: "Hannah S.",
    channelHandle: "Finance Creator",
    avatarUrl: "",
    subscriberCount: "340K subs",
    beforeCtr: "4.3%",
    afterCtr: "6.7%",
    quote: "Shortening our hooks to fit the 50-character phone limit lifted our average click-through rate from 4.3% to 6.7%.",
    isFeatured: true,
    createdAt: "2026-03-04T10:00:00.000Z",
  },
  {
    id: "test-05",
    creatorName: "Leo M.",
    channelHandle: "Gaming & Commentary",
    avatarUrl: "",
    subscriberCount: "180K subs",
    beforeCtr: "3.6%",
    afterCtr: "6.9%",
    quote: "The Dark Mode check showed our dark thumbnails were vanishing into YouTube’s background. Brightening the border made a huge difference.",
    isFeatured: true,
    createdAt: "2026-03-05T10:00:00.000Z",
  },
  {
    id: "test-06",
    creatorName: "Elena N.",
    channelHandle: "Solo Creator",
    avatarUrl: "",
    subscriberCount: "68K subs",
    beforeCtr: "3.8%",
    afterCtr: "6.5%",
    quote: "Zero login to run a quick check is the best part. I keep preYT open right next to Canva before every single upload.",
    isFeatured: true,
    createdAt: "2026-03-06T10:00:00.000Z",
  },
]

export const DEFAULT_PLAYBOOKS: CMSPlaybook[] = [
  {
    id: "pb-tech-01",
    niche: "tech",
    formulaName: "Extreme Comparison (A vs B)",
    multiplier: "7.8x",
    exampleTitle: "I Used Apple Vision Pro for 30 Days (It Failed)",
    powerWords: ["Real Truth", "30 Days", "Why I Switched", "Tested"],
    visualRules: [
      "Split-screen duality (Left failure vs Right victory)",
      "High-contrast text under 3 words",
      "Radial dark vignette around hero object",
    ],
  },
  {
    id: "pb-docs-02",
    niche: "documentary",
    formulaName: "The Hidden Downfall Loop",
    multiplier: "12.4x",
    exampleTitle: "How This Company Stole $4,000,000,000 and Disappeared",
    powerWords: ["Disappeared", "Downfall", "The Truth Behind", "Uncovered"],
    visualRules: [
      "Moody monochrome subject with single vibrant accent",
      "Cinematic 16:9 crop framing",
      "Zero clutter, mystery focus",
    ],
  },
  {
    id: "pb-finance-03",
    niche: "finance",
    formulaName: "Asymmetric Wealth Opportunity",
    multiplier: "6.5x",
    exampleTitle: "The Secret Real Estate Strategy Banks Don't Want You to Know",
    powerWords: ["Loophole", "Banks", "Passive Income", "Formula"],
    visualRules: [
      "Financial statement or chart with bold red/green delta arrow",
      "Clean font with drop-shadow",
      "Mobile safe zone compliance",
    ],
  },
]

export const DEFAULT_PRICING: CMSPricingTier[] = [
  {
    id: "free",
    name: "Free Starter",
    monthlyPrice: "$0",
    yearlyPrice: "$0",
    period: "forever",
    monthlyBilled: "No credit card required",
    yearlyBilled: "No credit card required",
    desc: "Quick pre-upload checks for any creator who wants to publish with confidence.",
    features: [
      "Interactive Title Character Diagnostic",
      "Mobile 50-Char Cutoff Simulator",
      "Dark Mode Contrast Scorer",
      "14:20 Timestamp Corner Guard",
      "3 Packaging Audits / Day",
    ],
    cta: "Start Free Check",
    popular: false,
  },
  {
    id: "pro",
    name: "Creator Pro",
    monthlyPrice: "$16",
    yearlyPrice: "$12",
    period: "/ month",
    monthlyBilled: "Billed monthly",
    yearlyBilled: "Billed annually ($144/yr)",
    desc: "Unlimited audits, AI hooks, and outlier research for weekly YouTube creators.",
    features: [
      "Unlimited Packaging Audits",
      "iPhone, Desktop & Dark Mode Simulator",
      "Full 10× Outlier Niche Library",
      "PreYT AI: 10 High-CTR Hooks per Audit",
      "30s Script-to-Thumbnail Retention Shield",
      "Historical Channel Intelligence",
    ],
    cta: "Continue with Google · Free Trial",
    popular: true,
  },
  {
    id: "agency",
    name: "Studio & Agency",
    monthlyPrice: "$49",
    yearlyPrice: "$39",
    period: "/ month",
    monthlyBilled: "Billed monthly",
    yearlyBilled: "Billed annually ($468/yr)",
    desc: "For production teams, thumbnail designers, and multi-channel creator studios.",
    features: [
      "Everything in Creator Pro",
      "Up to 5 Team Members",
      "Multi-Channel Workspaces",
      "Shared Designer Review & Approvals",
      "Channel DNA Packaging Presets",
      "Priority Engine & Support",
    ],
    cta: "Open Studio Workspace",
    popular: false,
  },
]

export const DEFAULT_SITE_CONFIG: CMSSiteConfig = {
  heroBadge: "FREE",
  heroEyebrow: "Pre-upload YouTube packaging & CTR Intelligence",
  heroHeadline: "PreYT fixes your title & thumbnail before you hit upload",
  heroPrimaryCta: "Test My Video Free",
  defaultOutlierNiche: "tech",
  featuredDemoHandle: "@AliAbdaal",
  topicQuickTopics: [
    "AI Agents in 2026",
    "iPhone 17 Pro Review",
    "How to Start Investing",
    "GTA 6 Trailer Breakdown",
    "Solo Developer SaaS",
  ],
  hooksQuickTopics: [
    "iPhone 17 vs Galaxy S26",
    "Why 90% of AI Startups Fail",
    "24 Hours Living Without Internet",
    "How Ancient Humans Made Fire",
    "Zero to 10K/Month Coding",
  ],
  reviewsHeading: "Why creators check every video in preYT first",
  reviewsSubheading:
    "Simple pre-upload checks help your videos earn more clicks from the very first hour they go live.",
  reviewsRating: "4.9",
  reviewsRatingLabel: "Rated by solo YouTubers, thumbnail artists, and channel editors",
  pricingHeading: "Pricing",
  pricingSubheading: "Choose the plan that matches your workflow — no hidden fees, no surprises.",
  maintenanceMode: false,
  updatedAt: new Date().toISOString(),
}

export function getDefaultCmsStore(): CMSDataStore {
  return {
    articles: BLOG_POSTS,
    announcement: DEFAULT_ANNOUNCEMENT,
    testimonials: DEFAULT_TESTIMONIALS,
    playbooks: DEFAULT_PLAYBOOKS,
    pricing: DEFAULT_PRICING,
    siteConfig: DEFAULT_SITE_CONFIG,
  }
}

function hydrateCmsStore(parsed: Partial<CMSDataStore>): CMSDataStore {
  const defaults = getDefaultCmsStore()
  return {
    articles: Array.isArray(parsed.articles) && parsed.articles.length > 0 ? parsed.articles : defaults.articles,
    announcement: { ...defaults.announcement, ...(parsed.announcement || {}) },
    testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : defaults.testimonials,
    playbooks: Array.isArray(parsed.playbooks) ? parsed.playbooks : defaults.playbooks,
    pricing: Array.isArray(parsed.pricing) && parsed.pricing.length > 0 ? parsed.pricing : defaults.pricing,
    siteConfig: { ...defaults.siteConfig, ...(parsed.siteConfig || {}) },
  }
}

export function readCmsStore(): CMSDataStore {
  const candidates = [PRIMARY_STORAGE_FILE, FALLBACK_STORAGE_FILE]
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8")
        if (raw.trim()) {
          return hydrateCmsStore(JSON.parse(raw))
        }
      }
    } catch (err) {
      console.warn(`[PreYT CMS] Read warning for ${filePath}:`, err)
    }
  }
  const initial = getDefaultCmsStore()
  writeCmsStore(initial)
  return initial
}

export function writeCmsStore(data: CMSDataStore): string {
  const payload = JSON.stringify(data, null, 2)
  try {
    if (!fs.existsSync(PRIMARY_STORAGE_DIR)) {
      fs.mkdirSync(PRIMARY_STORAGE_DIR, { recursive: true })
    }
    fs.writeFileSync(PRIMARY_STORAGE_FILE, payload, "utf-8")
    return PRIMARY_STORAGE_FILE
  } catch (err) {
    console.warn("[PreYT CMS] Primary save failed, falling back to tmp:", err)
    try {
      fs.writeFileSync(FALLBACK_STORAGE_FILE, payload, "utf-8")
      return FALLBACK_STORAGE_FILE
    } catch (tmpErr) {
      console.error("[PreYT CMS] Tmp save failed:", tmpErr)
      return ""
    }
  }
}

export function getPublicCmsPayload() {
  const store = readCmsStore()
  return {
    announcement: store.announcement,
    testimonials: store.testimonials,
    playbooks: store.playbooks,
    pricing: store.pricing,
    siteConfig: store.siteConfig,
  }
}

export function getCmsStorageMetadata() {
  const primaryExists = fs.existsSync(PRIMARY_STORAGE_FILE)
  const fallbackExists = fs.existsSync(FALLBACK_STORAGE_FILE)
  const activePath = primaryExists ? PRIMARY_STORAGE_FILE : fallbackExists ? FALLBACK_STORAGE_FILE : PRIMARY_STORAGE_FILE
  let sizeBytes = 0
  let updatedAt: string | null = null
  try {
    if (fs.existsSync(activePath)) {
      const stat = fs.statSync(activePath)
      sizeBytes = stat.size
      updatedAt = stat.mtime.toISOString()
    }
  } catch {}
  return { activePath, exists: primaryExists || fallbackExists, sizeBytes, updatedAt }
}
