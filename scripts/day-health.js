#!/usr/bin/env node
/**
 * Day health: is today on pace?
 *
 * The publisher only publishes when a trigger reaches it. When triggers fail,
 * nothing complains — the day just ends short. This check runs twice a day and
 * exits non-zero when the count is below what the 3-hour cadence should have
 * produced by then, so the workflow can open an issue.
 *
 * Usage: node scripts/day-health.js
 */

const fs = require("fs")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")
const STATE = path.join(ROOT, "content", "publish-state.json")

// The cadence starts after quiet hours (06:00 IST) with a 3-hour floor:
// ~06:37, 09:37, 12:37, 15:37, 18:37, 21:37. Expectations are deliberately
// one slot behind so a post that is still deploying does not page anyone.
const EXPECTATIONS = [
  { from: "10:30", expected: 2 },
  { from: "13:30", expected: 3 },
  { from: "16:30", expected: 4 },
  { from: "23:10", expected: 5 },
]

function istParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]))
  return {
    key: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
    label: `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} IST`,
  }
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

const now = istParts()
let expected = 0
let dueAt = null
for (const step of EXPECTATIONS) {
  if (now.minutes >= toMinutes(step.from)) {
    expected = step.expected
    dueAt = step.from
  }
}

let state = { days: {}, history: [] }
try {
  state = JSON.parse(fs.readFileSync(STATE, "utf8"))
} catch {
  console.log(`could not read ${STATE}`)
  process.exit(1)
}

const today = state.days?.[now.key] || []
const last = (state.history || []).filter((h) => h.slug).slice(-1)[0]

console.log(`now: ${now.label}`)
console.log(`today: ${today.length}/${expected} expected by ${dueAt ?? "—"}`)
console.log(`slugs: ${today.join(", ") || "(none)"}`)
console.log(`last publish: ${last ? `${last.slug} at ${last.at}` : "none recorded"}`)

if (today.length < expected) {
  console.log(`BEHIND: ${expected - today.length} post(s) short of pace`)
  process.exit(1)
}
console.log("on pace")
