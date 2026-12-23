import { NextRequest } from "next/server"
import { GET as feedSimGet } from "@/app/api/creator/feed-sim/route"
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

export async function GET(request: NextRequest) {
  const caller = resolveApiCaller(request)
  const res = await feedSimGet(request)
  const data = await res.json().catch(() => ({ error: "Feed simulation failed" }))
  return jsonWithCors(
    { ...data, api_version: "v1", caller_auth: caller.authType },
    res.status
  )
}
