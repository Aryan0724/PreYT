import crypto from "crypto"
import fs from "fs"
import os from "os"
import path from "path"
import { NextResponse } from "next/server"
import {
  CREDIT_COSTS,
  CREDIT_COST_ITEMS,
  TIER_ENTITLEMENTS,
  type CreditAction,
} from "@/lib/credit-costs"
import { FREE } from "@/lib/plans"
import { resolveApiCaller } from "@/lib/server/api-v1-auth"
import {
  extractAuthenticatedUserId,
  extractCookieToken,
  isTokenRevoked,
  verifyJwt,
} from "@/lib/server/token-crypto"
import {
  findRegisteredUser,
  recordUserSignup,
  updateRegisteredUser,
  type PlanTier,
  type RegisteredUserRecord,
} from "@/lib/server/user-store"

export { CREDIT_COSTS, CREDIT_COST_ITEMS, type CreditAction }

export interface PlanEntitlements {
  tier: PlanTier
  displayName: string
  monthlyCredits: number
  maxChannels: number
  maxCompetitors: number
  historyDays: number | null
}

export function getPlanEntitlements(tier?: string | null): PlanEntitlements {
  const normalized = (tier || "free").toLowerCase().trim()
  if (normalized === "pro_max" || normalized === "agency") {
    return {
      tier: normalized === "agency" ? "agency" : "pro_max",
      displayName: TIER_ENTITLEMENTS.pro_max.displayName,
      monthlyCredits: TIER_ENTITLEMENTS.pro_max.monthlyCredits,
      maxChannels: TIER_ENTITLEMENTS.pro_max.maxChannels,
      maxCompetitors: TIER_ENTITLEMENTS.pro_max.maxCompetitors,
      historyDays: TIER_ENTITLEMENTS.pro_max.historyDays,
    }
  }
  if (normalized === "pro") {
    return {
      tier: "pro",
      displayName: TIER_ENTITLEMENTS.pro.displayName,
      monthlyCredits: TIER_ENTITLEMENTS.pro.monthlyCredits,
      maxChannels: TIER_ENTITLEMENTS.pro.maxChannels,
      maxCompetitors: TIER_ENTITLEMENTS.pro.maxCompetitors,
      historyDays: TIER_ENTITLEMENTS.pro.historyDays,
    }
  }
  return {
    tier: "free",
    displayName: TIER_ENTITLEMENTS.free.displayName,
    monthlyCredits: TIER_ENTITLEMENTS.free.monthlyCredits,
    maxChannels: TIER_ENTITLEMENTS.free.maxChannels,
    maxCompetitors: TIER_ENTITLEMENTS.free.maxCompetitors,
    historyDays: TIER_ENTITLEMENTS.free.historyDays,
  }
}

export interface CreditBalanceSnapshot {
  user_id?: string
  email?: string
  plan_tier: PlanTier
  plan_name: string
  sub_credits: number
  purchased_credits: number
  total_credits: number
  monthly_allowance: number
  max_channels: number
  max_competitors: number
  history_days: number | null
  cycle_month: string
}

export type ConsumeCreditsOutcome =
  | {
      ok: true
      isGuest: boolean
      chargedCredits: number
      balance: CreditBalanceSnapshot | null
      guestRemaining?: number
    }
  | {
      ok: false
      status: 402
      code: "INSUFFICIENT_CREDITS" | "GUEST_LIMIT_REACHED"
      error: string
      requiredCredits: number
      balance: CreditBalanceSnapshot | null
    }

function currentMonthKey(): string {
  return new Date().toISOString().slice(0, 7)
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {}
  if (!cookieHeader) return out
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=")
    if (idx <= 0) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (k) out[k] = v
  }
  return out
}

export function getCreditSnapshot(user: RegisteredUserRecord): CreditBalanceSnapshot {
  const cycle = currentMonthKey()
  const subStatus = user.subscription_status || "active"
  const effectiveTier =
    subStatus === "past_due" || subStatus === "canceled" ? "free" : user.plan_tier
  const ent = getPlanEntitlements(effectiveTier)
  let subCredits =
    typeof user.sub_credits === "number" ? user.sub_credits : ent.monthlyCredits
  const purchasedCredits =
    typeof user.purchased_credits === "number" ? user.purchased_credits : 0

  if (subStatus === "past_due" || subStatus === "canceled") {
    subCredits = Math.min(subCredits, FREE.accountCreditsPerMonth)
  }

  if (user.credits_cycle_month !== cycle) {
    subCredits = ent.monthlyCredits
    updateRegisteredUser(user.email || user.id, {
      sub_credits: subCredits,
      credits_cycle_month: cycle,
    })
  }

  return {
    user_id: user.id,
    email: user.email,
    plan_tier: ent.tier,
    plan_name: ent.displayName,
    sub_credits: Math.max(0, subCredits),
    purchased_credits: Math.max(0, purchasedCredits),
    total_credits: Math.max(0, subCredits) + Math.max(0, purchasedCredits),
    monthly_allowance: ent.monthlyCredits,
    max_channels: ent.maxChannels,
    max_competitors: ent.maxCompetitors,
    history_days: ent.historyDays,
    cycle_month: cycle,
  }
}

