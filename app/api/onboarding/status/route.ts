import { NextRequest, NextResponse } from "next/server"
import { getOnboardingState, updateOnboardingState, OnboardingState } from "@/lib/onboarding/store"
import { extractAuthenticatedUserId } from "@/lib/server/token-crypto"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function extractUserId(req: NextRequest): string {
  const token = req.cookies.get("preyt_token")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/, "")
  const sessionData = req.cookies.get("preyt_session_data")?.value
  const explicitUserId = req.cookies.get("preyt_user_id")?.value

  const authenticatedId = extractAuthenticatedUserId(token, sessionData)
  if (authenticatedId) return authenticatedId

  if (explicitUserId && explicitUserId.startsWith("usr_")) {
    return explicitUserId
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
    const doneCookie = req.cookies.get("preyt_onboarding_done")?.value === "1"

    const effectiveState: OnboardingState = doneCookie
      ? {
          ...state,
          onboarding_completed: state.onboarding_completed || true,
          onboarding_skipped: true,
        }
      : state

    return NextResponse.json({
      authenticated: true,
      onboarding: effectiveState,
      state: effectiveState,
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
    const { action, step, preferences } = body
    const objective = body.objective || body.selected_objective

    let updates: Partial<OnboardingState> = {}

    if (action === "skip") {
      updates = {
        onboarding_skipped: true,
        onboarding_completed: false,
        onboarding_completed_at: null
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
    const res = NextResponse.json({
      success: true,
      onboarding: updated,
      state: updated
    })
    if (action === "skip" || action === "complete") {
      res.cookies.set("preyt_onboarding_done", "1", {
        path: "/",
        maxAge: 31536000,
        sameSite: "lax",
      })
    }
    return res
  } catch (error: any) {
    console.error("[Onboarding Update Error]", error)
    return NextResponse.json({ error: "Failed to update onboarding state" }, { status: 500 })
  }
}
