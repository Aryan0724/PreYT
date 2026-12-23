import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { updateOnboardingState } from "@/lib/onboarding/store"
import { requireAuthSession } from "@/lib/server/token-crypto"
import { parseJsonBody } from "@/lib/server/validation"

export const runtime = "nodejs"

const preferencesSchema = z.object({
  creatorCategory: z.string().trim().max(80).optional(),
  primaryGoal: z.string().trim().max(80).optional(),
  publishingFrequency: z.string().trim().max(80).optional(),
})

export async function POST(req: NextRequest) {
  const session = requireAuthSession(req)
  if (!session.authenticated) {
    return session.response
  }

  const parsed = await parseJsonBody(req, preferencesSchema)
  if (!parsed.ok) return parsed.response

  try {
    const userId = session.userId
    const { creatorCategory, primaryGoal, publishingFrequency } = parsed.data

    const updated = updateOnboardingState(userId, {
      personalizationCompleted: true,
      completedAt: new Date().toISOString(),
      preferences: {
        creatorCategory: creatorCategory || "Technology",
        primaryGoal: primaryGoal || "Improve CTR",
        publishingFrequency: publishingFrequency || "Weekly"
      }
    })

    return NextResponse.json({
      success: true,
      onboarding: updated
    })
  } catch (error: unknown) {
    console.error("[Preferences Error]", error)
    return NextResponse.json({ error: "Failed to save personalization preferences" }, { status: 500 })
  }
}
