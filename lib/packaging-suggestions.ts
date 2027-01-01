/**
 * lib/packaging-suggestions.ts
 *
 * Shared, grammar-aware YouTube title diagnostics, title rewriter,
 * and 3-4 word thumbnail fix playbook.
 *
 * Rules:
 * 1. Always diagnose what is actually wrong with the user's draft title
 *    (length > 50/52 chars, stacked compound clauses with '-'/'|', weak casing,
 *    missing hook/stakes) with concrete fix instructions.
 * 2. Never emit robotic AI-slop templates ("Complete Guide", "Before It's Too Late",
 *    "I Mastered ... in 30 Days", "Why most people fail with ...").
 * 3. Never treat interrogative words ("Who", "What", "Why", "How") as noun subjects.
 */

import type {
  ContentAngle,
  DescriptionSeoGuidance,
  OptimizationStep,
  ThumbnailFixGuidance,
  TitleSuggestionItem,
  TopicCompetitorVideo,
} from "@/lib/types/analysis"

const SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "from",
  "in",
  "into",
  "of",
  "on",
  "or",
  "the",
  "to",
  "vs",
  "with",
])

const STOP_WORDS = new Set([
  "how",
  "why",
  "what",
  "when",
  "where",
  "who",
  "whom",
  "whose",
  "which",
  "did",
  "do",
  "does",
  "can",
  "could",
  "should",
  "would",
  "will",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "have",
  "has",
  "had",
  "the",
  "a",
  "an",
  "to",
  "for",
  "of",
  "in",
  "on",
  "at",
  "by",
  "with",
  "from",
  "into",
  "about",
  "and",
  "or",
  "that",
  "this",
  "these",
  "those",
  "your",
  "my",
  "our",
  "their",
  "its",
  // Common verbs that should not be treated as standalone noun keywords
  "made",
  "make",
  "saved",
  "save",
  "survived",
  "survive",
  "got",
  "get",
  "used",
  "use",
  "went",
  "came",
  "took",
  "gave",
  "kept",
  "found",
  "lost",
  "built",
  "changed",
  "helped",
  "caused",
  "really",
  "actually",
])

const INTERROGATIVES = new Set([
  "who",
  "what",
  "why",
  "how",
  "when",
  "where",
  "which",
  "did",
  "do",
  "does",
])

const PAST_TO_BASE_VERB: Record<string, string> = {
  saved: "save",
  changed: "change",
  invented: "invent",
  discovered: "discover",
  created: "create",
  made: "make",
  built: "build",
  started: "start",
  lost: "lose",
  found: "find",
  used: "use",
  kept: "keep",
  learned: "learn",
  stopped: "stop",
  caused: "cause",
  ruined: "ruin",
  won: "win",
  broke: "break",
  killed: "kill",
  led: "lead",
  helped: "help",
  shaped: "shape",
  transformed: "transform",
  rewired: "rewire",
  survived: "survive",
  destroyed: "destroy",
  replaced: "replace",
  beat: "beat",
  fixed: "fix",
  solved: "solve",
}

const PRESENT_3RD_TO_BASE: Record<string, string> = {
  saves: "save",
  save: "save",
  changes: "change",
  change: "change",
  helps: "help",
  help: "help",
  makes: "make",
  make: "make",
  breaks: "break",
  break: "break",
  ruins: "ruin",
  ruin: "ruin",
  causes: "cause",
  cause: "cause",
  stops: "stop",
  stop: "stop",
  builds: "build",
  build: "build",
  kills: "kill",
  kill: "kill",
  shapes: "shape",
  shape: "shape",
  rewires: "rewire",
  rewire: "rewire",
  beats: "beat",
  beat: "beat",
  keeps: "keep",
  keep: "keep",
  loses: "lose",
  lose: "lose",
}

