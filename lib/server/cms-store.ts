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

export const DEFAULT_TESTIMONIALS: CMSTestimonial[] = []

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
    name: "Free",
    monthlyPrice: "₹0",
    yearlyPrice: "₹0",
    period: "forever",
    monthlyBilled: "Free account · 150 credits/month",
    yearlyBilled: "Free account · 150 credits/month",
    desc: "Run 3 checks without an account, or sign in free for 150 credits/month.",
    features: [
      "3 checks without an account",
      "150 credits/month with a free account",
      "Title mobile cutoff preview",
      "Thumbnail contrast + safe-zone check",
    ],
    cta: "Check my title free",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: "₹1,299",
    yearlyPrice: "₹12,990",
    period: "/ month",
    monthlyBilled: "Billed monthly",
    yearlyBilled: "Billed annually (2 months free)",
    desc: "For regular YouTube creators running weekly title, thumbnail, and competitor checks.",
    features: [
      "2,000 credits/month",
      "3 channels",
      "10 competitors",
      "90-day history",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "pro_max",
    name: "Pro Max",
    monthlyPrice: "₹2,499",
    yearlyPrice: "₹24,990",
    period: "/ month",
    monthlyBilled: "Billed monthly",
    yearlyBilled: "Billed annually (2 months free)",
    desc: "For multi-channel creators and teams tracking more channels and competitors.",
    features: [
      "5,000 credits/month",
      "10 channels",
      "30 competitors",
      "Unlimited history",
    ],
    cta: "Upgrade to Pro Max",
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
  reviewsHeading: "What creators say",
  reviewsSubheading: "",
  reviewsRating: "",
  reviewsRatingLabel: "",
  pricingHeading: "Pricing",
  pricingSubheading: "Start with 3 checks without an account. Free account gives 150 credits/month.",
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
