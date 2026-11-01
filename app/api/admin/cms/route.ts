import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"
import { BLOG_POSTS, BlogPost, BLOG_CATEGORIES } from "@/lib/blog-data"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Persistent CMS storage path in local PC project storage
const CMS_STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const CMS_STORAGE_FILE = path.join(CMS_STORAGE_DIR, "cms_data.json")

interface CMSDataStore {
  articles: BlogPost[]
  announcement: {
    badge: string
    message: string
    linkUrl: string
    variant: "gradient-red" | "dark-slate" | "emerald-success" | "amber-warning"
    isActive: boolean
    updatedAt: string
  }
  testimonials: Array<{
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
  }>
  playbooks: Array<{
    id: string
    niche: string
    formulaName: string
    multiplier: string
    exampleTitle: string
    powerWords: string[]
    visualRules: string[]
  }>
}

const DEFAULT_ANNOUNCEMENT = {
  badge: "NEW",
  message: "1-Click Mobile Feed Safe Zone Simulator is live! Test your packaging before filming.",
  linkUrl: "/tools/youtube-feed-preview",
  variant: "gradient-red" as const,
  isActive: true,
  updatedAt: new Date().toISOString()
}

const DEFAULT_TESTIMONIALS = [
  {
    id: "test-01",
    creatorName: "Marcus Vance",
    channelHandle: "@VanceTech",
    avatarUrl: "https://i.pravatar.cc/150?u=vance",
    subscriberCount: "185K",
    beforeCtr: "3.2%",
    afterCtr: "7.8%",
    quote: "PreYT caught a title cutoff on mobile dark mode that would have crushed my click-through rate. The video did 240K views in 48 hours.",
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "test-02",
    creatorName: "Elena Rostova",
    channelHandle: "@ElenaDocumentaries",
    avatarUrl: "https://i.pravatar.cc/150?u=elena",
    subscriberCount: "420K",
    beforeCtr: "4.1%",
    afterCtr: "9.4%",
    quote: "The curiosity tension score is remarkably accurate. Testing thumbnails against live niche outliers has completely changed our pre-production pipeline.",
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "test-03",
    creatorName: "Devon Chen",
    channelHandle: "@DevonBuilds",
    avatarUrl: "https://i.pravatar.cc/150?u=devon",
    subscriberCount: "74K",
    beforeCtr: "2.8%",
    afterCtr: "6.5%",
    quote: "Zero fluff, no fake promises. The mobile feed preview alone is worth 10x what we pay for any other YouTube tool.",
    isFeatured: true,
    createdAt: new Date().toISOString()
  }
]

const DEFAULT_PLAYBOOKS = [
  {
    id: "pb-tech-01",
    niche: "tech",
    formulaName: "Extreme Comparison (A vs B)",
    multiplier: "7.8x",
    exampleTitle: "I Used Apple Vision Pro for 30 Days (It Failed)",
    powerWords: ["Real Truth", "30 Days", "Why I Switched", "Tested"],
    visualRules: ["Split-screen duality (Left failure vs Right victory)", "High-contrast text under 3 words", "Radial dark vignette around hero object"]
  },
  {
    id: "pb-docs-02",
    niche: "documentary",
    formulaName: "The Hidden Downfall Loop",
    multiplier: "12.4x",
    exampleTitle: "How This Company Stole $4,000,000,000 and Disappeared",
    powerWords: ["Disappeared", "Downfall", "The Truth Behind", "Uncovered"],
    visualRules: ["Moody monochrome subject with single vibrant accent", "Cinematic 16:9 crop framing", "Zero clutter, mystery focus"]
  },
  {
    id: "pb-finance-03",
    niche: "finance",
    formulaName: "Asymmetric Wealth Opportunity",
    multiplier: "6.5x",
    exampleTitle: "The Secret Real Estate Strategy Banks Don't Want You to Know",
    powerWords: ["Loophole", "Banks", "Passive Income", "Formula"],
    visualRules: ["Financial statement or chart with bold red/green delta arrow", "Clean font with drop-shadow", "Mobile safe zone compliance"]
  }
]

function ensureStorage(): CMSDataStore {
  try {
    if (!fs.existsSync(CMS_STORAGE_DIR)) {
      fs.mkdirSync(CMS_STORAGE_DIR, { recursive: true })
    }

    if (fs.existsSync(CMS_STORAGE_FILE)) {
      const raw = fs.readFileSync(CMS_STORAGE_FILE, "utf-8")
      const parsed = JSON.parse(raw)
      return {
        articles: parsed.articles || BLOG_POSTS,
        announcement: parsed.announcement || DEFAULT_ANNOUNCEMENT,
        testimonials: parsed.testimonials || DEFAULT_TESTIMONIALS,
        playbooks: parsed.playbooks || DEFAULT_PLAYBOOKS
      }
    }
  } catch (e) {
    console.warn("[PreYT CMS] Storage read note:", e)
  }

  // Fallback initialize
  const initialData: CMSDataStore = {
    articles: BLOG_POSTS,
    announcement: DEFAULT_ANNOUNCEMENT,
    testimonials: DEFAULT_TESTIMONIALS,
    playbooks: DEFAULT_PLAYBOOKS
  }

  try {
    fs.writeFileSync(CMS_STORAGE_FILE, JSON.stringify(initialData, null, 2), "utf-8")
  } catch {}

  return initialData
}

