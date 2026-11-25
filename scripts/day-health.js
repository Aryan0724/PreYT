#!/usr/bin/env node
/**
 * Day health: has the publisher stalled?
 *
 * The publisher only publishes when a trigger reaches it, and a missed trigger
 * is silent: the day just ends short. This check runs twice a day and exits
 * non-zero when the day is genuinely behind, so the workflow can open an issue.
 *
 * It deliberately does not compare "expected by clock" against a fixed table.
 * The cadence starts whenever the first post lands and then respects a 3-hour
 * floor, with triggers arriving every two hours: a normal gap is 3 to 4 hours,
 * and a first post at 06:05 legitimately means no second post before 09:05.
 * A fixed "2 by 10:30" table flags healthy days. What actually matters is:
 *
 *   - the day closed short (after 23:00, below the 5/day cap)
 *   - nothing published at all by 09:30
 *   - the gap since the last publish is longer than one missed trigger cycle
 *
 * Usage: node scripts/day-health.js
 */

const fs = require("fs")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")
const STATE = path.join(ROOT, "content", "publish-state.json")

const CAP = 5
const QUIET_ENDS = 6 * 60 // 06:00 IST
const JUDGE_FROM = 9 * 60 + 30 // 09:30 IST, first slot plus slack
const DAY_CLOSES = 23 * 60 + 10 // 23:10 IST, after the last trigger
const STALL_HOURS = 5.5 // two missed 2-hour trigger cycles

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

let state = { days: {}, history: [] }
try {
  state = JSON.parse(fs.readFileSync(STATE, "utf8"))
} catch {
  console.log(`could not read ${STATE}`)
  process.exit(1)
}

const now = istParts()
const today = state.days?.[now.key] || []
const history = (state.history || []).filter((h) => h.slug)
const last = history[history.length - 1]

let hoursSince = Infinity
if (last?.at) {
  const at = new Date(last.at)
  if (!Number.isNaN(at.getTime())) hoursSince = (Date.now() - at.getTime()) / 3600000
}

console.log(`now: ${now.label}`)
console.log(`today: ${today.length}/${CAP}${now.minutes < QUIET_ENDS ? " (before 06:00, quiet hours)" : ""}`)
console.log(`slugs: ${today.join(", ") || "(none)"}`)
console.log(
  last
    ? `last publish: ${last.slug} at ${last.at} (${hoursSince.toFixed(1)} h ago)`
    : "last publish: none recorded"
)

let behind = null
if (today.length >= CAP) {
  console.log("day complete (cap reached)")
  process.exit(0)
} else if (now.minutes >= DAY_CLOSES) {
  behind = `day closed at ${today.length}/${CAP}`
} else if (now.minutes < JUDGE_FROM) {
  console.log("too early to judge")
  process.exit(0)
} else if (today.length === 0) {
  behind = `nothing published today (${hoursSince.toFixed(1)} h since the last post)`
} else if (hoursSince > STALL_HOURS) {
  behind = `no publish for ${hoursSince.toFixed(1)} h — about two missed triggers`
}

if (behind) {
  console.log(`BEHIND: ${behind}`)
  console.log("check: Windows task 'PreYT publish trigger', the logon hook, and `gh run list`")
  process.exit(1)
}
console.log("on pace")
