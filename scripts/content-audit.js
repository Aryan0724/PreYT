#!/usr/bin/env node
/**
 * Content-library audit for lib/blog-data.ts.
 *
 * This does not decide KEEP/UPDATE/MERGE/REDIRECT/NOINDEX/DELETE on its own.
 * It extracts the signals a human needs to make that call: length, cluster,
 * keywords, tool embed, internal links, FAQ, numeric claims, age, and
 * near-duplicate candidates.
 *
 * Usage:
 *   node scripts/content-audit.js            # markdown table
 *   node scripts/content-audit.js --json     # machine-readable
 */

const fs = require("fs")
const path = require("path")
const ts = require("typescript")

const ROOT = path.resolve(__dirname, "..")
const BLOG_DATA = path.join(ROOT, "lib", "blog-data.ts")
const APP_BLOG = path.join(ROOT, "app", "blog")
const LEGACY = path.join(ROOT, "content", "queue", "legacy-clusters.json")
const TODAY = new Date("2026-11-27T00:00:00.000Z")

const sourceText = fs.readFileSync(BLOG_DATA, "utf8")
const source = ts.createSourceFile(
  BLOG_DATA,
  sourceText,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TS
)

function literalText(node) {
  if (!node) return ""
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text
  }
  if (ts.isTemplateExpression(node)) {
    return node.getText(source)
  }
  return node.getText(source)
}

function stringArray(node) {
  if (!node || !ts.isArrayLiteralExpression(node)) return []
  return node.elements
    .filter((element) => ts.isStringLiteral(element) || ts.isNoSubstitutionTemplateLiteral(element))
    .map((element) => element.text)
}

function findProperty(objectNode, name) {
  return objectNode.properties.find(
    (property) =>
      ts.isPropertyAssignment(property) &&
      property.name.getText(source).replace(/^["']|["']$/g, "") === name
  )
}

function readPost(objectNode) {
  const get = (name) => {
    const property = findProperty(objectNode, name)
    return property ? property.initializer : undefined
  }

  const slug = literalText(get("slug"))
  const title = literalText(get("title"))
  const description = literalText(get("description"))
  const content = literalText(get("content"))
  const publishedAt = literalText(get("publishedAt"))
  const updatedAt = literalText(get("updatedAt"))
  const categorySlug = literalText(get("categorySlug"))
  const problem = literalText(get("problem"))
  const keywords = stringArray(get("keywords"))
  const tags = stringArray(get("tags"))
  const relatedSlugs = stringArray(get("relatedSlugs"))

  const withoutCode = content.replace(/```[\s\S]*?```/g, " ")
  const withoutTool = withoutCode.replace(/\[\[tool:[^\]]+\]\]/g, " ")
  const words = withoutTool.split(/\s+/).filter(Boolean).length
  const toolEmbeds = [...content.matchAll(/\[\[tool:([a-z0-9-]+)(?:\|[^\]]*)?\]\]/g)].map((match) => match[1])
  const internalBlogLinks = (content.match(/\]\(\/blog\//g) || []).length
  const headings = (content.match(/^##\s+/gm) || []).length
  const hasFaq = /^##\s*(FAQ|Frequently Asked)/im.test(content)
  const numericClaims = [
    ...new Set(
      (
        content.match(
          /\b\d[\d,.]*\s*(?:million|billion|thousand|k|%|percent|uploads|videos|channels|creators|studies|posts|data points|impressions|views|subscribers)\b/gi
        ) || []
      ).map((value) => value.replace(/\s+/g, " ").trim())
    ),
  ]

  const ageDays = publishedAt
    ? Math.max(0, Math.round((TODAY - new Date(publishedAt)) / 86400000))
    : null

  const ownPage = fs.existsSync(path.join(APP_BLOG, slug, "page.tsx"))

  return {
    slug,
    title,
    description,
    categorySlug,
    publishedAt,
    updatedAt,
    ageDays,
    problem: problem || null,
    keywords,
    tags,
    relatedSlugs,
    words,
    headings,
    toolEmbeds,
    internalBlogLinks,
    hasFaq,
    numericClaims,
    ownPage,
    titleLength: title.length,
    descriptionLength: description.length,
  }
}

let postsNode
source.forEachChild((node) => {
  if (!ts.isVariableStatement(node)) return
  for (const declaration of node.declarationList.declarations) {
    if (
      declaration.name.getText(source) === "BLOG_POSTS" &&
      declaration.initializer &&
      ts.isArrayLiteralExpression(declaration.initializer)
    ) {
      postsNode = declaration.initializer
    }
  }
})

if (!postsNode) {
  console.error("BLOG_POSTS array not found in lib/blog-data.ts")
  process.exit(1)
}

const posts = postsNode.elements.filter(ts.isObjectLiteralExpression).map(readPost)
const legacy = JSON.parse(fs.readFileSync(LEGACY, "utf8")).posts || {}

for (const post of posts) {
  post.legacyCluster = legacy[post.slug] || null
}

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "is", "are",
  "do", "does", "did", "should", "can", "you", "your", "my", "it", "its",
  "what", "when", "why", "how", "with", "without", "be", "better", "best",
  "youtube", "video", "videos", "thumbnail", "thumbnails", "title", "titles",
])

function tokens(text) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
  )
}