export async function resolveRequestUser(
  req: Request
): Promise<RegisteredUserRecord | null> {
  const authHeader = req.headers.get("authorization") || ""
  const xApiKey = (req.headers.get("x-api-key") || "").trim()
  const rawBearer = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : ""
  const bearerToken =
    rawBearer &&
    rawBearer !== "cookie_session" &&
    rawBearer !== "undefined" &&
    rawBearer !== "null"
      ? rawBearer
      : ""

  // 1. Resolve API key callers (pk_live_*) cleanly so /api/v1 & MCP deduct from owner credits
  if (xApiKey.startsWith("pk_live_") || bearerToken.startsWith("pk_live_")) {
    const caller = resolveApiCaller(req)
    if (caller.authenticated && caller.authType === "api_key" && caller.userId && caller.userId !== "master_pipeline") {
      const existing = findRegisteredUser(caller.userId)
      if (existing) return existing
      return recordUserSignup({
        id: caller.userId,
        email: `${caller.userId}@creator.preyt.local`,
        auth_provider: "api_key",
      })
    }
    return null
  }

  const cookies = parseCookies(req.headers.get("cookie"))
  const cookieToken = extractCookieToken(req, "preyt_token")
  const sessionCookie = cookies["preyt_session_data"] || null

  if (bearerToken && isTokenRevoked(bearerToken)) {
    return null
  }

  let activeToken = bearerToken || cookieToken
  let verifiedId = activeToken ? extractAuthenticatedUserId(activeToken, null) : null

  // Fallback to valid preyt_token cookie if Bearer held a stale/external token
  if (!verifiedId && cookieToken && cookieToken !== activeToken && !isTokenRevoked(cookieToken)) {
    const cookieUid = extractAuthenticatedUserId(cookieToken, null)
    if (cookieUid) {
      activeToken = cookieToken
      verifiedId = cookieUid
    }
  }

  // Fail closed when a token was provided without a valid verified user ID
  if (activeToken) {
    if (!verifiedId) return null
    let tokenEmail: string | null = null
    if (activeToken.split(".").length === 3) {
      const verified = verifyJwt(activeToken)
      if (!verified.valid || !verified.payload) return null
      if (verified.payload.email) tokenEmail = String(verified.payload.email)
    }
    const existing =
      (tokenEmail ? findRegisteredUser(tokenEmail) : null) ||
      findRegisteredUser(verifiedId)
    if (existing) return existing
    return recordUserSignup({
      id: verifiedId,
      email: tokenEmail || `${verifiedId}@creator.preyt.local`,
      auth_provider: "session",
    })
  }

  let userId: string | null = extractAuthenticatedUserId(null, sessionCookie)
  let emailHint: string | null = null

  if (!userId && sessionCookie) {
    try {
      const decoded = JSON.parse(
        Buffer.from(decodeURIComponent(sessionCookie), "base64").toString("utf-8")
      )
      if (decoded?.user?.id) userId = String(decoded.user.id)
      if (decoded?.user?.email) emailHint = String(decoded.user.email)
    } catch (err) {
      console.warn("[Credits] Invalid session cookie payload:", err instanceof Error ? err.message : err)
    }
  }

  if (!userId && !emailHint) return null

  const existing =
    (emailHint ? findRegisteredUser(emailHint) : null) ||
    (userId ? findRegisteredUser(userId) : null)

  if (existing) {
    return existing
  }

  // Materialize legitimate authenticated user as Free plan if store missed initial record
  if (emailHint || userId) {
    return recordUserSignup({
      id: userId || undefined,
      email: emailHint || `${userId}@creator.preyt.local`,
      auth_provider: "session",
    })
  }

  return null
}

// Guest anonymous run tracker (3 free checks per action per IP per day)
const GUEST_FILE = path.join(os.tmpdir(), "preyt_guest_runs.json")
let guestMemory: Record<string, { day: string; count: number }> = {}