function saveStorage(data: CMSDataStore): void {
  try {
    if (!fs.existsSync(CMS_STORAGE_DIR)) {
      fs.mkdirSync(CMS_STORAGE_DIR, { recursive: true })
    }
    fs.writeFileSync(CMS_STORAGE_FILE, JSON.stringify(data, null, 2), "utf-8")
  } catch (err) {
    console.error("[PreYT CMS] Save storage error:", err)
  }
}

// GET: Retrieve all CMS resources
export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access to CMS" }, { status: 401 })
  }

  const store = ensureStorage()
  return NextResponse.json({
    status: "success",
    data: {
      articles: store.articles,
      categories: BLOG_CATEGORIES,
      announcement: store.announcement,
      testimonials: store.testimonials,
      playbooks: store.playbooks
    }
  })
}

// POST: Create or Update CMS resource
export async function POST(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access to CMS" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { action, payload } = body
    const store = ensureStorage()

    if (action === "save_article") {
      const article: BlogPost = payload
      if (!article.title || !article.slug) {
        return NextResponse.json({ error: "Title and slug are required" }, { status: 400 })
      }

      // Check if updating or creating
      const idx = store.articles.findIndex(a => a.slug === article.slug)
      if (idx >= 0) {
        store.articles[idx] = {
          ...store.articles[idx],
          ...article,
          updatedAt: new Date().toISOString()
        }
      } else {
        store.articles.unshift({
          ...article,
          publishedAt: article.publishedAt || new Date().toISOString().split("T")[0]
        })
      }

      saveStorage(store)
      return NextResponse.json({ status: "success", message: "Article saved successfully", article })
    }

    if (action === "toggle_publish") {
      const { slug } = payload
      const idx = store.articles.findIndex(a => a.slug === slug)
      if (idx === -1) {
        return NextResponse.json({ error: "Article not found" }, { status: 404 })
      }

      store.articles[idx].isPublished = !store.articles[idx].isPublished
      store.articles[idx].updatedAt = new Date().toISOString()
      saveStorage(store)
      return NextResponse.json({
        status: "success",
        message: `Article ${store.articles[idx].isPublished ? "published" : "drafted"}`,
        isPublished: store.articles[idx].isPublished
      })
    }

    if (action === "save_announcement") {
      store.announcement = {
        ...store.announcement,
        ...payload,
        updatedAt: new Date().toISOString()
      }
      saveStorage(store)
      return NextResponse.json({ status: "success", message: "Announcement banner updated", announcement: store.announcement })
    }

    if (action === "save_testimonial") {
      const testimonial = payload
      if (!testimonial.creatorName || !testimonial.quote) {
        return NextResponse.json({ error: "Creator name and quote are required" }, { status: 400 })
      }

      const id = testimonial.id || `test-${Date.now()}`
      const idx = store.testimonials.findIndex(t => t.id === id)
      if (idx >= 0) {
        store.testimonials[idx] = { ...store.testimonials[idx], ...testimonial }
      } else {
        store.testimonials.unshift({ ...testimonial, id, createdAt: new Date().toISOString() })
      }

      saveStorage(store)
      return NextResponse.json({ status: "success", message: "Testimonial saved", testimonial })
    }

    if (action === "save_playbook") {
      const playbook = payload
      if (!playbook.niche || !playbook.formulaName) {
        return NextResponse.json({ error: "Niche and formula name are required" }, { status: 400 })
      }

      const id = playbook.id || `pb-${playbook.niche}-${Date.now()}`
      const idx = store.playbooks.findIndex(p => p.id === id)
      if (idx >= 0) {
        store.playbooks[idx] = { ...store.playbooks[idx], ...playbook }
      } else {
        store.playbooks.unshift({ ...playbook, id })
      }

      saveStorage(store)
      return NextResponse.json({ status: "success", message: "Packaging playbook saved", playbook })
    }

    return NextResponse.json({ error: "Unknown CMS action" }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to process CMS request" }, { status: 500 })
  }
}

// DELETE: Remove a CMS item
export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized access to CMS" }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get("type")
    const id = searchParams.get("id")

    if (!type || !id) {
      return NextResponse.json({ error: "Type and id parameters are required" }, { status: 400 })
    }

    const store = ensureStorage()

    if (type === "article") {
      store.articles = store.articles.filter(a => a.slug !== id)
      saveStorage(store)
      return NextResponse.json({ status: "success", message: `Article ${id} deleted` })
    }

    if (type === "testimonial") {
      store.testimonials = store.testimonials.filter(t => t.id !== id)
      saveStorage(store)
      return NextResponse.json({ status: "success", message: `Testimonial ${id} deleted` })
    }

    if (type === "playbook") {
      store.playbooks = store.playbooks.filter(p => p.id !== id)
      saveStorage(store)
      return NextResponse.json({ status: "success", message: `Playbook ${id} deleted` })
    }

    return NextResponse.json({ error: "Unknown resource type" }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete CMS resource" }, { status: 500 })
  }
}
