import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { getPostBySlug, getAllPosts } from "@/lib/blog-data"
import clusterData from "@/content/queue/clusters.json"
import legacyClusterData from "@/content/queue/legacy-clusters.json"
import {
  Clock,
  Calendar,
  User,
  ChevronRight,
  Sparkles,
  Tag,
  BookOpen
} from "lucide-react"
import type { ComponentType, ReactNode } from "react"
import { ThumbnailAnalyzer } from "@/components/tools/thumbnail-analyzer"
import { ThumbnailTester } from "@/components/tools/thumbnail-tester"
import { TitleAnalyzer } from "@/components/tools/title-analyzer"
import { IdeaGenerator } from "@/components/tools/idea-generator"
import { PublicFeedPreviewer } from "@/components/tools/public-feed-previewer"
import { ContentGapFinder } from "@/components/tools/content-gap-finder"
import { PackagingAuditTool } from "@/components/tools/packaging-audit-tool"
import { HookCheckerTool } from "@/components/tools/hook-checker-tool"
import { TopicVolumeTool } from "@/components/tools/topic-volume-tool"
import { OutlierFinderTool } from "@/components/tools/outlier-finder-tool"
import { ChannelAuditTool } from "@/components/tools/channel-audit-tool"
import { EmailCaptureForm } from "@/components/ui/email-capture-form"
import { BlogToolCta, BlogSidebarCta } from "@/components/blog/blog-tool-cta"
import { RelatedToolLinks } from "@/components/blog/related-tool-links"
import { IntentOffer } from "@/components/conversion/intent-offer"
import { NewsletterSignup } from "@/components/conversion/newsletter-signup"
import { addInternalLinks } from "@/lib/internal-links"

/**
 * Interactive tools that a post can embed by writing a block like
 * `[[tool:thumbnail-analyzer]]` on its own line. The marker is replaced with
 * the live component so the article and the tool stay on one URL.
 */
const TOOL_EMBEDS: Record<string, { label: string; Component: ComponentType }> = {
  "thumbnail-analyzer": { label: "Live Thumbnail Analyzer", Component: ThumbnailAnalyzer },
  "thumbnail-tester": { label: "Live Thumbnail Comparison", Component: ThumbnailTester },
  "title-analyzer": { label: "Live Title Analyzer", Component: TitleAnalyzer },
  "idea-generator": { label: "Live Video Idea Generator", Component: IdeaGenerator },
  "public-feed-previewer": { label: "Live Feed Preview", Component: PublicFeedPreviewer },
  "content-gap-finder": { label: "Live Content Gap Finder", Component: ContentGapFinder },
  "packaging-audit": { label: "Live Packaging Audit Studio", Component: PackagingAuditTool },
  "hook-checker": { label: "Live First 30s Hook Check", Component: HookCheckerTool },
  "topic-volume": { label: "Live Topic Search Volume", Component: TopicVolumeTool },
  "outlier-finder": { label: "Live Outlier Breakout Finder", Component: OutlierFinderTool },
  "channel-audit": { label: "Live Channel Packaging Audit", Component: ChannelAuditTool },
}

/**
 * Product names for structured data. Kept separate from the CTA copy, which is
 * written per problem and would read as a sentence rather than a name.
 */
const TOOL_NAMES: Record<string, string> = {
  "thumbnail-analyzer": "YouTube Thumbnail Analyzer",
  "thumbnail-tester": "YouTube Thumbnail Tester",
  "title-analyzer": "YouTube Title Analyzer",
  "idea-generator": "YouTube Video Idea Generator",
  "public-feed-previewer": "YouTube Feed Preview",
  "content-gap-finder": "YouTube Content Gap Finder",
  "packaging-audit": "Pre-Upload Packaging Audit Studio",
  "hook-checker": "First 30s Hook & Retention Checker",
  "topic-volume": "YouTube Topic Search Volume Explorer",
  "outlier-finder": "YouTube Outlier Breakout Finder",
  "channel-audit": "YouTube Channel Packaging Audit",
}