function loadGuestStore(): Record<string, { day: string; count: number }> {
  try {
    if (fs.existsSync(GUEST_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(GUEST_FILE, "utf-8"))
      if (parsed && typeof parsed === "object") {
        guestMemory = parsed
      }
    }
  } catch (err) {
    console.warn("[Credits] Guest store read note:", err instanceof Error ? err.message : err)
  }
  return guestMemory
}

function saveGuestStore(data: Record<string, { day: string; count: number }>) {
  guestMemory = data
  try {
    fs.writeFileSync(GUEST_FILE, JSON.stringify(data), "utf-8")
  } catch (err) {
    console.warn("[Credits] Guest store write note:", err instanceof Error ? err.message : err)
  }
}

function getClientIpHash(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
  const real = req.headers.get("x-real-ip")?.trim()
  const raw = fwd || real || "local"
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16)
}

export function isMasterPipelineRequest(req: Request): boolean {
  const masterKey = process.env.PREYT_MASTER_API_KEY?.trim()
  if (!masterKey) return false
  const candidate = (req.headers.get("x-api-key") || "").trim()
  return Boolean(candidate && candidate === masterKey)
}

export async function consumeCreditsForRequest(
  req: Request,
  action: CreditAction,
  options: {
    allowGuest?: boolean
    enforceGuestLimit?: boolean
  } = {}
): Promise<ConsumeCreditsOutcome> {
  const cost: number = CREDIT_COSTS[action]
  const user = await resolveRequestUser(req)

  if (user) {
    const snap = getCreditSnapshot(user)
    if (snap.total_credits < cost) {
      return {
        ok: false,
        status: 402,
        code: "INSUFFICIENT_CREDITS",
        error: `Not enough PreYT Credits (${snap.total_credits} PC left, this requires ${cost} PC). Upgrade to Pro for 2,000 PC/month or add a top-up pack.`,
        requiredCredits: cost,
        balance: snap,
      }
    }

    let nextSub = snap.sub_credits
    let nextPurchased = snap.purchased_credits
    let remainingToCharge: number = cost

    if (nextSub >= remainingToCharge) {
      nextSub -= remainingToCharge
      remainingToCharge = 0
    } else {
      remainingToCharge -= nextSub
      nextSub = 0
      nextPurchased = Math.max(0, nextPurchased - remainingToCharge)
    }

    updateRegisteredUser(user.email || user.id, {
      sub_credits: nextSub,
      purchased_credits: nextPurchased,
      credits_cycle_month: snap.cycle_month,
    })

    return {
      ok: true,
      isGuest: false,
      chargedCredits: cost,
      balance: {
        ...snap,
        sub_credits: nextSub,
        purchased_credits: nextPurchased,
        total_credits: nextSub + nextPurchased,
      },
    }
  }

  // Unauthenticated visitor handling
  if (options.enforceGuestLimit) {
    const day = new Date().toISOString().slice(0, 10)
    const key = `${getClientIpHash(req)}::${action}`
    const store = loadGuestStore()
    const entry = store[key] && store[key].day === day ? store[key] : { day, count: 0 }

    if (entry.count >= FREE.noLoginChecks) {
      return {
        ok: false,
        status: 402,
        code: "GUEST_LIMIT_REACHED",
        error: `You used all ${FREE.noLoginChecks} free checks without an account. Create a free account for ${FREE.accountCreditsPerMonth} monthly PreYT Credits.`,
        requiredCredits: cost,
        balance: null,
      }
    }

    store[key] = { day, count: entry.count + 1 }
    saveGuestStore(store)

    return {
      ok: true,
      isGuest: true,
      chargedCredits: 0,
      balance: null,
      guestRemaining: Math.max(0, FREE.noLoginChecks - (entry.count + 1)),
    }
  }

  if (options.allowGuest !== false) {
    return {
      ok: true,
      isGuest: true,
      chargedCredits: 0,
      balance: null,
    }
  }

  return {
    ok: false,
    status: 402,
    code: "GUEST_LIMIT_REACHED",
    error: `Sign in free to unlock ${FREE.accountCreditsPerMonth} monthly PreYT Credits.`,
    requiredCredits: cost,
    balance: null,
  }
}

export function creditErrorResponse(outcome: Extract<ConsumeCreditsOutcome, { ok: false }>) {
  return NextResponse.json(
    {
      error: outcome.error,
      detail: outcome.error,
      code: outcome.code,
      required_credits: outcome.requiredCredits,
      available_credits: outcome.balance?.total_credits ?? 0,
      balance: outcome.balance,
      upgrade_url: "/dashboard/billing",
    },
    { status: 402 }
  )
}
