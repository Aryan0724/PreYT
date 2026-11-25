#!/usr/bin/env node
/**
 * Queue audit: checks the keyword discipline that keeps posts from competing
 * with each other.
 *
 * Rules (see content/queue/clusters.json):
 *   - every pending post declares a known `problem` cluster
 *   - every pending post lists at least one `keywords` phrase
 *   - the embedded [[tool:...]] matches the cluster's tool
 *   - no keyword phrase is claimed by two pending posts
 *
 * Usage:
 *   node scripts/queue-audit.js          # report, exit 1 on hard problems
 *   node scripts/queue-audit.js --warn   # report, always exit 0
 */

const fs = require("fs")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")
const QUEUE_DIR = path.join(ROOT, "content", "queue")
const BLOG_DATA = path.join(ROOT, "lib", "blog-data.ts")
const WARN_ONLY = process.argv.includes("--warn")

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"))
  } catch {
    return fallback
  }
}

const clusters = readJson(path.join(QUEUE_DIR, "clusters.json"), { clusters: {} }).clusters || {}
const blogData = fs.readFileSync(BLOG_DATA, "utf8")

const pending = []
for (const name of fs.readdirSync(QUEUE_DIR)) {
  const dir = path.join(QUEUE_DIR, name)
  if (!fs.statSync(dir).isDirectory()) continue
  const metaPath = path.join(dir, "meta.json")
  const contentPath = path.join(dir, "content.md")
  if (!fs.existsSync(metaPath) || !fs.existsSync(contentPath)) continue
  const meta = readJson(metaPath, null)
  if (!meta || !meta.slug) continue
  if (blogData.includes(`slug: "${meta.slug}"`)) continue
  const content = fs.readFileSync(contentPath, "utf8")
  const tool = (content.match(/\[\[tool:([a-z0-9-]+)/) || [])[1] || ""
  pending.push({ slug: meta.slug, title: meta.title, problem: meta.problem, keywords: meta.keywords || [], tool })
}

const problems = []
const keywordOwners = new Map()

// The publisher reads content/queue/index.json, not the directory listing, so a
// post can sit in the queue looking ready and never be published. That is the
// failure this check exists for: it is invisible in every other report.
const index = readJson(path.join(QUEUE_DIR, "index.json"), { items: [] })
const indexed = new Map((index.items || []).map((i) => [i.slug, i.status]))
const unregistered = pending.filter((p) => !indexed.has(p.slug)).map((p) => p.slug)
const orphaned = (index.items || [])
  .filter((i) => i.status !== "published" && !fs.existsSync(path.join(QUEUE_DIR, i.slug, "meta.json")))
  .map((i) => i.slug)

console.log(`pending posts: ${pending.length}\n`)

for (const item of pending) {
  const issues = []

  if (!item.problem) {
    issues.push("no problem cluster")
  } else {
    const cluster = clusters[item.problem]
    if (!cluster) issues.push(`unknown cluster "${item.problem}"`)
    else if (cluster.tool !== item.tool) {
      issues.push(`cluster "${item.problem}" wants ${cluster.tool}, content embeds ${item.tool || "no tool"}`)
    }
  }

  if (item.keywords.length === 0) issues.push("no keywords")

  for (const kw of item.keywords) {
    const key = kw.trim().toLowerCase()
    if (!key) continue
    if (keywordOwners.has(key)) {
      issues.push(`keyword "${kw}" already claimed by ${keywordOwners.get(key)}`)
    } else {
      keywordOwners.set(key, item.slug)
    }
  }

  if (issues.length > 0) {
    problems.push({ slug: item.slug, issues })
    console.log(`FAIL ${item.slug}`)
    for (const issue of issues) console.log(`     - ${issue}`)
  } else {
    console.log(`ok   ${item.slug}  [${item.problem}] ${item.keywords.join(" · ")}`)
  }
}

console.log("")
if (unregistered.length > 0) {
  console.log(`FAIL ${unregistered.length} pending post(s) missing from index.json (the publisher cannot see them):`)
  for (const slug of unregistered) console.log(`     - ${slug}`)
  console.log("     fix: add them to content/queue/index.json as status \"pending\"")
}
if (orphaned.length > 0) {
  console.log(`FAIL ${orphaned.length} index entr(y|ies) point at a missing queue directory:`)
  for (const slug of orphaned) console.log(`     - ${slug}`)
}
if (problems.length === 0 && unregistered.length === 0 && orphaned.length === 0) {
  console.log("audit clean: every pending post is indexed, has a cluster, keywords and the right tool")
} else {
  if (problems.length > 0) console.log(`${problems.length} of ${pending.length} pending posts need attention`)
  if (!WARN_ONLY) process.exitCode = 1
}
