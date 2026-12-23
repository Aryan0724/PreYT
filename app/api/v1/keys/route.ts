import { NextRequest } from "next/server"
import {
  corsOptionsResponse,
  createApiKey,
  jsonWithCors,
  listApiKeysForUser,
  resolveApiCaller,
  revokeApiKey,
} from "@/lib/server/api-v1-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function GET(req: NextRequest) {
  const caller = resolveApiCaller(req)
  if (!caller.authenticated) {
    return jsonWithCors(
      { error: "Authentication required to list API keys." },
      401
    )
  }

  const keys = listApiKeysForUser(caller.userId).map((k) => ({
    id: k.id,
    name: k.name,
    prefix: k.prefix,
    created_at: k.created_at,
    last_used_at: k.last_used_at || null,
  }))

  return jsonWithCors({ status: "success", keys })
}

export async function POST(req: NextRequest) {
  const caller = resolveApiCaller(req)
  if (!caller.authenticated) {
    return jsonWithCors(
      { error: "Sign in to PreYT first to generate an API key." },
      401
    )
  }

  const body = await req.json().catch(() => ({}))
  const name = String(body.name || "Agent & Pipeline Key").slice(0, 60)
  const { rawKey, record } = createApiKey(caller.userId, name)

  return jsonWithCors(
    {
      status: "success",
      api_key: rawKey,
      record: {
        id: record.id,
        name: record.name,
        prefix: record.prefix,
        created_at: record.created_at,
      },
    },
    201
  )
}

export async function DELETE(req: NextRequest) {
  const caller = resolveApiCaller(req)
  if (!caller.authenticated) {
    return jsonWithCors({ error: "Authentication required." }, 401)
  }

  const { searchParams } = new URL(req.url)
  const keyId = searchParams.get("id") || ""
  if (!keyId) {
    return jsonWithCors({ error: "Missing key id" }, 400)
  }

  const revoked = revokeApiKey(caller.userId, keyId)
  return jsonWithCors({ status: revoked ? "revoked" : "not_found" }, revoked ? 200 : 404)
}