/** Marker block that renders the mid-article CTA without touching the markdown. */
const INLINE_CTA_SENTINEL = "__preyt_inline_cta__"

/**
 * Problem-first CTA per tool. The article is written for one problem, so the
 * callout repeats that problem in the reader's words instead of pitching the
 * whole product. Copy is intentionally free-tier honest: no paid plan exists yet.
 */
const TOOL_CTAS: Record<
  string,
  { eyebrow: string; headline: string; body: string; href: string; button: string }
> = {
  "thumbnail-analyzer": {
    eyebrow: "THUMBNAIL PROBLEM?",
    headline: "Run your thumbnail through the analyzer",
    body: "It reports contrast, average luminance and a feed-size score, then tells you which of those is costing you the click.",
    href: "/youtube-thumbnail-analyzer",
    button: "Analyze my thumbnail",
  },
  "thumbnail-tester": {
    eyebrow: "TWO THUMBNAILS, NO CLEAR WINNER?",
    headline: "Put both versions side by side",
    body: "Compare contrast, legibility and feed-size behaviour before you commit one to the upload.",
    href: "/youtube-thumbnail-tester",
    button: "Compare my thumbnails",
  },
  "title-analyzer": {
    eyebrow: "TITLE PROBLEM?",
    headline: "See where your title gets cut off",
    body: "Check the mobile cutoff, word count and front-loaded promise before the feed does it for you.",
    href: "/youtube-title-analyzer",
    button: "Test my title",
  },
  "idea-generator": {
    eyebrow: "NOT SURE WHAT TO MAKE?",
    headline: "Turn your niche into a shortlist of ideas",
    body: "Generate angles from a topic, then keep the ones your audience already asks about.",
    href: "/youtube-video-idea-generator",
    button: "Generate ideas",
  },
  "public-feed-previewer": {
    eyebrow: "NOT SURE HOW IT LOOKS IN THE FEED?",
    headline: "See your card in a real feed",
    body: "Preview the thumbnail and title at phone size, with the duration badge and interface in place.",
    href: "/tools/youtube-feed-preview",
    button: "Preview my card",
  },
  "content-gap-finder": {
    eyebrow: "OUT OF IDEAS FOR YOUR NICHE?",
    headline: "Find the gap your competitors left",
    body: "Compare what the niche publishes against what viewers keep asking for, then pick the gap worth filming.",
    href: "/youtube-content-gap-finder",
    button: "Find my gap",
  },
  "packaging-audit": {
    eyebrow: "PUBLISHING SOON?",
    headline: "Run a complete title & thumbnail audit before upload",
    body: "Test title cutoff, corner timestamp collision, and click readiness in one quick pre-upload check.",
    href: "/tools/packaging-audit",
    button: "Audit my packaging",
  },
  "hook-checker": {
    eyebrow: "WORRIED ABOUT EARLY DROP-OFF?",
    headline: "Check if your first 30 seconds match your title",
    body: "Paste your title and opening spoken script to spot early fluff and promise mismatches before filming.",
    href: "/tools/hook-checker",
    button: "Check my 30s hook",
  },
  "topic-volume": {
    eyebrow: "WONDERING IF VIEWERS SEARCH FOR THIS?",
    headline: "Check real YouTube search demand for your topic",
    body: "See estimated monthly search volume and exact autocomplete phrases viewers type on YouTube.",
    href: "/tools/topic-volume",
    button: "Check topic volume",
  },
  "outlier-finder": {
    eyebrow: "LOOKING FOR PROVEN BREAKOUTS?",
    headline: "Spot 5x–30x outlier videos in your niche right now",
    body: "Inspect real uploads outperforming their channel baseline so you can model winning titles and hooks.",
    href: "/tools/outlier-finder",
    button: "Find niche outliers",
  },
  "channel-audit": {
    eyebrow: "AUDITING A CHANNEL?",
    headline: "Inspect any channel's packaging performance live",
    body: "Enter any YouTube @handle to inspect subscriber benchmarks, average views per upload, and packaging metrics.",
    href: "/tools/channel-audit",
    button: "Audit a channel",
  },
}

