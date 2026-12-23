import { NextRequest } from "next/server"
import { z } from "zod"
import {
  corsOptionsResponse,
  createApiKey,
  jsonWithCors,
  listApiKeysForUser,
  resolveApiCaller,
  revokeApiKey,
} from "@/lib/server/api-v1-auth"
import { parseJsonBody } from "@/lib/server/validation"

const createKeySchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
})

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

  const parsed = await parseJsonBody(req, createKeySchema)
  if (!parsed.ok) {
    const errBody = await parsed.response.json().catch(() => ({ error: "Invalid request payload" }))
    return jsonWithCors(errBody, 400)
  }
  const name = parsed.data.name || "Agent & Pipeline Key"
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
