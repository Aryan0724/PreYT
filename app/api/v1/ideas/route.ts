import { POST as ideasPost } from "@/app/api/creator/ideas/generate/route"
import {
  corsOptionsResponse,
  jsonWithCors,
  resolveApiCaller,
} from "@/lib/server/api-v1-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function POST(req: Request) {
  const caller = resolveApiCaller(req)
  const res = await ideasPost(req)
  const data = await res.json().catch(() => ({ error: "Idea generation failed" }))
  return jsonWithCors(
    { ...data, api_version: "v1", caller_auth: caller.authType },
    res.status
  )
}
