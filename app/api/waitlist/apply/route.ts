import { NextResponse } from "next/server"
import { z } from "zod"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { parseJsonBody } from "@/lib/server/validation"

const waitlistSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email is required."),
  youtubeChannel: z.string().trim().min(1, "YouTube channel is required.").max(160),
  niche: z.string().trim().max(80).optional(),
  country: z.string().trim().max(80).optional(),
  subscriberCount: z.union([z.string(), z.number()]).optional(),
  whyJoin: z.string().trim().min(1, "Please tell us why you're joining.").max(1500),
  consentPublicShowcase: z.boolean().optional(),
})

export async function POST(req: Request) {
  const parsed = await parseJsonBody(req, waitlistSchema)
  if (!parsed.ok) return parsed.response

  try {
    const backendUrl = getBackendBaseUrl()
    const {
      fullName,
      email,
      youtubeChannel,
      niche,
      country,
      subscriberCount,
      whyJoin,
      consentPublicShowcase,
    } = parsed.data

    const payload = {
      full_name: fullName.trim(),
      email: email.toLowerCase().trim(),
      youtube_channel: youtubeChannel.trim(),
      niche: niche || "Other",
      country: country?.trim() || "Unknown",
      subscriber_count: String(subscriberCount || "0"),
      why_join: whyJoin.trim(),
      consent_public_showcase: Boolean(consentPublicShowcase)
    }

    const response = await fetch(`${backendUrl}/waitlist`, {
      method: "POST",
      headers: getBackendHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}))
      throw new Error(errData.detail || "Failed to submit waitlist application")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (err: any) {
    console.error("Waitlist Apply API Error:", err)
    return NextResponse.json({ error: err.message || "Unexpected server error." }, { status: 500 })
  }
}
