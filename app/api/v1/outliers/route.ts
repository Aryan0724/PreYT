import { NextRequest } from "next/server"
import { GET as outlierGet } from "@/app/api/creator/outlier/route"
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
  const sanitizedUrl = new URL(request.url)
  sanitizedUrl.searchParams.delete("passive")
  const forwarded = new NextRequest(sanitizedUrl.toString(), { headers: request.headers })
  const res = await outlierGet(forwarded)
  const data = await res.json().catch(() => ({ error: "Outlier lookup failed" }))
  return jsonWithCors(
    { ...data, api_version: "v1", caller_auth: caller.authType },
    res.status
  )
}
