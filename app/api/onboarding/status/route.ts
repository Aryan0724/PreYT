import { NextRequest, NextResponse } from "next/server"
import { getOnboardingState, updateOnboardingState, OnboardingState } from "@/lib/onboarding/store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function extractUserId(req: NextRequest): string {
  const userIdCookie = req.cookies.get("preyt_user_id")?.value
  if (userIdCookie && userIdCookie.startsWith("usr_")) {
    return userIdCookie
  }

  const token = req.cookies.get("preyt_token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/, "")
  if (token && (token.startsWith("preyt_tok_") || token.startsWith("preyt_g_"))) {
    const parts = token.split("_")
    if (parts.length >= 4) {
      return parts.slice(2, parts.length - 1).join("_")
    }
  }

  const sessionCookie = req.cookies.get("preyt_session_data")?.value
  if (sessionCookie) {
    try {
      const decoded = JSON.parse(Buffer.from(decodeURIComponent(sessionCookie), "base64").toString("utf-8"))
      if (decoded?.user?.id) return decoded.user.id
    } catch (_) {}
  }

  return "usr_default"
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("preyt_token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/, "")
    if (!token) {
      return NextResponse.json({ authenticated: false, onboarding: null }, { status: 401 })
    }

    const userId = extractUserId(req)
    const state = getOnboardingState(userId)

    return NextResponse.json({
      authenticated: true,
      onboarding: state
    })
  } catch (error: any) {
    console.error("[Onboarding Status Error]", error)
    return NextResponse.json({ error: "Failed to retrieve onboarding status" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("preyt_token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/, "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = extractUserId(req)
    const body = await req.json()
    const { action, step, objective, preferences } = body

    let updates: Partial<OnboardingState> = {}

    if (action === "skip") {
      updates = {
        onboarding_skipped: true,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString()
      }
    } else if (action === "step") {
      updates = {
        current_step: typeof step === "number" ? step : 1,
        selected_objective: objective || undefined
      }
    } else if (action === "complete") {
      updates = {
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
        personalizationCompleted: true,
        preferences: preferences || undefined
      }
    } else {
      updates = body
    }

    const updated = updateOnboardingState(userId, updates)
    return NextResponse.json({
      success: true,
      onboarding: updated
    })
  } catch (error: any) {
    console.error("[Onboarding Update Error]", error)
    return NextResponse.json({ error: "Failed to update onboarding state" }, { status: 500 })
  }
}
