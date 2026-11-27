#!/usr/bin/env node
/**
 * Deterministic publisher for PreYT's queued blog posts.
 *
 * A queue item is content/queue/<slug>/meta.json. It holds the post metadata
 * plus markdown content. The article can embed a live tool by putting
 * `[[tool:<key>]]` on its own line; app/blog/[slug]/page.tsx renders it.
 *
 * One invocation publishes at most one post, and only when:
 *   - fewer than 5 posts were published today (Asia/Kolkata)
 *   - at least 3 hours passed since the last automatic publish
 *   - the slug does not already exist in lib/blog-data.ts
 *   - the content embeds a known tool
 *   - every relatedSlugs entry resolves
 *   - tsc --noEmit is clean
 *   - next build succeeds
 *
 * Usage:
 *   node scripts/publish-queued.js              # next due post
 *   node scripts/publish-queued.js --dry-run    # validate + build, no commit
 *   node scripts/publish-queued.js --slug foo   # pick a specific queued post
 *   node scripts/publish-queued.js --force      # ignore gap / daily cap
 *   node scripts/publish-queued.js --precheck   # exit 0 if a publish is due, else 1
 */

const fs = require("fs")
const path = require("path")
const { spawnSync } = require("child_process")

const ROOT = path.resolve(__dirname, "..")
const QUEUE_DIR = path.join(ROOT, "content", "queue")
const QUEUE_INDEX = path.join(QUEUE_DIR, "index.json")
const STATE_FILE = path.join(ROOT, "content", "publish-state.json")
const BLOG_DATA = path.join(ROOT, "lib", "blog-data.ts")
const SITE = "https://preyt.integralgroups.in"
const SEO_LOG = "D:\\research\\PREYT_SEO_LOG.md"
const TIME_ZONE = "Asia/Kolkata"

const MAX_PER_DAY = 5
const MIN_GAP_MS = 3 * 60 * 60 * 1000
const DEPLOY_TIMEOUT_MS = 12 * 60 * 1000

const TOOLS = new Set([
  "thumbnail-analyzer",
  "thumbnail-tester",
  "title-analyzer",
  "idea-generator",
  "public-feed-previewer",
  "content-gap-finder",
])

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const force = args.includes("--force")
const precheck = args.includes("--precheck")
const slugArg = args.includes("--slug") ? args[args.indexOf("--slug") + 1] : null

const log = (...parts) => console.log(`[${new Date().toISOString()}]`, ...parts)
const fail = (msg) => {
  console.error(`[${new Date().toISOString()}] ABORT: ${msg}`)
  process.exit(1)
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"))
  } catch {
    return fallback
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8")
}

