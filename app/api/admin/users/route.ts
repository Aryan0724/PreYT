import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAdminSession } from "@/lib/server/admin-auth"
import { parseJsonBody } from "@/lib/server/validation"
import {
  deleteRegisteredUser,
  getAllRegisteredUsers,
  updateRegisteredUser,
  type PlanTier,
} from "@/lib/server/user-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const patchUserSchema = z.object({
  email: z.string().trim().optional(),
  id: z.string().trim().optional(),
  plan_tier: z.enum(["free", "pro", "pro_max", "agency"]).optional(),
  is_verified: z.boolean().optional(),
  admin_notes: z.string().max(1000).optional(),
  full_name: z.string().trim().min(1).max(120).optional(),
})

export async function GET(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const users = getAllRegisteredUsers()
  return NextResponse.json({ status: "success", users, total: users.length })
}

export async function PATCH(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  const parsed = await parseJsonBody(req, patchUserSchema)
  if (!parsed.ok) return parsed.response

  try {
    const body = parsed.data
    const target = body.email || body.id
    if (!target) {
      return NextResponse.json({ error: "User id or email is required" }, { status: 400 })
    }

    const updated = updateRegisteredUser(String(target), {
      plan_tier: body.plan_tier as PlanTier | undefined,
      is_verified: body.is_verified,
      admin_notes: body.admin_notes,
      full_name: body.full_name,
    })

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      status: "success",
      message: `Updated ${updated.email}`,
      user: updated,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update user"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const adminAuth = requireAdminSession(req)
  if (!adminAuth.authorized) {
    return adminAuth.response
  }

  try {
    const { searchParams } = new URL(req.url)
    const target = searchParams.get("email") || searchParams.get("id")
    if (!target) {
      return NextResponse.json({ error: "User id or email parameter is required" }, { status: 400 })
    }

    const deleted = deleteRegisteredUser(target)
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      status: "success",
      message: `Deleted user ${target}`,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to delete user" }, { status: 500 })
  }
}