/**
 * Per-cluster CTA copy. The tool callout above says what the tool measures; this
 * one says the reader's problem back to them, which is the version that converts.
 * Keyed by `problem` in content/queue/clusters.json, with the tool CTA as the
 * fallback for hand-written posts that predate clusters.
 */
const CLUSTER_CTA_COPY: Record<string, { headline: string; body: string }> = {
  "thumbnail-contrast": {
    headline: "Is your subject disappearing into the background?",
    body: "Run the card through the analyzer. It measures focal contrast and average luminance, the two numbers that decide whether the subject separates at feed size.",
  },
  "thumbnail-choice": {
    headline: "Two thumbnails, no clear winner?",
    body: "Compare them side by side on contrast, safe-zone risk and legibility at phone size before you commit one to the upload.",
  },
  "thumbnail-clutter": {
    headline: "Too many things competing for the click?",
    body: "The analyzer reports focal contrast and a glanceability score, so you can see which element is winning the first look.",
  },
  "thumbnail-text": {
    headline: "Is your thumbnail text readable at phone size?",
    body: "Check contrast, luminance and the bottom-right safe zone before the duration badge covers the punchline.",
  },
  "thumbnail-badge": {
    headline: "Is the duration badge sitting on something important?",
    body: "Preview the card in the real feed layout and keep the lower-right corner clear of faces, text and detail.",
  },
  "thumbnail-subject": {
    headline: "Should the face or the object lead?",
    body: "Run the frame through the analyzer and check which subject actually separates from the background at small size.",
  },
  "thumbnail-consistency": {
    headline: "Does your channel still look like itself?",
    body: "Compare the new card against the old look at feed size, and check that the palette and framing still read as one channel.",
  },
  "thumbnail-series": {
    headline: "Can viewers tell your episodes apart?",
    body: "Check the card at phone size. The episode marker has to survive the shrink, or the series turns into a wall of similar images.",
  },
  "thumbnail-feed": {
    headline: "How does the card actually look in the feed?",
    body: "Preview it in the mobile and desktop layouts, with the title and duration badge in place, before you publish.",
  },
  "title-truncation": {
    headline: "Is your payoff cut off on mobile?",
    body: "The title analyzer shows exactly where the mobile cut lands, so you can move the promise into the visible half.",
  },
  "title-curiosity": {
    headline: "Does your title leave a reason to click?",
    body: "Check the wording at phone width and see whether the interesting part survives the cut.",
  },
  "title-specificity": {
    headline: "Is your title specific enough to be found?",
    body: "The analyzer flags length, numbers and clarifiers, so you can see whether the specifics survive long enough to matter.",
  },
  "title-punctuation": {
    headline: "Is your punctuation helping or interrupting?",
    body: "Preview the title at phone width and see how the structure reads before the feed truncates it.",
  },
  "idea-gap": {
    headline: "Is this topic already covered to death?",
    body: "Run the niche through the gap finder before you spend a week filming something the audience has seen ten times.",
  },
  "idea-generation": {
    headline: "Not sure what to make next?",
    body: "Turn a topic into a shortlist of angles, then keep the ones your audience already asks about.",
  },
  "ctr-diagnosis": {
    headline: "Impressions are fine. The clicks are not.",
    body: "Run the thumbnail through the analyzer and check contrast, luminance and the safe zone before you blame the topic.",
  },
  "title-format": {
    headline: "Does the title shape match the video?",
    body: "Test the wording at phone width and see whether the format still reads after the cut.",
  },
  "packaging-credibility": {
    headline: "Is the hook promising something the video pays off?",
    body: "Check the title's claim at phone width, then watch the first minute as a stranger would.",
  },
  "thumbnail-refresh": {
    headline: "Is an old thumbnail costing you impressions?",
    body: "Compare the old card against the new one at feed size before you swap it, so you are not trading a known performer for an unknown one.",
  },
  "title-refresh": {
    headline: "Is an old title hiding its payoff?",
    body: "The analyzer shows where the rewrite gets cut off, so the query and the hook both survive.",
  },
  "thumbnail-accessibility": {
    headline: "Does the card survive greyscale and compression?",
    body: "Check contrast and luminance, the measurements behind whether the subject still separates without colour.",
  },
  "title-search-intent": {
    headline: "Is the title written for search or for browse?",
    body: "See whether the query survives the mobile cut, then decide which surface the video is actually for.",
  },
  "thumbnail-topic-clarity": {
    headline: "Can a stranger tell what the video is about?",
    body: "Run the image through the analyzer and check that the subject separates enough to be read at feed size.",
  },
  "thumbnail-branding": {
    headline: "Is your logo helping recognition or eating the click?",
    body: "Check average luminance and focal contrast to see whether the mark is competing with the subject.",
  },
}


