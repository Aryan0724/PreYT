import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getPostBySlug, getAllPosts } from "@/lib/blog-data"
import clusterData from "@/content/queue/clusters.json"
import legacyClusterData from "@/content/queue/legacy-clusters.json"
import type { ReactNode } from "react"
import { BlogCompactToolCard, BlogToolCta } from "@/components/blog/blog-tool-cta"
import { BlogArticleShell } from "@/components/blog/blog-article-shell"
import { BlogFaqAccordion } from "@/components/blog/blog-faq-accordion"
import { addInternalLinks } from "@/lib/internal-links"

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

/** Marker blocks for staged conversion beats and FAQ accordions without touching markdown. */
const EARLY_CTA_SENTINEL = "__preyt_early_cta__"
const INLINE_CTA_SENTINEL = "__preyt_inline_cta__"
const FAQ_ACCORDION_SENTINEL = "__preyt_faq_accordion__"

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
const INLINE_MD_TOKEN = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g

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
          {renderInlineMarkdown(boldMatch[1])}
        </strong>
      )
    }
    const italicMatch = part.match(/^\*([^*]+)\*$/)
    if (italicMatch) {
      return <em key={i}>{renderInlineMarkdown(italicMatch[1])}</em>
    }
    const codeMatch = part.match(/^`([^`]+)`$/)
    if (codeMatch) {
      return (
        <code key={i} className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.88em] text-neutral-900">
          {codeMatch[1]}
        </code>
      )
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

function stripMarkdownToPlainText(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
}

function extractPostFaqs(content: string): { question: string; answer: string }[] {
  const blocks = content.replace(/\r\n/g, "\n").split("\n\n")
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
      const newlineIdx = t.indexOf("\n")
      if (newlineIdx !== -1) {
        const question = t.slice(4, newlineIdx).trim()
        const inlineAnswer = stripMarkdownToPlainText(t.slice(newlineIdx + 1))
        current = { question, answer: inlineAnswer }
      } else {
        current = { question: t.slice(4).trim(), answer: "" }
      }
      continue
    }
    if (!current) {
      continue
    }
    current.answer = (current.answer + " " + stripMarkdownToPlainText(t)).trim()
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

  // Related articles (up to 4 for stronger topic recirculation)
  const allPosts = getAllPosts()
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug && (post.relatedSlugs.includes(p.slug) || p.categorySlug === post.categorySlug))
    .slice(0, 4)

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

  // Build structured blocks with:
  // 1) FAQ section swapped for collapsible <BlogFaqAccordion />
  // 2) Beat 1 (early CTA) right after the opening section (~2 blocks after first H2)
  // 3) Beat 2 (mid-article CTA) at ~55% when the post is long enough not to crowd
  const rawBlocks = addInternalLinks(post.content, post.slug)
    .split("\n\n")
    .filter((b) => b.trim().length > 0)

  const blocksNoRawFaq: string[] = []
  if (postFaqs.length > 0) {
    let skippingFaq = false
    for (const block of rawBlocks) {
      const t = block.trim()
      if (t.startsWith("## ") && t.slice(3).trim().toLowerCase() === FAQ_HEADING_TEXT.toLowerCase()) {
        skippingFaq = true
        blocksNoRawFaq.push(FAQ_ACCORDION_SENTINEL)
        continue
      }
      if (skippingFaq && t.startsWith("## ")) {
        skippingFaq = false
      }
      if (!skippingFaq) {
        blocksNoRawFaq.push(block)
      }
    }
  } else {
    blocksNoRawFaq.push(...rawBlocks)
  }

  // Insert Beat 1 right before the second ## heading (or after 3 blocks)
  const h2Indices = blocksNoRawFaq
    .map((b, i) => (b.trim().startsWith("## ") ? i : -1))
    .filter((i) => i !== -1)
  const earlyCtaIndex =
    h2Indices.length >= 2
      ? h2Indices[1]
      : Math.min(blocksNoRawFaq.length, Math.max(2, Math.floor(blocksNoRawFaq.length * 0.22)))

  const withEarlyCta = [
    ...blocksNoRawFaq.slice(0, earlyCtaIndex),
    EARLY_CTA_SENTINEL,
    ...blocksNoRawFaq.slice(earlyCtaIndex),
  ]

  const midIndex = Math.floor(withEarlyCta.length * 0.58)
  const shouldInsertMidCta =
    withEarlyCta.length >= 9 &&
    midIndex > earlyCtaIndex + 2 &&
    !withEarlyCta[midIndex]?.trim().startsWith("[[tool:") &&
    !withEarlyCta[midIndex - 1]?.trim().startsWith("[[tool:")

  const blocksWithCta = shouldInsertMidCta
    ? [
        ...withEarlyCta.slice(0, midIndex),
        INLINE_CTA_SENTINEL,
        ...withEarlyCta.slice(midIndex),
      ]
    : withEarlyCta

  const tldrBlock = rawBlocks.find((b) => /^(?:\*\*)?(?:tl;?dr|short answer|quick answer)/i.test(b.trim()))
  const tldrText = tldrBlock
    ? tldrBlock.replace(/^(?:\*\*)?(?:tl;?dr|short answer|quick answer):?\*?\*?\s*/i, "").replace(/\*\*([^*]+)\*\*/g, "$1").trim()
    : post.description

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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogArticleShell
        slug={post.slug}
        title={post.title}
        description={post.description}
        tldr={tldrText}
        category={post.category}
        categorySlug={post.categorySlug}
        readTime={post.readTime}
        publishedAt={post.publishedAt}
        updatedAt={post.updatedAt}
        author={{ name: post.author.name, role: post.author.role }}
        tableOfContents={post.tableOfContents}
        cta={{
          ...cta,
          tool: embeddedTool ?? cluster?.tool,
        }}
        intent={intent}
        offerToolId={offerToolId}
        relatedPosts={relatedPosts.map((p) => ({
          slug: p.slug,
          title: p.title,
          description: p.description,
          category: p.category,
          readTime: p.readTime,
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
        }))}
        tags={post.tags}
      >
        <div className="space-y-6 text-neutral-800 leading-relaxed font-normal text-base sm:text-[17px]">
          {blocksWithCta.map((block, idx) => {
            const trimmed = block.trim()

            if (trimmed === EARLY_CTA_SENTINEL) {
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
                  variant="early"
                />
              )
            }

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

            if (trimmed === FAQ_ACCORDION_SENTINEL) {
              return <BlogFaqAccordion key={idx} items={postFaqs} />
            }

            // Embedded tool marker: render a compact launch card rather than a full-screen dashboard
            const toolMatch = trimmed.match(/^\[\[tool:([a-z0-9-]+)(?:\|([^\]]+))?\]\]$/)
            if (toolMatch) {
              const toolNameForBlock = TOOL_NAMES[toolMatch[1]]
              if (!toolNameForBlock) {
                return null
              }
              return (
                <div key={idx} id={toolMatch[1]} className="scroll-mt-24">
                  <BlogCompactToolCard
                    toolId={toolMatch[1]}
                    postSlug={post.slug}
                    caption={toolMatch[2] || toolNameForBlock}
                  />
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
              const newlineIdx = trimmed.indexOf("\n")
              const headingText =
                newlineIdx !== -1
                  ? trimmed.slice(4, newlineIdx).trim()
                  : trimmed.replace("### ", "").trim()
              const inlineBody =
                newlineIdx !== -1 ? trimmed.slice(newlineIdx + 1).trim() : ""
              const headingId = headingText
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "")
              return (
                <div key={idx} className="space-y-3">
                  <h3
                    id={headingId}
                    className="text-xl sm:text-2xl font-bold text-neutral-950 tracking-tight pt-4 pb-1 scroll-mt-24"
                  >
                    {headingText}
                  </h3>
                  {inlineBody && (
                    <p className="text-neutral-700 leading-relaxed">
                      {renderInlineMarkdown(inlineBody)}
                    </p>
                  )}
                </div>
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
      </BlogArticleShell>
    </>
  )
}