function jaccard(a, b) {
  const intersection = [...a].filter((value) => b.has(value)).length
  const union = new Set([...a, ...b]).size
  return union === 0 ? 0 : intersection / union
}

const duplicatePairs = []
for (let i = 0; i < posts.length; i += 1) {
  for (let j = i + 1; j < posts.length; j += 1) {
    const titleScore = jaccard(tokens(posts[i].title), tokens(posts[j].title))
    const keywordScore = jaccard(
      new Set(posts[i].keywords.map((keyword) => keyword.toLowerCase())),
      new Set(posts[j].keywords.map((keyword) => keyword.toLowerCase()))
    )
    const score = Math.max(titleScore, keywordScore * 0.6)
    if (titleScore >= 0.5 || (titleScore >= 0.25 && keywordScore >= 0.8)) {
      duplicatePairs.push({
        a: posts[i].slug,
        b: posts[j].slug,
        score: Number(score.toFixed(2)),
        titleScore: Number(titleScore.toFixed(2)),
        keywordScore: Number(keywordScore.toFixed(2)),
      })
    }
  }
}

const flagsFor = (post) => {
  const flags = []
  if (!post.problem && !post.legacyCluster) flags.push("no-cluster")
  if (!post.keywords.length) flags.push("no-keywords")
  if (!post.toolEmbeds.length) flags.push("no-tool")
  if (post.words < 700) flags.push("short")
  if (post.ageDays !== null && post.ageDays > 90) flags.push("older-than-90d")
  if (post.numericClaims.length) flags.push("numeric-claims")
  if (post.ownPage) flags.push("own-page")
  if (!post.hasFaq) flags.push("no-faq")
  if (post.internalBlogLinks < 3) flags.push("few-internal-links")
  return flags
}

for (const post of posts) {
  post.flags = flagsFor(post)
}

const summary = {
  total: posts.length,
  withCluster: posts.filter((post) => post.problem || post.legacyCluster).length,
  withTool: posts.filter((post) => post.toolEmbeds.length).length,
  withFaq: posts.filter((post) => post.hasFaq).length,
  short: posts.filter((post) => post.words < 700).length,
  olderThan90d: posts.filter((post) => post.ageDays !== null && post.ageDays > 90).length,
  numericClaims: posts.filter((post) => post.numericClaims.length).length,
  ownPage: posts.filter((post) => post.ownPage).length,
  duplicatePairs: duplicatePairs.length,
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ summary, posts, duplicatePairs }, null, 2))
  process.exit(0)
}

console.log("# Content inventory\n")
console.log(
  `Total: ${summary.total} | cluster: ${summary.withCluster} | tool: ${summary.withTool} | FAQ: ${summary.withFaq} | short (<700 words): ${summary.short} | older than 90d: ${summary.olderThan90d} | numeric claims: ${summary.numericClaims} | own page: ${summary.ownPage} | duplicate candidates: ${summary.duplicatePairs}\n`
)
console.log(
  "| Slug | Date | Words | Cluster | Tool | Links | FAQ | Flags |\n|---|---:|---:|---|---|---:|---|---|"
)
for (const post of posts.sort((a, b) => a.slug.localeCompare(b.slug))) {
  console.log(
    `| \`${post.slug}\` | ${post.publishedAt} | ${post.words} | ${post.problem || post.legacyCluster || "—"} | ${post.toolEmbeds.join(", ") || "—"} | ${post.internalBlogLinks} | ${post.hasFaq ? "yes" : "no"} | ${post.flags.join(", ") || "—"} |`
  )
}

console.log("\n## Near-duplicate candidates\n")
if (!duplicatePairs.length) {
  console.log("None at the 0.50 threshold.")
} else {
  console.log("| A | B | Score | Title | Keywords |\n|---|---|---:|---:|---:|")
  for (const pair of duplicatePairs.sort((a, b) => b.score - a.score)) {
    console.log(`| \`${pair.a}\` | \`${pair.b}\` | ${pair.score} | ${pair.titleScore} | ${pair.keywordScore} |`)
  }
}
