import { NextResponse } from "next/server"
import { FREE } from "@/lib/plans"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "preyt-web",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      checks: {
        freeTierCredits: FREE.accountCreditsPerMonth,
        youtubeApiConfigured: Boolean(process.env.YOUTUBE_API_KEY?.trim()),
        razorpayConfigured: Boolean(
          process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
        ),
        geminiConfigured: Boolean(
          (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim()
        ),
      },
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  )
}
