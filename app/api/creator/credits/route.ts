import { NextResponse } from "next/server"
import { FREE } from "@/lib/plans"
import { CREDIT_COSTS, getCreditSnapshot, resolveRequestUser } from "@/lib/server/credits"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const user = await resolveRequestUser(req)
  const geminiConfigured = Boolean(
    (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim()
  )

  if (!user) {
    return NextResponse.json({
      authenticated: false,
      credits: null,
      costs: CREDIT_COSTS,
      guest_defaults: {
        no_login_checks: FREE.noLoginChecks,
        monthly_free_credits: FREE.accountCreditsPerMonth,
      },
      ai_status: {
        gemini_configured: geminiConfigured,
      },
    })
  }

  const snapshot = getCreditSnapshot(user)
  return NextResponse.json({
    authenticated: true,
    credits: snapshot,
    costs: CREDIT_COSTS,
    tracked_competitors_count: (user.tracked_competitors || []).length,
    ai_status: {
      gemini_configured: geminiConfigured,
    },
  })
}