/* Blog inline/blocked markdown renderer: images, links, bold, italics (used by every /blog page). */

/**
 * Inline markdown renderer for blog content.
 * Supports links [text](href), **bold**, and *italics* inside paragraphs,
 * list items, and table cells. (The block-level renderer below handles
 * headings, lists, tables, images, and horizontal rules.)
 */
const INLINE_MD_TOKEN = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g

function renderInlineMarkdown(text: string): ReactNode[] {
  return text.split(INLINE_MD_TOKEN).map((part, i) => {
    if (!part) {
      return null
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (linkMatch) {
      const href = linkMatch[2]
      const className =
        "text-red-600 font-medium underline underline-offset-2 hover:text-red-700"
      if (href.startsWith("http")) {
        return (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {linkMatch[1]}
          </a>
        )
      }
      return (
        <Link key={i} href={href} className={className}>
          {linkMatch[1]}
        </Link>
      )
    }
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/)
    if (boldMatch) {
      return (
        <strong key={i} className="font-semibold text-neutral-950">
          {boldMatch[1]}
        </strong>
      )
    }
    const italicMatch = part.match(/^\*([^*]+)\*$/)
    if (italicMatch) {
      return <em key={i}>{italicMatch[1]}</em>
    }
    return part
  })
}

/**
 * Extracts FAQ pairs from a post whose content includes a
 * "## Frequently Asked Questions" section followed by "### Question" blocks.
 * Returns [] when no FAQ section exists.
 */
const FAQ_HEADING_TEXT = "Frequently Asked Questions"

function extractPostFaqs(content: string): { question: string; answer: string }[] {
  const blocks = content.split("\n\n")
  const faqStartIdx = blocks.findIndex(
    (b) => b.trim().startsWith("## ") && b.trim().slice(3).trim().toLowerCase() === FAQ_HEADING_TEXT.toLowerCase()
  )
  if (faqStartIdx === -1) {
    return []
  }

  const faqs: { question: string; answer: string }[] = []
  let current: { question: string; answer: string } | null = null

  for (const block of blocks.slice(faqStartIdx + 1)) {
    const t = block.trim()
    if (t.startsWith("## ")) {
      break
    }
    if (t.startsWith("### ")) {
      if (current) {
        faqs.push(current)
      }
      current = { question: t.slice(4).trim(), answer: "" }
      continue
    }
    if (!current) {
      continue
    }
    current.answer =
      (current.answer +
        " " +
        t
          .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .replace(/\*\*([^*]+)\*\*/g, "$1")
          .replace(/\*([^*]+)\*/g, "$1")
          .replace(/\s+/g, " ")
          .trim()).trim()
  }
  if (current) {
    faqs.push(current)
  }
  return faqs.filter((f) => f.question && f.answer)
}