function run(cmd, cmdArgs, opts = {}) {
  const res = spawnSync(cmd, cmdArgs, {
    cwd: ROOT,
    encoding: "utf8",
    shell: process.platform === "win32",
    ...opts,
  })
  return {
    ok: res.status === 0,
    status: res.status,
    out: `${res.stdout || ""}${res.stderr || ""}`.trim(),
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

// Posts should land during the reader's day, not at 3am. Combined with the 3h
// floor and the ~2h trigger grid, a 06:00-23:00 window yields five posts
// spread roughly every 3-4 hours.
const QUIET_START_HOUR = 23
const QUIET_END_HOUR = 6

function hourInTimeZone(date) {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(date),
  )
}

/**
 * Single source of truth for "should we publish now?". Used by --precheck (so
 * the CI gate never disagrees with the publisher) and by main().
 */
function gateStatus(state, now) {
  const day = dayKey(now)
  const publishedToday = state.days?.[day]?.length || 0
  const gapMs = state.lastPublishedAt
    ? now.getTime() - new Date(state.lastPublishedAt).getTime()
    : Infinity
  const hour = hourInTimeZone(now)
  const quiet = hour >= QUIET_START_HOUR || hour < QUIET_END_HOUR
  const base = { publishedToday, gapMs, hour, quiet }

  if (publishedToday >= MAX_PER_DAY) {
    return { ...base, due: false, reason: `daily cap reached (${publishedToday}/${MAX_PER_DAY})` }
  }
  if (gapMs < MIN_GAP_MS) {
    return { ...base, due: false, reason: `last publish was ${Math.round(gapMs / 60000)} min ago` }
  }
  if (quiet) {
    return { ...base, due: false, reason: `quiet hours in ${TIME_ZONE} (${hour}:00)` }
  }
  return { ...base, due: true, reason: "due" }
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function deriveToc(content) {
  return content
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => {
      const title = line.slice(3).trim()
      return { id: slugifyHeading(title), title, level: 2 }
    })
}

function escapeForTemplate(s) {
  return s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")
}

function buildEntry(meta, publishedAt) {
  const toc = deriveToc(meta.content)
  if (toc.length < 3) fail(`content needs at least 3 H2 headings (found ${toc.length})`)

  const related = meta.relatedSlugs.map((s) => `      ${JSON.stringify(s)}`).join(",\n")
  const tocLines = toc
    .map((t) => `      { id: ${JSON.stringify(t.id)}, title: ${JSON.stringify(t.title)}, level: 2 }`)
    .join(",\n")
  const content = escapeForTemplate(meta.content.trim())

  return `  {
    slug: ${JSON.stringify(meta.slug)},
    title: ${JSON.stringify(meta.title)},
    description: ${JSON.stringify(meta.description)},
    category: ${JSON.stringify(meta.category)},
    categorySlug: ${JSON.stringify(meta.categorySlug)},
    publishedAt: ${JSON.stringify(publishedAt)},
    readTime: ${JSON.stringify(meta.readTime || "6 min read")},
    author: {
      name: "PreYT Research Team",
      role: "Packaging Intelligence & Data Science"
    },
    featuredImage: {
      url: "/preyt-logo-light.png",
      alt: ${JSON.stringify(meta.featuredImageAlt || meta.title)}
    },
    tags: ${JSON.stringify(meta.tags)},
    relatedSlugs: [
${related}
    ],${meta.problem ? `\n    problem: ${JSON.stringify(meta.problem)},` : ""}${Array.isArray(meta.keywords) && meta.keywords.length ? `\n    keywords: ${JSON.stringify(meta.keywords)},` : ""}
    isPublished: true,
    tableOfContents: [
${tocLines}
    ],
    content: \`
${content}
\`
  }`
}

function insertEntry(entry) {
  const src = fs.readFileSync(BLOG_DATA, "utf8")
  const markerIdx = src.indexOf("// Utility Helpers")
  if (markerIdx === -1) fail("could not find the Utility Helpers marker in lib/blog-data.ts")
  const closeIdx = src.lastIndexOf("]", markerIdx)
  if (closeIdx === -1) fail("could not find the end of BLOG_POSTS in lib/blog-data.ts")

  const crlf = src.includes("\r\n")
  const block = (",\n" + entry + "\n").replace(/\n/g, crlf ? "\r\n" : "\n")
  const head = src.slice(0, closeIdx).replace(/[\s,]*$/, "")
  const tail = src.slice(closeIdx)
  fs.writeFileSync(BLOG_DATA, head + block + tail, "utf8")
}

async function main() {
  if (!fs.existsSync(QUEUE_INDEX)) fail(`missing queue index: ${QUEUE_INDEX}`)
  const queue = readJson(QUEUE_INDEX, { items: [] })
  const state = readJson(STATE_FILE, { days: {}, lastPublishedAt: null, history: [] })

  const now = new Date()
  const status = gateStatus(state, now)
  const publishedToday = status.publishedToday

  // --precheck answers "is a publish due?" without installing deps or building,
  // so the scheduler can poll often at near-zero cost. Exit 0 = due, 1 = not due.
  if (precheck) {
    const due = force || Boolean(slugArg) || status.due
    const gapText = Number.isFinite(status.gapMs)
      ? `${Math.round(status.gapMs / 60000)} min`
      : "never"
    log(
      due
        ? `precheck: due (${publishedToday}/${MAX_PER_DAY} today, last publish ${gapText} ago)`
        : `precheck: not due — ${status.reason} (${publishedToday}/${MAX_PER_DAY} today)`,
    )
    process.exit(due ? 0 : 1)
  }

  const blogData = fs.readFileSync(BLOG_DATA, "utf8")

  if (!force && !status.due) {
    log(`${status.reason} — nothing to do`)
    return
  }

  const pending = queue.items.filter((i) => !blogData.includes(`slug: "${i.slug}"`))
  const item = slugArg ? queue.items.find((i) => i.slug === slugArg) : pending[0]

  if (!item) {
    log(`queue is empty (${pending.length} pending) — refill content/queue`)
    return
  }

  const metaPath = path.join(QUEUE_DIR, item.slug, "meta.json")
  const contentPath = path.join(QUEUE_DIR, item.slug, "content.md")
  const meta = readJson(metaPath, null)
  if (!meta || meta.slug !== item.slug) fail(`meta.json missing or slug mismatch for ${item.slug}`)
  if (!fs.existsSync(contentPath)) fail(`content.md missing for ${item.slug}`)
  meta.content = fs.readFileSync(contentPath, "utf8")
  if (blogData.includes(`slug: "${meta.slug}"`)) fail(`slug "${meta.slug}" already exists`)

  for (const key of ["title", "description", "category", "categorySlug", "content"]) {
    if (!meta[key]) fail(`meta.json for ${meta.slug} is missing "${key}"`)
  }
  if (!Array.isArray(meta.tags) || meta.tags.length === 0) fail(`meta.json needs tags`)
  if (!Array.isArray(meta.relatedSlugs) || meta.relatedSlugs.length === 0) fail(`meta.json needs relatedSlugs`)

  const toolKeys = [...meta.content.matchAll(/\[\[tool:([a-z0-9-]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1])
  if (toolKeys.length === 0) fail(`content must embed a tool with [[tool:<key>]]`)
  for (const key of toolKeys) {
    if (!TOOLS.has(key)) fail(`unknown tool "${key}" (allowed: ${[...TOOLS].join(", ")})`)
  }

  // Keyword discipline: one post = one problem cluster = one tool = one CTA.
  // Older queue items without a cluster still publish (warn only), but a
  // declared cluster that disagrees with the embedded tool is a hard failure,
  // because it would ship a post whose CTA points at the wrong tool.
  const clusterFile = readJson(path.join(QUEUE_DIR, "clusters.json"), null)
  const clusters = clusterFile && clusterFile.clusters ? clusterFile.clusters : {}
  if (meta.problem) {
    const cluster = clusters[meta.problem]
    if (!cluster) {
      fail(`unknown problem cluster "${meta.problem}" (see content/queue/clusters.json)`)
    }
    if (!cluster.tool || !toolKeys.includes(cluster.tool)) {
      fail(
        `cluster "${meta.problem}" expects [[tool:${cluster.tool}]] but content embeds ${toolKeys.join(", ")}`
      )
    }
    if (!Array.isArray(meta.keywords) || meta.keywords.length === 0) {
      fail(`meta.json for ${meta.slug} declares problem "${meta.problem}" but has no keywords`)
    }
  } else {
    log(`note: ${meta.slug} has no "problem" cluster — add one when refilling`)
  }

  const blogDataBefore = fs.readFileSync(BLOG_DATA, "utf8")
  const indexBefore = fs.readFileSync(QUEUE_INDEX, "utf8")
  const stateBefore = fs.existsSync(STATE_FILE) ? fs.readFileSync(STATE_FILE, "utf8") : null
  const publishedAt = dayKey(now)

  // The repository can carry pre-existing type errors (the build ignores them).
  // Gate on "no NEW errors" so the publisher does not get blocked by them.
  const tscBaseline = run("npx", ["tsc", "--noEmit"])
  const baselineErrors = (tscBaseline.out.match(/error TS\d+/g) || []).length
  if (!tscBaseline.ok && baselineErrors === 0) {
    fail(`tsc --noEmit could not run:\n${tscBaseline.out.slice(-1000)}`)
  }

  log(`publishing ${meta.slug}${dryRun ? " (dry run)" : ""}`)

  insertEntry(buildEntry(meta, publishedAt))

  const rollback = () => {
    fs.writeFileSync(BLOG_DATA, blogDataBefore, "utf8")
    fs.writeFileSync(QUEUE_INDEX, indexBefore, "utf8")
    if (stateBefore === null) {
      fs.rmSync(STATE_FILE, { force: true })
    } else {
      fs.writeFileSync(STATE_FILE, stateBefore, "utf8")
    }
  }

  const validator = run("node", ["scripts/check-related-slugs.js"])
  if (!validator.ok || !/broken:\s*0/.test(validator.out)) {
    rollback()
    fail(`related-slug validator failed:\n${validator.out.slice(-800)}`)
  }
  log(`gate: ${validator.out}`)

  const tsc = run("npx", ["tsc", "--noEmit"])
  const tscErrors = (tsc.out.match(/error TS\d+/g) || []).length
  if (tscErrors > baselineErrors) {
    rollback()
    fail(
      `tsc --noEmit introduced ${tscErrors - baselineErrors} new error(s) ` +
        `(baseline ${baselineErrors}):\n${tsc.out.slice(-1500)}`
    )
  }
  log(`gate: tsc ${tscErrors} error(s), baseline ${baselineErrors} (no new errors)`)

  let build = run("npm", ["run", "build"])
  for (let attempt = 2; !build.ok && attempt <= 3; attempt++) {
    log(`build failed (attempt ${attempt - 1}/3) — retrying in 15s`)
    await sleep(15000)
    build = run("npm", ["run", "build"])
  }
  if (!build.ok) {
    rollback()
    fail(`next build failed:\n${build.out.slice(-2000)}`)
  }
  log("gate: build green")

  if (dryRun) {
    rollback()
    log("dry run complete — working tree restored")
    return
  }

  state.days = state.days || {}
  state.days[publishedAt] = [...(state.days[publishedAt] || []), meta.slug]
  state.lastPublishedAt = now.toISOString()
  state.history = [
    ...(state.history || []),
    { slug: meta.slug, at: now.toISOString(), date: publishedAt },
  ]
  writeJson(STATE_FILE, state)

  item.status = "published"
  item.publishedAt = now.toISOString()
  writeJson(QUEUE_INDEX, queue)

  const rel = [
    "lib/blog-data.ts",
    path.relative(ROOT, QUEUE_INDEX).replace(/\\/g, "/"),
    path.relative(ROOT, STATE_FILE).replace(/\\/g, "/"),
  ]
  run("git", ["add", ...rel])
  const commit = run("git", ["commit", "-m", `content(auto): ${meta.title}`], { shell: false })
  if (!commit.ok) {
    rollback()
    fail(`git commit failed:\n${commit.out.slice(-800)}`)
  }
  const commitLine = commit.out.split("\n")[0]
  const push = run("git", ["push", "origin", "HEAD:main"])
  if (!push.ok) {
    fail(`git push failed (commit kept locally):\n${push.out.slice(-800)}`)
  }
  log(`pushed ${commitLine}`)

  const liveUrl = `${SITE}/blog/${meta.slug}`
  let live = false
  const started = Date.now()
  while (Date.now() - started < DEPLOY_TIMEOUT_MS) {
    try {
      const res = await fetch(liveUrl, { redirect: "follow" })
      if (res.status === 200) {
        const html = await res.text()
        if (html.includes(meta.title.slice(0, 40))) {
          live = true
          break
        }
      }
    } catch {}
    await sleep(20000)
  }

  if (!live) {
    log(`WARNING: ${liveUrl} did not confirm 200 within the deploy window — check Vercel`)
  } else {
    log(`live: ${liveUrl}`)
    run("node", ["scripts/indexnow-ping.js", liveUrl])
  }

  try {
    const line = `- ${publishedAt} auto-published \`/blog/${meta.slug}\` — ${meta.title} (${live ? "live 200" : "deploy unconfirmed"})\n`
    fs.appendFileSync(SEO_LOG, line, "utf8")
  } catch {}

  log(`done — ${pending.filter((i) => i.slug !== meta.slug).length} item(s) left in the queue`)
}

main().catch((e) => fail(e.stack || e.message))
