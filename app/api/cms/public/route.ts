import { NextResponse } from "next/server"
import { getPublicCmsPayload } from "@/lib/server/cms-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const data = getPublicCmsPayload()
    return NextResponse.json(
      { status: "success", data },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    )
  } catch (err: any) {
    return NextResponse.json(
      { status: "error", error: err?.message || "Unable to load public CMS configuration" },
      { status: 500 }
    )
  }
}
