import { NextResponse } from "next/server"
import { z } from "zod"

const SIGNATURE_HEADER_NAMES = [
  "x-razorpay-signature",
  "stripe-signature",
  "x-webhook-signature",
  "x-hub-signature",
  "x-hub-signature-256",
  "svix-signature",
  "x-signature",
  "webhook-signature",
] as const

export function rejectUntrustedWebhookSignature(
  req: Request,
  body?: unknown
): NextResponse | null {
  const hasSigHeader = SIGNATURE_HEADER_NAMES.some((h) =>
    Boolean(req.headers.get(h)?.trim())
  )
  const rec =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null
  const hasWebhookBodySig = Boolean(
    rec &&
      (typeof rec.razorpay_signature === "string" ||
        typeof rec.stripe_signature === "string" ||
        typeof rec.webhook_signature === "string" ||
        (typeof rec.signature === "string" &&
          ("event" in rec || "payload" in rec || "data" in rec)))
  )
  if (hasSigHeader || hasWebhookBodySig) {
    return NextResponse.json(
      { error: "Invalid or unsupported webhook signature." },
      { status: 401 }
    )
  }
  return null
}

export async function parseJsonBody<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
  options?: { allowWebhookSignature?: boolean }
): Promise<
  | { ok: true; data: z.infer<T> }
  | { ok: false; response: NextResponse }
> {
  if (!options?.allowWebhookSignature) {
    const sigRejection = rejectUntrustedWebhookSignature(req)
    if (sigRejection) {
      return { ok: false, response: sigRejection }
    }
  }

  let raw: unknown
  try {
    raw = await req.json()
  } catch (err) {
    console.warn("[Validation] Malformed JSON request:", err instanceof Error ? err.message : err)
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON request payload." },
        { status: 400 }
      ),
    }
  }

  if (!options?.allowWebhookSignature) {
    const bodySigRejection = rejectUntrustedWebhookSignature(req, raw)
    if (bodySigRejection) {
      return { ok: false, response: bodySigRejection }
    }
  }

  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    const message = firstIssue?.message || "Invalid request payload."
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: message,
          details: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      ),
    }
  }

  return { ok: true, data: parsed.data }
}

export function safeCookieOptions(maxAgeSeconds?: number) {
  return {
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    ...(typeof maxAgeSeconds === "number" ? { maxAge: maxAgeSeconds } : {}),
  }
}

export function safeRelativeRedirect(
  target: unknown,
  fallback = "/dashboard"
): string {
  if (typeof target !== "string") return fallback
  const trimmed = target.trim()
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !/^\/[\\]/.test(trimmed) &&
    !/[\r\n]/.test(trimmed)
  ) {
    return trimmed
  }
  return fallback
}

interface RateBucket {
  count: number
  resetAt: number
}

const globalForRates = globalThis as unknown as {
  preytRateBuckets?: Map<string, RateBucket>
}
const rateBuckets =
  globalForRates.preytRateBuckets || new Map<string, RateBucket>()
if (process.env.NODE_ENV !== "production") {
  globalForRates.preytRateBuckets = rateBuckets
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const now = Date.now()
  const existing = rateBuckets.get(key)
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs })
    return {
      allowed: true,
      retryAfterSec: Math.ceil(windowMs / 1000),
      remaining: Math.max(0, maxRequests - 1),
    }
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      remaining: 0,
    }
  }

  existing.count += 1
  return {
    allowed: true,
    retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
    remaining: Math.max(0, maxRequests - existing.count),
  }
}

export function resetRateLimit(key: string): void {
  rateBuckets.delete(key)
}

export function getClientIpAddress(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "127.0.0.1"
  )
}
