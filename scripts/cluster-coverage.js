#!/usr/bin/env node
/**
 * Cluster coverage: which problems have content, which are running out.
 *
 * The queue is written ahead of publication, so "pending 0" means a cluster
 * goes dark once the current posts ship. Run this before a refill and write
 * the next post into a cluster with pending 0, rather than adding a fourth
 * post to one that already has three.
 *
 * Usage: node scripts/cluster-coverage.js
 */

const fs = require("fs")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")
const QUEUE_DIR = path.join(ROOT, "content", "queue")
const BLOG_DATA = path.join(ROOT, "lib", "blog-data.ts")

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"))
  } catch {
    return fallback
  }
}

const clusters = readJson(path.join(QUEUE_DIR, "clusters.json"), { clusters: {} }).clusters || {}
const blogData = fs.readFileSync(BLOG_DATA, "utf8")

const rows = new Map()
for (const key of Object.keys(clusters)) {
  rows.set(key, { key, label: clusters[key].label, tool: clusters[key].tool, published: 0, pending: 0 })
}

let untagged = 0
for (const name of fs.readdirSync(QUEUE_DIR)) {
  const dir = path.join(QUEUE_DIR, name)
  if (!fs.statSync(dir).isDirectory()) continue
  const meta = readJson(path.join(dir, "meta.json"), null)
  if (!meta || !meta.slug) continue

  const row = meta.problem ? rows.get(meta.problem) : null
  if (!row) {
    untagged++
    continue
  }
  if (blogData.includes(`slug: "${meta.slug}"`)) row.published++
  else row.pending++
}

// Hand-written posts that predate the queue. Without these the report says a
// cluster is uncovered when three older posts already serve it, which invites a
// fourth post on the same question.
const legacy = readJson(path.join(QUEUE_DIR, "legacy-clusters.json"), { posts: {} }).posts || {}
let legacyCounted = 0
for (const [slug, problem] of Object.entries(legacy)) {
  const row = rows.get(problem)
  if (!row) continue
  if (!blogData.includes(`slug: "${slug}"`)) continue
  row.published++
  legacyCounted++
}

const list = [...rows.values()].sort((a, b) => a.pending - b.pending || a.published - b.published)

const pad = (s, n) => String(s).padEnd(n)
console.log(`${pad("cluster", 24)} ${pad("shipped", 8)} ${pad("queued", 7)} tool`)
console.log("-".repeat(78))
for (const row of list) {
  const flag = row.pending === 0 ? "  <-- nothing queued" : ""
  console.log(
    `${pad(row.key, 24)} ${pad(row.published, 8)} ${pad(row.pending, 7)} ${row.tool}${flag}`
  )
}

const empty = list.filter((r) => r.published === 0 && r.pending === 0)
const dry = list.filter((r) => r.pending === 0)
console.log("")
console.log(`clusters: ${list.length} | nothing queued: ${dry.length} | no content at all: ${empty.length}`)
if (dry.length > 0) console.log(`queue these next: ${dry.map((r) => r.key).join(", ")}`)
if (empty.length > 0) console.log(`never covered: ${empty.map((r) => r.key).join(", ")}`)
if (untagged > 0) console.log(`queue items without a cluster: ${untagged}`)
console.log("")
console.log(
  `scope: queue metas + ${legacyCounted} hand-written posts mapped in content/queue/legacy-clusters.json.`
)
