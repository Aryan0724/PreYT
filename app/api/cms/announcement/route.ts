import { NextResponse } from "next/server"
import { readCmsStore } from "@/lib/server/cms-store"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const store = readCmsStore()
    return NextResponse.json(
      { announcement: store.announcement },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    )
  } catch {
    return NextResponse.json({ announcement: null }, { status: 200 })
  }
}
