import { NextResponse } from "next/server"
import { z } from "zod"

export async function parseJsonBody<T extends z.ZodTypeAny>(
  req: Request,
  schema: T
): Promise<
  | { ok: true; data: z.infer<T> }
  | { ok: false; response: NextResponse }
> {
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
