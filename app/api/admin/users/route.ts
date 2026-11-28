import { NextRequest, NextResponse } from "next/server"
import { isAuthorizedAdmin } from "@/app/api/admin/auth/route"
import {
  deleteRegisteredUser,
  getAllRegisteredUsers,
  updateRegisteredUser,
} from "@/lib/server/user-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 })
  }

  const users = getAllRegisteredUsers()
  return NextResponse.json({ status: "success", users, total: users.length })
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const target = body?.email || body?.id
    if (!target) {
      return NextResponse.json({ error: "User id or email is required" }, { status: 400 })
    }

    const updated = updateRegisteredUser(String(target), {
      plan_tier: body.plan_tier,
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
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to update user" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 })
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
