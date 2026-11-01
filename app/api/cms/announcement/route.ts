import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 60

const CMS_STORAGE_FILE = path.join(process.cwd(), "backend", "storage", "cms_data.json")

export async function GET() {
  try {
    if (fs.existsSync(CMS_STORAGE_FILE)) {
      const raw = fs.readFileSync(CMS_STORAGE_FILE, "utf-8")
      const parsed = JSON.parse(raw)
      if (parsed.announcement) {
        return NextResponse.json(parsed.announcement)
      }
    }
  } catch {}

  return NextResponse.json({
    badge: "NEW",
    message: "1-Click Mobile Feed Safe Zone Simulator is live! Test your packaging before filming.",
    linkUrl: "/tools/youtube-feed-preview",
    variant: "gradient-red",
    isActive: true
  })
}
