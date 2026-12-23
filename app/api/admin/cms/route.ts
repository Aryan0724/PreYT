import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdminSession } from "@/lib/server/admin-auth"
import { parseJsonBody } from "@/lib/server/validation"
import { BLOG_CATEGORIES, BlogPost } from "@/lib/blog-data"
import {
  CMSPricingTier,
  CMSSiteConfig,
  readCmsStore,
  writeCmsStore,
} from "@/lib/server/cms-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const cmsMutationSchema = z.object({
  action: z.enum([
    "save_article",
    "toggle_publish",
    "save_announcement",
    "save_testimonial",
    "save_playbook",
    "save_pricing",
    "save_site_config",
  ]),
  payload: z.unknown(),
})

export async function GET(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const store = readCmsStore()
  return NextResponse.json({
    status: "success",
    data: {
      articles: store.articles,
      categories: BLOG_CATEGORIES,
      announcement: store.announcement,
      testimonials: store.testimonials,
      playbooks: store.playbooks,
      pricing: store.pricing,
      siteConfig: store.siteConfig,
    },
  })
}

export async function POST(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const parsed = await parseJsonBody(req, cmsMutationSchema)
  if (!parsed.ok) return parsed.response

  try {
    const action = parsed.data.action
    const payload = parsed.data.payload as any
    const store = readCmsStore()

    if (action === "save_article") {
      const article: BlogPost = payload
      if (!article?.title || !article?.slug) {
        return NextResponse.json({ error: "Title and slug are required" }, { status: 400 })
      }

      const idx = store.articles.findIndex((a) => a.slug === article.slug)
      if (idx >= 0) {
        store.articles[idx] = {
          ...store.articles[idx],
          ...article,
          updatedAt: new Date().toISOString(),
        }
      } else {
        store.articles.unshift({
          ...article,
          publishedAt: article.publishedAt || new Date().toISOString().split("T")[0],
        })
      }

      writeCmsStore(store)
      return NextResponse.json({ status: "success", message: "Article saved successfully", article })
    }

    if (action === "toggle_publish") {
      const { slug } = payload || {}
      const idx = store.articles.findIndex((a) => a.slug === slug)
      if (idx === -1) {
        return NextResponse.json({ error: "Article not found" }, { status: 404 })
      }

      store.articles[idx].isPublished = !store.articles[idx].isPublished
      store.articles[idx].updatedAt = new Date().toISOString()
      writeCmsStore(store)
      return NextResponse.json({
        status: "success",
        message: `Article ${store.articles[idx].isPublished ? "published" : "drafted"}`,
        isPublished: store.articles[idx].isPublished,
      })
    }

    if (action === "save_announcement") {
      store.announcement = {
        ...store.announcement,
        ...(payload || {}),
        updatedAt: new Date().toISOString(),
      }
      writeCmsStore(store)
      return NextResponse.json({
        status: "success",
        message: "Announcement banner updated",
        announcement: store.announcement,
      })
    }

    if (action === "save_testimonial") {
      const testimonial = payload
      if (!testimonial?.creatorName || !testimonial?.quote) {
        return NextResponse.json({ error: "Creator name and quote are required" }, { status: 400 })
      }

      const id = testimonial.id || `test-${Date.now()}`
      const idx = store.testimonials.findIndex((t) => t.id === id)
      if (idx >= 0) {
        store.testimonials[idx] = { ...store.testimonials[idx], ...testimonial, id }
      } else {
        store.testimonials.unshift({
          ...testimonial,
          id,
          createdAt: new Date().toISOString(),
        })
      }

      writeCmsStore(store)
      return NextResponse.json({
        status: "success",
        message: "Testimonial saved",
        testimonial: idx >= 0 ? store.testimonials[idx] : store.testimonials[0],
      })
    }

    if (action === "save_playbook") {
      const playbook = payload
      if (!playbook?.niche || !playbook?.formulaName) {
        return NextResponse.json({ error: "Niche and formula name are required" }, { status: 400 })
      }

      const id = playbook.id || `pb-${playbook.niche}-${Date.now()}`
      const normalized = {
        id,
        niche: String(playbook.niche).trim().toLowerCase(),
        formulaName: String(playbook.formulaName).trim(),
        multiplier: String(playbook.multiplier || "3.5x").trim(),
        exampleTitle: String(playbook.exampleTitle || "").trim(),
        powerWords: Array.isArray(playbook.powerWords)
          ? playbook.powerWords.map((w: string) => String(w).trim()).filter(Boolean)
          : [],
        visualRules: Array.isArray(playbook.visualRules)
          ? playbook.visualRules.map((r: string) => String(r).trim()).filter(Boolean)
          : [],
      }

      const idx = store.playbooks.findIndex((p) => p.id === id)
      if (idx >= 0) {
        store.playbooks[idx] = normalized
      } else {
        store.playbooks.unshift(normalized)
      }

      writeCmsStore(store)
      return NextResponse.json({ status: "success", message: "Packaging playbook saved", playbook: normalized })
    }

    if (action === "save_pricing") {
      const pricing: CMSPricingTier[] = Array.isArray(payload?.pricing)
        ? payload.pricing
        : Array.isArray(payload)
          ? payload
          : []
      if (pricing.length === 0) {
        return NextResponse.json({ error: "At least one pricing tier is required" }, { status: 400 })
      }
      store.pricing = pricing
      writeCmsStore(store)
      return NextResponse.json({
        status: "success",
        message: "Pricing tiers updated live",
        pricing: store.pricing,
      })
    }

    if (action === "save_site_config") {
      const nextConfig: Partial<CMSSiteConfig> = payload || {}
      store.siteConfig = {
        ...store.siteConfig,
        ...nextConfig,
        topicQuickTopics: Array.isArray(nextConfig.topicQuickTopics)
          ? nextConfig.topicQuickTopics.map((t) => String(t).trim()).filter(Boolean)
          : store.siteConfig.topicQuickTopics,
        hooksQuickTopics: Array.isArray(nextConfig.hooksQuickTopics)
          ? nextConfig.hooksQuickTopics.map((t) => String(t).trim()).filter(Boolean)
          : store.siteConfig.hooksQuickTopics,
        updatedAt: new Date().toISOString(),
      }
      writeCmsStore(store)
      return NextResponse.json({
        status: "success",
        message: "Site settings updated live",
        siteConfig: store.siteConfig,
      })
    }

    return NextResponse.json({ error: "Unknown CMS action" }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to process CMS request" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get("type")
    const id = searchParams.get("id")

    if (!type || !id) {
      return NextResponse.json({ error: "Type and id parameters are required" }, { status: 400 })
    }

    const store = readCmsStore()

    if (type === "article") {
      store.articles = store.articles.filter((a) => a.slug !== id)
      writeCmsStore(store)
      return NextResponse.json({ status: "success", message: `Article ${id} deleted` })
    }

    if (type === "testimonial") {
      store.testimonials = store.testimonials.filter((t) => t.id !== id)
      writeCmsStore(store)
      return NextResponse.json({ status: "success", message: `Testimonial ${id} deleted` })
    }

    if (type === "playbook") {
      store.playbooks = store.playbooks.filter((p) => p.id !== id)
      writeCmsStore(store)
      return NextResponse.json({ status: "success", message: `Playbook ${id} deleted` })
    }

    return NextResponse.json({ error: "Unknown resource type" }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to delete CMS resource" }, { status: 500 })
  }
}
