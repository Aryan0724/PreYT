import { getAuthHeaders } from "@/lib/api/auth"
import { notifyCreditsUpdated } from "@/lib/api/credits-client"

export interface IdeaOutput {
  idea_id: string
  topic: string
  angle: string
  title_concept: string
  format: string
  audience: string
  hook: string
  why_now: string
  evidence: string
  difficulty?: string
}

export interface ReferenceVideoItem {
  video_id: string
  title: string
  channel_name: string
  video_views: number
  channel_avg_views: number
  performance_ratio: number
  performance_status: "good" | "average" | "bad"
  how_or_why: string
  thumbnail_url: string
  youtube_url: string
  published_at: string
}

export interface IdeaGenerationResponse {
  topic: string
  classification: string
  captured_at: string
  generation_source?: string
  ideas: IdeaOutput[]
  reference_videos?: ReferenceVideoItem[]
}

export async function generateIdeas(
  topic: string,
  region: string = "US"
): Promise<IdeaGenerationResponse> {
  const res = await fetch("/api/creator/ideas/generate", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ topic, region }),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error.error || "Failed to generate title ideas")
  }

  const data = await res.json()
  if (data?._credits) {
    notifyCreditsUpdated(data._credits)
  }
  return data
}
