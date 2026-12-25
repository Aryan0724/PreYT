import { proxyAnalyzeRequest } from "@/lib/server/analyze-proxy"

export const runtime = "nodejs"

export async function POST(req: Request) {
  return proxyAnalyzeRequest(req, "metadata")
}