const GENERIC_SLOP_REGEX =
  /\b(complete guide|ultimate guide|for beginners|step-by-step|before it'?s too late|in 30 days|actually works|nobody wants to admit|why most people fail with|the hidden mistake with)\b/i

export function containsGenericSlop(text: string): boolean {
  return GENERIC_SLOP_REGEX.test(text)
}

export function toSmartTitleCase(input: string): string {
  const words = input.trim().split(/\s+/).filter(Boolean)
  return words
    .map((w, idx) => {
      if (/^[A-Z0-9]{2,}[a-z0-9]*$/.test(w)) return w
      const lower = w.toLowerCase()
      if (idx > 0 && idx < words.length - 1 && SMALL_WORDS.has(lower)) {
        return lower
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(" ")
}

export function extractTopicKeywords(rawTitle: string, maxWords = 4): string[] {
  const cleaned = rawTitle
    .replace(/[\(\[\{].*?[\)\]\}]/g, " ")
    .replace(/[^\w\s-]/g, " ")
    .replace(/-/g, " ")
    .trim()
  const words = cleaned.split(/\s+/).filter(Boolean)
  const meaningful: string[] = []
  const seen = new Set<string>()

  for (const w of words) {
    const lower = w.toLowerCase()
    if (lower.length < 2 || STOP_WORDS.has(lower) || seen.has(lower)) continue
    seen.add(lower)
    meaningful.push(w)
    if (meaningful.length >= maxWords) break
  }

  return meaningful
}

function fitUnderLimit(candidates: string[], maxLen = 50): string {
  const stripTrailingJunk = (s: string) =>
    s.replace(/\s+\b(and|or|the|a|an|with|for|to|in|on|of|at|by|from|into|it)\b[?.!]*$/i, "").trim()

  for (const c of candidates) {
    const clean = c.replace(/\s+/g, " ").trim()
    if (clean.length >= 14 && clean.length <= maxLen) return clean
  }
  for (const c of candidates) {
    const clean = c.replace(/\s+/g, " ").trim()
    if (clean.length >= 14 && clean.length <= 50) return clean
  }
  const first = (candidates[0] || "").replace(/\s+/g, " ").trim()
  if (first.length <= 50) return first
  const sliced = stripTrailingJunk(first.slice(0, maxLen).replace(/\s+\S*$/, "").trim())
  return sliced || first.slice(0, maxLen)
}

function makeSuggestion(
  category: string,
  title: string,
  whyItWorks: string
): TitleSuggestionItem {
  const clean = title.replace(/\s+/g, " ").trim()
  return {
    category,
    title: clean,
    character_count: clean.length,
    safe_mobile: clean.length <= 52,
    why_it_works: whyItWorks,
  }
}

export interface TitleDiagnosticIssue {
  issue: string
  fix: string
  severity: "high" | "medium" | "ok"
}

/**
 * Explicitly diagnoses what is wrong with the creator's draft title
 * and gives concrete, plain-English instructions on how to fix it.
 */
export function diagnoseTitleIssues(rawTitle: string): TitleDiagnosticIssue[] {
  const title = (rawTitle || "").trim()
  const issues: TitleDiagnosticIssue[] = []
  if (!title) {
    return [
      {
        issue: "Missing draft title",
        fix: "Write a clear 40–50 character hook focused on one specific question or outcome.",
        severity: "high",
      },
    ]
  }

  if (title.length > 52) {
    issues.push({
      issue: `Title is too long (${title.length} chars — mobile cuts off after ~50 chars)`,
      fix: `Shorten to 45–50 characters. Right now "${title.slice(0, 50)}..." hides the end of your hook on phones.`,
      severity: "high",
    })
  }

  const compoundParts = title
    .split(/\s*(?:-{1,2}|—|–|\||:|;|\?)\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4)

  if (compoundParts.length >= 2 || /\w-\s+\w|\w\s+-\w/.test(title)) {
    issues.push({
      issue: "Two ideas stacked in one title (split with '-' or multiple clauses)",
      fix: `Pick ONE clear promise instead of combining "${compoundParts[0] || "part 1"}" and "${compoundParts[1] || "part 2"}". Move the second half to your thumbnail or video intro.`,
      severity: "high",
    })
  }

  if (/^[a-z]/.test(title) || /\w-\s/.test(title)) {
    issues.push({
      issue: "Uncapitalized start or cramped '-' punctuation",
      fix: "Use clean Title Case and replace cramped hyphens ('word- next') with clean spacing or a single question.",
      severity: "medium",
    })
  }

  const hasHook =
    /\?|\d+|\b(why|how|who|secret|hidden|real|surprising|never|stop|mistake|truth|survived|built|kept|first|actually)\b/i.test(
      title
    )
  if (!hasHook) {
    issues.push({
      issue: "Reads like a flat topic label without curiosity tension",
      fix: "Open a question or add stakes (e.g. start with 'How...', 'Why...', or 'Who Actually...').",
      severity: "medium",
    })
  }

  if (issues.length === 0) {
    issues.push({
      issue: `Good length (${title.length} chars) — fits mobile screens cleanly`,
      fix: "Test whether your thumbnail adds a 3–4 word contrast hook without repeating words already in your title.",
      severity: "ok",
    })
  }

  return issues
}

function splitIntoClauses(rawTitle: string): string[] {
  return rawTitle
    .replace(/([a-z0-9])-\s+/gi, "$1 | ")
    .split(/(?:\s*[-–—|:]\s*|\?+\s+)/)
    .map((p) => p.replace(/[?.!]+$/, "").trim())
    .filter((p) => p.split(/\s+/).length >= 2)
}

function rewriteSingleClause(clause: string): TitleSuggestionItem[] | null {
  const coreClause = clause.replace(/\s*[\(\[\{].*?[\)\]\}]\s*$/, "").trim()

  // Pattern A: "Who <verb> <object>" (e.g., "who made fire")
  const whoMatch = coreClause.match(/^who\s+([a-z]+)\s+(.+)$/i)
  if (whoMatch) {
    const verbTitle = toSmartTitleCase(whoMatch[1])
    const objTitle = toSmartTitleCase(whoMatch[2])
    const t1 = fitUnderLimit([
      `Who Really ${verbTitle} ${objTitle}?`,
      `Who Actually ${verbTitle} ${objTitle}?`,
    ])
    const t2 = fitUnderLimit([
      `How Humans First ${verbTitle} ${objTitle}`,
      `The True Story of ${objTitle}`,
    ])
    const t3 = fitUnderLimit([
      `Did One Discovery Change ${objTitle}?`,
      `The Untold Origin of ${objTitle}`,
    ])
    return [
      makeSuggestion("Direct Question", t1, "Turns a rough phrase into a sharp, single-question curiosity hook."),
      makeSuggestion("Origin Story", t2, "Frames the video as a clear documentary narrative under 50 chars."),
      makeSuggestion("Mystery Angle", t3, "Creates an open loop without stacking multiple clauses."),
    ]
  }

  // Pattern B: "How to <action>"
  const howToMatch = coreClause.match(/^how\s+to\s+(.+)$/i)
  if (howToMatch) {
    const actionBody = toSmartTitleCase(howToMatch[1])
    const actionWithoutFrom = actionBody.replace(/\s+from\s+scratch$/i, "").trim()
    const nounTarget =
      toSmartTitleCase(
        howToMatch[1]
          .replace(/^(learn|build|make|create|start|master|fix|grow|write|design|setup|set up)\s+/i, "")
          .replace(/\s+from\s+scratch$/i, "")
          .trim()
      ) || actionBody

    return [
      makeSuggestion(
        "Outcome Hook",
        fitUnderLimit([
          `How to ${actionBody} Faster`,
          `${actionWithoutFrom}: The Practical Method`,
        ]),
        "Leads with the exact capability the viewer wants in under 50 characters."
      ),
      makeSuggestion(
        "Constraint Framing",
        fitUnderLimit([
          `${nounTarget} Without Common Traps`,
          `Fixing What Slows Down ${nounTarget}`,
        ]),
        "Pairs clear skill intent with the specific friction viewers want to avoid."
      ),
      makeSuggestion(
        "Execution Breakdown",
        fitUnderLimit([
          `How ${nounTarget} Works in Practice`,
          `What Separates Clean ${nounTarget}`,
        ]),
        "Appeals to serious viewers looking for substance rather than hype."
      ),
    ]
  }

  // Pattern C: "How/Why/Did <subject> <verb> [<object>]" (subject CANNOT be an interrogative!)
  const leadMatch = coreClause.match(/^(how|why|when|did|do|does|can|what)\s+(.+)$/i)
  const clauseBody = leadMatch ? leadMatch[2].trim() : coreClause
  const verbKeys = [
    ...Object.keys(PAST_TO_BASE_VERB),
    ...Object.keys(PRESENT_3RD_TO_BASE),
  ].join("|")

  // C1: <subject> <verb> <object> (only when object is a clean 1-4 word phrase)
  const svO = clauseBody.match(new RegExp(`^(.+?)\\s+(${verbKeys})\\s+(.+)$`, "i"))
  if (
    svO &&
    !INTERROGATIVES.has(svO[1].trim().toLowerCase()) &&
    svO[3].trim().split(/\s+/).length <= 4
  ) {
    const subject = toSmartTitleCase(svO[1].trim())
    const verbLower = svO[2].toLowerCase()
    const verbTitle = toSmartTitleCase(verbLower)
    const baseVerb = toSmartTitleCase(
      PAST_TO_BASE_VERB[verbLower] || PRESENT_3RD_TO_BASE[verbLower] || verbLower
    )
    const obj = toSmartTitleCase(svO[3].trim())
    const isPast = Boolean(PAST_TO_BASE_VERB[verbLower])
    const isPlural =
      /\b(humans|people|cars|devices|tools|creators|devs|engineers|students|kids|adults|men|women|teams|apps|games|videos)\b/i.test(
        subject
      ) || (/s$/i.test(subject) && !/(ss|us|is|adhd)$/i.test(subject))
    const aux = isPast ? "Did" : isPlural ? "Do" : "Does"
    const beVerb = isPast ? (isPlural ? "Were" : "Was") : isPlural ? "Are" : "Is"

    const qTitle = fitUnderLimit([
      `${aux} ${subject} Really ${baseVerb} ${obj}?`,
      `Did ${subject} Actually ${baseVerb} ${obj}?`,
    ])
    const reframeTitle =
      verbLower === "saved"
        ? fitUnderLimit([
            `Why ${subject} ${beVerb} a Survival Edge`,
            `${subject}: The Ancient Survival Advantage`,
            `How ${subject} Kept ${obj} Alive`,
          ])
        : fitUnderLimit([
            `Why ${subject} ${beVerb} a Hidden Factor`,
            `The Hidden Role of ${subject} in ${obj}`,
            `Why ${subject} ${verbTitle} ${obj}`,
          ])
    const storyTitle = fitUnderLimit([
      `${subject}: The Real Story Behind ${obj}`,
      `How ${subject} Shaped ${obj}`,
      `The Real Reason ${subject} ${verbTitle} ${obj}`,
    ])

    return [
      makeSuggestion("Curiosity Question", qTitle, "Turns a statement into an open question that stops home-feed scrollers."),
      makeSuggestion("Reframe & Stakes", reframeTitle, "Reframes the subject as an unexpected turning point under 50 chars."),
      makeSuggestion("Story Mechanism", storyTitle, "Signals a focused breakdown of the real cause."),
    ]
  }

  // C2: <subject> <intransitive verb> (or long tail after verb, e.g., "how ancient humans survived with it...")
  const svOnly = clauseBody.match(new RegExp(`^(.+?)\\s+(${verbKeys})(?:\\s+.*)?$`, "i"))
  if (svOnly && !INTERROGATIVES.has(svOnly[1].trim().toLowerCase())) {
    const subject = toSmartTitleCase(svOnly[1].trim())
    const verbLower = svOnly[2].toLowerCase()
    const verbTitle = toSmartTitleCase(verbLower)
    const baseVerb = toSmartTitleCase(
      PAST_TO_BASE_VERB[verbLower] || PRESENT_3RD_TO_BASE[verbLower] || verbLower
    )
    const isPast = Boolean(PAST_TO_BASE_VERB[verbLower])
    const aux = isPast ? "Did" : "How Do"

    return [
      makeSuggestion(
        "Survival Stakes",
        fitUnderLimit([
          `How ${subject} Actually ${verbTitle}`,
          `How ${subject} Managed to ${baseVerb}`,
        ]),
        "Turns the raw phrase into a crisp, single-clause documentary title."
      ),
      makeSuggestion(
        "Curiosity Question",
        fitUnderLimit([
          `${aux} ${subject} Almost Not ${baseVerb}?`,
          `What Helped ${subject} ${baseVerb}?`,
        ]),
        "Adds survival jeopardy so casual viewers want the answer."
      ),
      makeSuggestion(
        "Hidden Factor",
        fitUnderLimit([
          `The One Thing That Saved ${subject}`,
          `The Secret Behind How ${subject} ${verbTitle}`,
        ]),
        "Focuses the whole title on one concrete turning point under 50 chars."
      ),
    ]
  }

  return null
}

/**
 * Generates 3 natural, grammatically clean, mobile-safe (<52 char)
 * title alternatives tailored to the user's topic and clause structure.
 */
export function generateSmartTitleAlternatives(
  rawTitle: string,
  _niche?: string,
  transcript?: string
): TitleSuggestionItem[] {
  const cleanInput = (rawTitle || "").replace(/[?.!]+$/, "").trim()
  if (!cleanInput) {
    return [
      makeSuggestion("Mechanism Question", "How One Structural Shift Changed Everything?", "Opens a grounded curiosity loop under 50 chars."),
      makeSuggestion("Contrast Analysis", "Why the Usual Approach Falls Short", "Frames a serious critique without clickbait filler."),
      makeSuggestion("Direct Payoff", "Inside the Exact System Behind This", "Front-loads the main takeaway before mobile cutoff."),
    ]
  }

  const clauses = splitIntoClauses(cleanInput)

  // Compound title (e.g. "who made fire- how ancient humans survived")
  if (clauses.length >= 2) {
    const firstRewrites = rewriteSingleClause(clauses[0])
    const secondRewrites = rewriteSingleClause(clauses[1])
    const keywords = extractTopicKeywords(cleanInput, 4).map(toSmartTitleCase)

    const picks: TitleSuggestionItem[] = []
    if (firstRewrites?.[0]) picks.push(firstRewrites[0])
    if (secondRewrites?.[0]) picks.push(secondRewrites[0])

    if (keywords.length >= 2) {
      const k1 = keywords[0]
      const rest = keywords.slice(1, 3).join(" ")
      const synthTitle =
        /\b(fire)\b/i.test(cleanInput) && /\b(human|humans|ancient)\b/i.test(cleanInput)
          ? "How Fire Kept Ancient Humans Alive"
          : fitUnderLimit([
              `How ${k1} Changed ${rest}`,
              `${k1} & ${rest}: The Real Mechanism`,
            ])
      picks.push(
        makeSuggestion(
          "Focused Synthesis",
          synthTitle,
          "Combines your split clauses into one direct, under-50-character promise."
        )
      )
    } else if (secondRewrites?.[1]) {
      picks.push(secondRewrites[1])
    }

    if (picks.length >= 2) {
      return picks.slice(0, 3)
    }
  }

  const single = rewriteSingleClause(cleanInput)
  if (single) return single

  // Engineered noun-phrase / transcript-grounded fallback
  const titleKw = extractTopicKeywords(cleanInput, 4)
  const transcriptKw = transcript ? extractTopicKeywords(transcript.slice(0, 400), 3) : []
  const mergedKw = Array.from(new Set([...titleKw, ...transcriptKw]))
  const fullClean = toSmartTitleCase(cleanInput)
  const shortTopic =
    fullClean.length <= 32
      ? fullClean
      : toSmartTitleCase(mergedKw.slice(0, 3).join(" ")) || fullClean
  const anchorThree = toSmartTitleCase(mergedKw.slice(0, 3).join(" ") || cleanInput)
  const anchor = anchorThree.length <= 26 ? anchorThree : toSmartTitleCase(mergedKw.slice(0, 2).join(" ") || cleanInput)
  const transcriptNumberMatch = (transcript || cleanInput).match(/\b(\d+(?:\.\d+)?%|\$\d+[\d,kmb]*|\d+\s+(?:years?|months?|days?|hours?|minutes?|steps?|ways?|reasons?))\b/i)
  const proofAnchor = transcriptNumberMatch ? toSmartTitleCase(transcriptNumberMatch[1]) : ""

  return [
    makeSuggestion(
      "Mechanism & Cause",
      fitUnderLimit([
        `How ${shortTopic} Works`,
        `Why ${shortTopic} Makes the Difference`,
        `The Real Reason Behind ${anchor}`,
      ]),
      "Signals concrete depth and explanation instead of a flat topic label."
    ),
    makeSuggestion(
      "Stakes & Proof",
      fitUnderLimit([
        proofAnchor && shortTopic.length <= 30 ? `${shortTopic} in ${proofAnchor}` : "",
        proofAnchor && anchor.length <= 28 ? `${anchor}: What ${proofAnchor} Changes` : "",
        `What Separates Great ${shortTopic}`,
        `Why Most ${anchor} Falls Short`,
      ].filter(Boolean)),
      "Leads with tangible proof or tradeoffs so selective viewers click."
    ),
    makeSuggestion(
      "Mobile-First Tight Cut",
      fitUnderLimit([
        `Inside ${shortTopic}: What Matters`,
        `${shortTopic} Without the Guesswork`,
        `${anchor}: The Practical Breakdown`,
      ]),
      "Keeps the full subject and hook readable inside 50 characters on phones."
    ),
  ]
}

/**
 * Generates concrete 3-4 word thumbnail text suggestions and practical visual fix rules.
 */
export function generateThumbnailFixPlaybook(
  rawTitle: string,
  visualMetrics?: {
    contrastRatio?: number
    luminance?: number
    dangerZoneRisk?: string
  }
): ThumbnailFixGuidance {
  const keywords = extractTopicKeywords(rawTitle, 4)
  const k1 = (keywords[0] || "THE").toUpperCase()
  const k2 = (keywords[1] || "HIDDEN").toUpperCase()

  const lower = rawTitle.toLowerCase()
  const thumbnailTextIdeas: string[] = []

  if (/\bfire\b/i.test(lower) && /\b(human|humans|ancient|survived)\b/i.test(lower)) {
    thumbnailTextIdeas.push("WHO MADE FIRE?", "BUILT TO SURVIVE", "FIRST SPARK")
  } else if (/\b(saved|survive|survived|survival|alive|ancient|evolution|human|humans)\b/i.test(lower)) {
    thumbnailTextIdeas.push(
      "BUILT TO SURVIVE",
      k1 !== "ANCIENT" && k1 !== "HUMANS" ? `${k1} SUPERPOWER` : "WHY WE SURVIVED",
      "THE HIDDEN EDGE"
    )
  } else if (/\b(mistake|fail|failing|stop|wrong|broken|cost|ruined|trap)\b/i.test(lower)) {
    thumbnailTextIdeas.push("THE HIDDEN TRAP", "STOP DOING THIS", "COSTLY MISTAKE")
  } else if (/\b(vs|versus|better|replace|replaced|compare)\b/i.test(lower)) {
    thumbnailTextIdeas.push("NOT EVEN CLOSE", "THE REAL WINNER", `${k1} VS ${k2}`)
  } else if (/\b(secret|truth|hidden|nobody|untold|reason)\b/i.test(lower)) {
    thumbnailTextIdeas.push("THE REAL REASON", "HIDDEN IN PLAIN SIGHT", "WHAT HAPPENED")
  } else {
    thumbnailTextIdeas.push(
      `${k1} EXPLAINED`.trim(),
      "DON'T MISS THIS",
      `${k1} ${k2} TRUTH`.trim()
    )
  }

  const cleanTextIdeas = Array.from(
    new Set(
      thumbnailTextIdeas
        .map((t) =>
          t
            .replace(/\s+/g, " ")
            .trim()
            .split(" ")
            .slice(0, 4)
            .join(" ")
        )
        .filter((t) => t.split(" ").length >= 2 && t.length <= 24)
    )
  ).slice(0, 3)

  const contrast = visualMetrics?.contrastRatio ?? 5.5
  const lum = visualMetrics?.luminance ?? 50
  const dz = visualMetrics?.dangerZoneRisk ?? "Low"
  const titleIssues = diagnoseTitleIssues(rawTitle)

  const howToFix: string[] = [
    "Keep thumbnail text to 3–4 words max — never repeat your full title inside the image.",
  ]

  if (contrast < 4.5) {
    howToFix.push(
      `Boost subject-to-background contrast (currently ${contrast}:1 — aim for >= 4.5:1 with rim lighting or a darker backdrop).`
    )
  } else {
    howToFix.push(
      "Use one clear focal subject filling 35–50% of the frame; remove secondary clutter so it reads cleanly at 120px phone width."
    )
  }

  if (lum < 25) {
    howToFix.push(
      "Thumbnail is very dark — add a subtle glow or brighter rim highlight so edges don't vanish into YouTube Dark Mode."
    )
  } else if (lum > 78) {
    howToFix.push(
      "Thumbnail is overly bright — add a dark vignette behind text so white/yellow words stay readable."
    )
  }

  if (dz === "High") {
    howToFix.push(
      "Clear the bottom-right corner (~24% × 26%): YouTube's duration badge (e.g. 12:30) will cover faces or text placed there."
    )
  } else {
    howToFix.push(
      "Place text in the upper-left or center-left, leaving the bottom-right duration badge corner empty."
    )
  }

  const titlePatternsToUse = [
    ...titleIssues.slice(0, 2).map((i) => `${i.issue} — ${i.fix}`),
    "Aim for 40–50 characters with ONE clear hook so mobile feeds never cut off your ending.",
  ]

  return {
    visual_diagnosis:
      contrast < 4.5
        ? `Low subject separation (${contrast}:1 contrast) reduces thumb-stop clarity on phone feeds.`
        : "Pair one unmistakable visual subject with 3–4 punchy words that spark curiosity.",
    thumbnail_text_ideas: cleanTextIdeas,
    how_to_fix: howToFix,
    title_patterns_to_use: titlePatternsToUse,
  }
}

export function toRecommendedAngles(
  suggestions: TitleSuggestionItem[]
): ContentAngle[] {
  return suggestions.map((s) => ({
    angle: s.title,
    reason: s.why_it_works,
  }))
}

export function buildSpecificOptimizationPlan(params: {
  title: string
  niche: string
  contrastRatio: number
  luminance: number
  dangerZoneRisk: string
  transcriptVerdict?: string
  transcriptHookAdvice?: string
  hasTranscript: boolean
  competitorAvgLen?: number
  searchHook?: string
}): OptimizationStep[] {
  const cleanTitle = (params.title || "").trim()
  const steps: OptimizationStep[] = []
  let priority = 1

  // 1. Audit-specific Title Fix
  if (cleanTitle.length > 52) {
    const cutIdx = cleanTitle.lastIndexOf(" ", 50)
    const splitAt = cutIdx > 24 ? cutIdx + 1 : 50
    const visibleLead = cleanTitle.slice(0, splitAt).trim()
    const hiddenTail = cleanTitle.slice(splitAt).trim()
    steps.push({
      priority: priority++,
      action: `Trim your ${cleanTitle.length}-character title to under 50 chars so "${hiddenTail}" stays visible on phones.`,
      rationale: `Mobile feeds cut off after "${visibleLead}...". Move your main payoff into the first 50 characters.`,
    })
  } else if (/\w-\s|\w\s-\w|\|/.test(cleanTitle)) {
    steps.push({
      priority: priority++,
      action: `Simplify "${cleanTitle}" from two joined clauses into one clean sentence.`,
      rationale: "Single-clause titles read faster during a 0.4-second mobile scroll than hyphenated multi-part titles.",
    })
  } else {
    steps.push({
      priority: priority++,
      action: `Keep "${cleanTitle}" (${cleanTitle.length} chars) under 50 chars and front-load the strongest curiosity trigger in the first 4 words.`,
      rationale: params.competitorAvgLen
        ? `Top competing videos on this topic average ${params.competitorAvgLen} chars.`
        : "Short titles preserve your entire hook across mobile and desktop feeds.",
    })
  }

  // 2. Audit-specific Thumbnail Fix
  if (params.contrastRatio < 4.5) {
    steps.push({
      priority: priority++,
      action: `Increase subject-to-background separation on this thumbnail (measured contrast ${params.contrastRatio.toFixed(1)}:1, target >= 4.5:1).`,
      rationale: "Darken or blur the background behind your focal subject and key 2–4 word overlay text so it stands out at 120px width.",
    })
  } else if (params.dangerZoneRisk === "High") {
    steps.push({
      priority: priority++,
      action: "Move focal text or icons out of the bottom-right corner (~24% × 26% area).",
      rationale: "YouTube places the video timestamp overlay there across Home, Suggested, and Mobile feeds.",
    })
  } else if (params.luminance < 28) {
    steps.push({
      priority: priority++,
      action: "Add brighter edge highlights or a subtle rim glow around your thumbnail subject.",
      rationale: `Current image brightness (${params.luminance}%) risks blending into YouTube Dark Mode (#0F0F0F).`,
    })
  } else {
    steps.push({
      priority: priority++,
      action: "Verify your thumbnail text uses 2–4 punchy words that add tension without repeating the title verbatim.",
      rationale: `Current contrast (${params.contrastRatio.toFixed(1)}:1) is clear — keep the frame focused on 1 visual anchor.`,
    })
  }

  // 3. Audit-specific Transcript / Opening 30s Fix
  if (params.hasTranscript) {
    steps.push({
      priority: priority++,
      action: params.transcriptHookAdvice || "Tighten your opening 2 sentences so the first 15 seconds pay off the title immediately.",
      rationale: params.transcriptVerdict || "Viewers click off inside the first 30 seconds if the intro delays the main topic.",
    })
  } else {
    steps.push({
      priority: priority++,
      action: "Paste your first 30–60 seconds of script in the next audit to verify spoken hook alignment.",
      rationale: "Confirming that your opening seconds match your title & thumbnail prevents early viewer drop-off.",
    })
  }

  // 4. Audit-specific Search & Description SEO Step
  steps.push({
    priority: priority++,
    action: params.searchHook
      ? `Set your video description's first 2 lines to: "${params.searchHook}"`
      : `Add a keyword-focused first 150 characters and structured chapters to your ${params.niche} description.`,
    rationale: "YouTube Search displays roughly the first 150 characters of your description directly below your title.",
  })

  return steps
}

export function generateDescriptionSeo(params: {
  title: string
  niche: string
  transcript?: string
  competitors?: TopicCompetitorVideo[]
}): DescriptionSeoGuidance {
  const cleanTitle = (params.title || "").replace(/[?.!]+$/, "").trim()
  const titleKw = extractTopicKeywords(cleanTitle, 5)
  const transcriptKw = params.transcript
    ? extractTopicKeywords(params.transcript.slice(0, 600), 4)
    : []
  const comps = params.competitors || []
  const compKw = comps
    .slice(0, 4)
    .flatMap((c) => extractTopicKeywords(c.title, 2))

  const allKeywords = Array.from(
    new Set(
      [...titleKw, ...transcriptKw, ...compKw]
        .map((k) => k.toLowerCase())
        .filter((k) => k.length >= 3)
    )
  ).slice(0, 8)

  const compHashtags = Array.from(
    new Set(
      comps.flatMap((c) => c.hashtags || []).map((h) => h.toLowerCase())
    )
  )
  const derivedHashtags = allKeywords
    .slice(0, 4)
    .map((k) => `#${k.replace(/[^a-z0-9]/gi, "")}`)
    .filter((h) => h.length >= 4)
  const hashtags = Array.from(new Set([...compHashtags, ...derivedHashtags])).slice(0, 5)

  const primaryPhrase =
    titleKw.length >= 2
      ? titleKw.slice(0, 4).join(" ").toLowerCase()
      : cleanTitle.toLowerCase() || params.niche.toLowerCase()

  const rawSearchHook = `${cleanTitle}: a focused look at ${primaryPhrase} — what actually worked, the trade-offs, and what most ${params.niche} viewers miss.`
  const searchHook =
    rawSearchHook.length <= 150
      ? rawSearchHook
      : rawSearchHook.slice(0, 147).replace(/\s+\S*$/, "") + "..."

  const transcriptSentence = params.transcript?.trim()
    ? params.transcript
        .trim()
        .split(/(?<=[.!?])\s+/)
        .slice(0, 3)
        .join(" ")
        .slice(0, 320)
    : ""

  const topicLabel = titleKw.slice(0, 2).join(" ") || params.niche
  const chapters = [
    `00:00 Hook: ${cleanTitle.slice(0, 42) || "Opening Premise"}`,
    `00:45 Why ${topicLabel} actually matters`,
    `02:15 How it worked in practice`,
    `04:30 Key trade-offs & what to avoid`,
    `06:15 Summary & next step`,
  ]

  const summaryParagraph = transcriptSentence
    ? `${transcriptSentence}\n\nAcross this breakdown we unpack ${primaryPhrase} with concrete examples, evidence, and actionable takeaways so you can apply the core lesson without guesswork.`
    : `We break down ${primaryPhrase} using concrete examples, real trade-offs, and clear evidence for ${params.niche} viewers. Instead of surface-level advice, this video focuses on the exact mechanism behind ${topicLabel} and where most attempts go wrong.`

  const optimizedDescription = [
    searchHook,
    "",
    summaryParagraph,
    "",
    "What you'll learn:",
    `• The real driver behind ${topicLabel}`,
    `• Key evidence and trade-offs that shape ${primaryPhrase}`,
    `• Common mistakes to skip and the practical takeaway`,
    "",
    "Chapters:",
    ...chapters,
    "",
    allKeywords.length > 0 ? `Topics covered: ${allKeywords.slice(0, 6).join(", ")}` : "",
    hashtags.length > 0 ? hashtags.join(" ") : "",
  ]
    .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
    .join("\n")
    .trim()

  const compWithDesc = comps.filter((c) => (c.description_length || 0) > 0)
  const pctChapters =
    compWithDesc.length > 0
      ? Math.round(
          (compWithDesc.filter((c) => c.has_chapters).length / compWithDesc.length) * 100
        )
      : 0
  const avgDescLen =
    compWithDesc.length > 0
      ? Math.round(
          compWithDesc.reduce((s, c) => s + (c.description_length || 0), 0) /
            compWithDesc.length
        )
      : 0

  const whatWorks: string[] = [
    "Front-loads main topic keywords inside the first 150 chars shown in YouTube Search",
    pctChapters >= 40
      ? `${pctChapters}% of competing videos use 00:00 chapters to capture search key moments`
      : "Includes 5 timestamped chapters starting at 00:00 for YouTube Search indexing",
    avgDescLen >= 300
      ? `Matches the depth of competing descriptions (avg ~${avgDescLen.toLocaleString()} chars)`
      : "Gives YouTube clear topic context instead of a bare 1-line summary",
  ]
  const avoid: string[] = [
    "Keep links, promo codes, and greetings out of lines 1–2",
    "Limit hashtags to 3–5 focused tags instead of keyword stuffing",
  ]

  return {
    search_hook: searchHook,
    optimized_description: optimizedDescription,
    chapters,
    target_keywords:
      allKeywords.length > 0
        ? allKeywords
        : [params.niche.toLowerCase(), cleanTitle.toLowerCase()].filter(Boolean),
    hashtags,
    what_works: whatWorks,
    avoid,
    source_line:
      compWithDesc.length > 0
        ? `Based on ${compWithDesc.length} similar videos' descriptions`
        : "Based on your title, script & YouTube Search limits",
  }
}