interface PageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  const posts = getAllPosts()
  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return {
      title: "Article Not Found | PreYT",
    }
  }

  const articleUrl = `https://preyt.integralgroups.in/blog/${post.slug}`

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: articleUrl,
      siteName: "PreYT",
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [post.author.name],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  // Related articles
  const allPosts = getAllPosts()
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug && (post.relatedSlugs.includes(p.slug) || p.categorySlug === post.categorySlug))
    .slice(0, 2)

  const articleUrl = `https://preyt.integralgroups.in/blog/${post.slug}`
  const postFaqs = extractPostFaqs(post.content)
  const embeddedTool = [...post.content.matchAll(/\[\[tool:([a-z0-9-]+)/g)].map((m) => m[1])[0]
  const toolCta = embeddedTool ? TOOL_CTAS[embeddedTool] : undefined
  // Queue posts carry `problem` themselves; the hand-written ones are mapped in
  // legacy-clusters.json. Both feed the CTA copy and the structured-data topic.
  const problemKey =
    post.problem ?? (legacyClusterData.posts as Record<string, string>)[post.slug]
  const clusterCta = problemKey ? CLUSTER_CTA_COPY[problemKey] : undefined
  const cluster =
    problemKey
      ? (clusterData.clusters as Record<string, { label: string; tool: string }>)[problemKey]
      : undefined
  const clusterToolCta = cluster?.tool ? TOOL_CTAS[cluster.tool] : undefined
  const topicSignal = `${post.slug} ${post.title} ${post.categorySlug}`.toLowerCase()
  const inferredToolKey =
    /hook|intro|retention|30s/.test(topicSignal)
      ? "hook-checker"
      : /outlier|breakout|multiplier|viral/.test(topicSignal)
        ? "outlier-finder"
        : /keyword|search-volume|topic|demand/.test(topicSignal)
          ? "topic-volume"
          : /channel|competitor/.test(topicSignal)
            ? "channel-audit"
            : /feed|mobile|badge|duration/.test(topicSignal)
              ? "public-feed-previewer"
              : /split|compare|test/.test(topicSignal)
                ? "thumbnail-tester"
                : post.categorySlug === "youtube-seo"
                  ? "title-analyzer"
                  : post.categorySlug === "video-strategy"
                    ? "idea-generator"
                    : "packaging-audit"

  const primaryToolCta = toolCta ?? clusterToolCta ?? TOOL_CTAS[inferredToolKey]
  const hasSpecificCta = Boolean(primaryToolCta || clusterCta)
  const cta = {
    eyebrow: primaryToolCta?.eyebrow ?? "PREYT TOOL",
    headline:
      clusterCta?.headline ??
      primaryToolCta?.headline ??
      "Test your video packaging before upload",
    body:
      clusterCta?.body ??
      primaryToolCta?.body ??
      "Try this PreYT diagnostic tool free right away before signing in.",
    href: primaryToolCta?.href ?? "/tools/packaging-audit",
    button: primaryToolCta?.button ?? "Try tool free",
  }

  // Which tool the 3-second offer should name. The embedded tool is the most
  // precise signal; the cluster is next; the inferred post tool is fallback.
  const offerToolId = embeddedTool ?? cluster?.tool ?? inferredToolKey

  // The reader's own words, reused by the popup, so the offer is about this
  // article rather than a rotating promotion.
  const intent = clusterCta?.headline ?? cta.headline

  // Insert the inline CTA around the point where most readers have decided the
  // article is worth their time but have not reached the end. A sentinel block
  // keeps the markdown renderer untouched.
  const contentBlocks = addInternalLinks(post.content, post.slug).split("\n\n")
  const inlineCtaIndex = Math.max(2, Math.floor(contentBlocks.length * 0.55))
  const blocksWithCta = [
    ...contentBlocks.slice(0, inlineCtaIndex),
    INLINE_CTA_SENTINEL,
    ...contentBlocks.slice(inlineCtaIndex),
  ]

  // Structured data: the topic is the cluster when the post came through the
  // queue, otherwise its category. The tool is named separately so a crawler
  // can associate the article with the thing that answers it. Every post that
  // embeds a tool gets this, not only the ones written since clusters existed.
  const toolName = (embeddedTool ? TOOL_NAMES[embeddedTool] : undefined) ?? (cluster?.tool ? TOOL_NAMES[cluster.tool] : undefined)
  const jsonLdKeywords = [...new Set([...(post.keywords ?? []), ...post.tags])].join(", ")

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${articleUrl}#article`,
        "isPartOf": {
          "@type": "Blog",
          "@id": "https://preyt.integralgroups.in/blog#collection",
          "name": "PreYT Resource Hub"
        },
        "headline": post.title,
        "description": post.description,
        "datePublished": post.publishedAt,
        "dateModified": post.updatedAt || post.publishedAt,
        "mainEntityOfPage": articleUrl,
        "articleSection": post.category,
        "keywords": jsonLdKeywords,
        ...(toolName && embeddedTool
          ? {
              "about": {
                "@type": "Thing",
                "name": cluster?.label ?? post.category
              },
              "mentions": {
                "@type": "SoftwareApplication",
                "name": toolName,
                "url": `https://preyt.integralgroups.in${TOOL_CTAS[embeddedTool].href}`,
                "applicationCategory": "DesignApplication",
                "offers": {
                  "@type": "Offer",
                  "price": "0",
                  "priceCurrency": "USD"
                }
              }
            }
          : {}),
        "author": {
          "@type": "Organization",
          "name": post.author.name,
          "url": "https://preyt.integralgroups.in"
        },
        "publisher": {
          "@type": "Organization",
          "name": "PreYT",
          "url": "https://preyt.integralgroups.in",
          "logo": {
            "@type": "ImageObject",
            "url": "https://preyt.integralgroups.in/preyt-logo-light.png"
          }
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${articleUrl}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://preyt.integralgroups.in"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Resources",
            "item": "https://preyt.integralgroups.in/blog"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": post.category,
            "item": `https://preyt.integralgroups.in/blog/category/${post.categorySlug}`
          },
          {
            "@type": "ListItem",
            "position": 4,
            "name": post.title,
            "item": articleUrl
          }
        ]
      },
      ...(postFaqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${articleUrl}#faq`,
              mainEntity: postFaqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer }
              }))
            }
          ]
        : [])
    ]
  }

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#111827] selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div>
        <div className="bg-[#f8f6f1] border-b border-[#EAEFF4] pb-3">
          <Navbar variant="light" />
        </div>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-neutral-500 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-neutral-950 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
            <Link href="/blog" className="hover:text-neutral-950 transition-colors">
              Resources
            </Link>
            <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
            <Link href={`/blog/category/${post.categorySlug}`} className="hover:text-neutral-950 transition-colors">
              {post.category}
            </Link>
          </nav>

          {/* Article Header */}
          <header className="mb-12 max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/blog/category/${post.categorySlug}`}
                className="px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-bold uppercase tracking-wider hover:bg-red-100 transition-all"
              >
                {post.category}
              </Link>
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-mono">
                <Clock className="w-3.5 h-3.5 text-neutral-400" />
                <span>{post.readTime}</span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight leading-[1.12]">
              {post.title}
            </h1>

            <p className="text-base sm:text-xl text-neutral-600 leading-relaxed font-normal">
              {post.description}
            </p>

            {/* Author & Date Bar - 100% High Contrast */}
            <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="font-bold text-neutral-950">{post.author.name}</div>
                  <div className="text-[11px] text-neutral-500">{post.author.role}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <span>Published {post.publishedAt}</span>
              </div>
            </div>
          </header>

          {/* Article Grid Layout: Content (8 cols) + Sidebar TOC (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Main Content Body */}
            <article className="lg:col-span-8 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-10 md:p-12 shadow-xs space-y-8 prose-neutral max-w-none">
              
              {/* Render Structured Content */}
              <div className="space-y-6 text-neutral-800 leading-relaxed font-normal text-base sm:text-[17px]">
                {blocksWithCta.map((block, idx) => {
                  const trimmed = block.trim()

                  if (trimmed === INLINE_CTA_SENTINEL) {
                    return (
                      <BlogToolCta
                        key={idx}
                        href={cta.href}
                        eyebrow={cta.eyebrow}
                        headline={cta.headline}
                        body={cta.body}
                        button={cta.button}
                        postSlug={post.slug}
                        tool={offerToolId}
                        variant="inline"
                      />
                    )
                  }

                  // Embedded tool: [[tool:thumbnail-analyzer]] or [[tool:key|Caption]]
                  const toolMatch = trimmed.match(/^\[\[tool:([a-z0-9-]+)(?:\|([^\]]+))?\]\]$/)
                  if (toolMatch) {
                    const embed = TOOL_EMBEDS[toolMatch[1]]
                    if (!embed) {
                      return null
                    }
                    const { label, Component } = embed
                    return (
                      <div key={idx} id={toolMatch[1]} className="my-8 scroll-mt-24">
                        <div className="mb-3 flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-red-600">
                          <Sparkles className="h-4 w-4" />
                          <span>{toolMatch[2] || label}</span>
                        </div>
                        <Component />
                      </div>
                    )
                  }

                  // Inline image: ![alt text](/path/to/image)
                  const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
                  if (imageMatch) {
                    return (
                      <figure key={idx} className="my-8">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageMatch[2]}
                          alt={imageMatch[1]}
                          className="w-full rounded-xl border border-neutral-200 shadow-xs"
                          loading="lazy"
                        />
                        <figcaption className="mt-2 text-center text-xs font-mono text-neutral-400">
                          {imageMatch[1]}
                        </figcaption>
                      </figure>
                    )
                  }

                  if (trimmed.startsWith("## ")) {
                    const headingText = trimmed.replace("## ", "")
                    const headingId = headingText
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "")
                    return (
                      <h2
                        key={idx}
                        id={headingId}
                        className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pt-6 pb-2 border-b border-neutral-100 scroll-mt-24"
                      >
                        {headingText}
                      </h2>
                    )
                  }

                  if (trimmed.startsWith("### ")) {
                    const headingText = trimmed.replace("### ", "")
                    const headingId = headingText
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "")
                    return (
                      <h3
                        key={idx}
                        id={headingId}
                        className="text-xl sm:text-2xl font-bold text-neutral-950 tracking-tight pt-4 pb-1 scroll-mt-24"
                      >
                        {headingText}
                      </h3>
                    )
                  }

                  if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
                    const items = trimmed.split("\n").map((line) => line.replace(/^[\*\-]\s+/, ""))
                    return (
                      <ul key={idx} className="space-y-2 my-4 list-disc pl-5 text-neutral-700">
                        {items.map((item, itemIdx) => (
                          <li key={itemIdx} className="leading-relaxed">
                            {renderInlineMarkdown(item)}
                          </li>
                        ))}
                      </ul>
                    )
                  }

                  if (trimmed.startsWith("1. ")) {
                    const items = trimmed.split("\n").map((line) => line.replace(/^\d+\.\s+/, ""))
                    return (
                      <ol key={idx} className="space-y-2 my-4 list-decimal pl-5 text-neutral-700">
                        {items.map((item, itemIdx) => (
                          <li key={itemIdx} className="leading-relaxed">
                            {renderInlineMarkdown(item)}
                          </li>
                        ))}
                      </ol>
                    )
                  }

                  if (trimmed.startsWith("|")) {
                    const rows = trimmed.split("\n").filter((r) => !r.includes(":---") && !r.includes("---"))
                    if (rows.length === 0) return null
                    const headerCells = rows[0].split("|").filter(Boolean).map((c) => c.trim())
                    const dataRows = rows.slice(1).map((r) => r.split("|").filter(Boolean).map((c) => c.trim()))
                    return (
                      <div key={idx} className="my-6 overflow-x-auto rounded-xl border border-neutral-200">
                        <table className="w-full text-sm text-left border-collapse">
                          <thead className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900">
                            <tr>
                              {headerCells.map((h, hIdx) => (
                                <th key={hIdx} className="p-3 font-semibold text-neutral-900">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {dataRows.map((row, rIdx) => (
                              <tr key={rIdx} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/50">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-3 text-neutral-700 font-mono text-xs">
                                    {renderInlineMarkdown(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  }

                  if (trimmed === "---") {
                    return <hr key={idx} className="my-8 border-neutral-200" />
                  }

                  return (
                    <p key={idx} className="text-neutral-700 leading-relaxed">
                      {renderInlineMarkdown(trimmed)}
                    </p>
                  )
                })}
              </div>

              {/* In-Article Feature Callout Box — matched to the post's problem cluster */}
              <BlogToolCta
                href={cta.href}
                eyebrow={cta.eyebrow}
                headline={cta.headline}
                body={cta.body}
                button={cta.button}
                postSlug={post.slug}
                tool={embeddedTool ?? cluster?.tool}
              />

              <RelatedToolLinks postSlug={post.slug} />

              {/* Checklist lead magnet — the reader's problem is "I don't know what to check",
                  so give them the checklist and let the tools do the rest. */}
              <div className="my-8 p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200">
                <EmailCaptureForm
                  source={`blog:${post.slug}`}
                  kind="checklist"
                  heading="Take the checklist with you"
                  description="12 checks, each mapped to the free tool that tests it. No account, no card."
                  nextHref={cta.href}
                  nextLabel={cta.button}
                />
              </div>

              {/* Tags */}
              <div className="pt-8 border-t border-neutral-200 flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-neutral-400 mr-2 flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Tags:
                </span>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 text-xs rounded-md bg-neutral-100 text-neutral-700 border border-neutral-200/60 font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>

            {/* Sidebar (4 cols) */}
            <aside className="lg:col-span-4 space-y-8 sticky top-24">
              
              {/* Table of Contents Box */}
              {post.tableOfContents.length > 0 && (
                <div className="p-6 bg-white border border-neutral-200 rounded-2xl shadow-xs space-y-3">
                  <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
                    Table of Contents
                  </h3>
                  <nav aria-label="Table of Contents">
                    <ul className="space-y-2 text-xs sm:text-sm">
                      {post.tableOfContents.map((item) => (
                        <li
                          key={item.id}
                          className={item.level === 3 ? "pl-4 text-neutral-500" : "font-medium text-neutral-800"}
                        >
                          <a
                            href={`#${item.id}`}
                            className="hover:text-red-600 transition-colors block py-0.5 line-clamp-1"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              )}

              {/* Related Articles Card */}
              {relatedPosts.length > 0 && (
                <div className="p-6 bg-white border border-neutral-200 rounded-2xl shadow-xs space-y-4">
                  <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
                    Related Research
                  </h3>
                  <div className="space-y-4">
                    {relatedPosts.map((related) => (
                      <div key={related.slug} className="space-y-1.5 group">
                        <span className="text-[10px] font-mono font-semibold text-neutral-400 uppercase">
                          {related.category}
                        </span>
                        <h4 className="text-sm font-bold text-neutral-950 group-hover:text-red-600 transition-colors leading-snug">
                          <Link href={`/blog/${related.slug}`}>
                            {related.title}
                          </Link>
                        </h4>
                        <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                          {related.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sidebar CTA — same problem as the article, visible for the whole read */}
              <BlogSidebarCta
                href={cta.href}
                eyebrow="FREE CREATOR DIAGNOSTICS"
                headline={cta.headline}
                body={cta.body}
                button={cta.button}
                postSlug={post.slug}
                tool={embeddedTool ?? cluster?.tool}
              />

            </aside>
          </div>

          {/* Newsletter: the reader who is not ready for a tool still gets a
              reason to leave an address, and the popup's "email me" link lands here. */}
          <div className="mt-12">
            <NewsletterSignup source={`blog:${post.slug}`} />
          </div>
        </main>
      </div>

      <IntentOffer
        toolId={offerToolId}
        postSlug={post.slug}
        intent={intent}
        eyebrow={cta.eyebrow}
        headline={cta.headline}
        body={cta.body}
        button={cta.button}
        href={cta.href}
      />

      <Footer />
    </div>
  )
}
