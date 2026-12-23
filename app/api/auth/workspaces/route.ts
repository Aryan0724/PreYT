import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { requireAuthSession } from "@/lib/server/token-crypto"
import { parseJsonBody } from "@/lib/server/validation"

const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, "Workspace name is required").max(100),
})

export async function GET(req: NextRequest) {
  const session = requireAuthSession(req)
  if (!session.authenticated) return session.response

  try {
    const backendUrl = getBackendBaseUrl()
    const authHeader = req.headers.get("authorization")
    const response = await fetch(`${backendUrl}/workspaces`, {
      method: "GET",
      headers: getBackendHeaders(authHeader ? { Authorization: authHeader } : {})
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch workspaces"
    return NextResponse.json({ detail: msg }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = requireAuthSession(req)
  if (!session.authenticated) return session.response

  const parsed = await parseJsonBody(req, createWorkspaceSchema)
  if (!parsed.ok) return parsed.response

  try {
    const backendUrl = getBackendBaseUrl()
    const authHeader = req.headers.get("authorization")
    const response = await fetch(`${backendUrl}/workspaces`, {
      method: "POST",
      headers: getBackendHeaders({
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {})
      }),
      body: JSON.stringify(parsed.data)
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create workspace"
    return NextResponse.json({ detail: msg }, { status: 500 })
  }
}
