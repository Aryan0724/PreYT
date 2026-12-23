import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { POST as v1AnalyzePost } from "@/app/api/v1/analyze/route"
import { GET as feedSimGet } from "@/app/api/creator/feed-sim/route"
import { GET as outlierGet } from "@/app/api/creator/outlier/route"
import { POST as ideasPost } from "@/app/api/creator/ideas/generate/route"
import { GET as topicGet } from "@/app/api/creator/topic/route"
import { API_CORS_HEADERS, corsOptionsResponse, resolveApiCaller } from "@/lib/server/api-v1-auth"
import { PostHogMCP, PostHogMCPAnalyticsProperty } from "@posthog/mcp"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

const MCP_SERVER_NAME = "preyt-mcp"
const MCP_SERVER_VERSION = "1.0.0"

// This route implements JSON-RPC directly, so there is no MCP SDK Server to wrap.
// PostHogMCP is the custom-dispatcher path: capture the $mcp_* events ourselves.
// Reuse one client across warm invocations and flush before each one ends.
const posthogToken = (
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
  process.env.NEXT_PUBLIC_POSTHOG_KEY ||
  ""
).trim()
const mcpPosthog = posthogToken
  ? new PostHogMCP(posthogToken, {
      host: (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").trim(),
    })
  : null

const MCP_TOOLS = [
  {
    name: "preyt_analyze_packaging",
    description:
      "Audit a YouTube video title and optional thumbnail (URL or base64). Returns packaging score, #1 bottleneck, 3 natural mobile-safe title alternatives (<= 54 chars), 3-4 word thumbnail text ideas, and concrete visual fix steps.",
    inputSchema: {
      type: "object",
      required: ["title"],
      properties: {
        title: { type: "string", description: "Working YouTube video title" },
        niche: { type: "string", description: "Channel niche or category", default: "General" },
        region: { type: "string", description: "2-letter region code", default: "US" },
        thumbnail_url: { type: "string", description: "Optional public URL of thumbnail image" },
        thumbnail_base64: { type: "string", description: "Optional base64 or data URI of thumbnail" },
        transcript: { type: "string", description: "Optional first 30-60s spoken script" },
      },
    },
  },
  {
    name: "preyt_simulate_feed",
    description:
      "Simulate a realistic, channel-diverse YouTube Home/Search feed around a candidate video title and niche to test thumb-stop competitiveness and mobile title cutoff.",
    inputSchema: {
      type: "object",
      required: ["title"],
      properties: {
        title: { type: "string", description: "Candidate video title" },
        niche: { type: "string", default: "General" },
        region: { type: "string", default: "US" },
        limit: { type: "integer", default: 8 },
      },
    },
  },
  {
    name: "preyt_find_outliers",
    description:
      "Find real YouTube breakout outlier videos (high views relative to channel average) across diverse creators for a niche or topic.",
    inputSchema: {
      type: "object",
      required: ["niche"],
      properties: {
        niche: { type: "string", description: "Niche or topic query" },
        limit: { type: "integer", default: 8 },
        min_ratio: { type: "number", default: 2.0 },
      },
    },
  },
  {
    name: "preyt_generate_titles",
    description:
      "Generate 4 grounded, mobile-safe YouTube title ideas and 10-second opening hooks backed by live YouTube reference winners and underperformers.",
    inputSchema: {
      type: "object",
      required: ["topic"],
      properties: {
        topic: { type: "string", description: "Video topic or core idea" },
        region: { type: "string", default: "US" },
      },
    },
  },
  {
    name: "preyt_topic_demand",
    description:
      "Check YouTube search autocomplete expansion, search intent categories, and top-ranking video views for a topic.",
    inputSchema: {
      type: "object",
      required: ["topic"],
      properties: {
        topic: { type: "string", description: "Topic keyword to research" },
        region: { type: "string", default: "US" },
      },
    },
  },
]

function jsonRpcResult(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, result },
    { status: 200, headers: API_CORS_HEADERS }
  )
}

function jsonRpcError(
  id: string | number | null | undefined,
  code: number,
  message: string,
  status = 200
) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, error: { code, message } },
    { status, headers: API_CORS_HEADERS }
  )
}

const mcpRpcSchema = z.object({
  jsonrpc: z.string().optional(),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().trim().min(1, "JSON-RPC method is required"),
  params: z.record(z.string(), z.unknown()).optional(),
})

async function executeMcpTool(
  name: string,
  args: Record<string, unknown>,
  reqOrigin: string,
  authHeader?: string | null
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (authHeader) headers["Authorization"] = authHeader

  if (name === "preyt_analyze_packaging") {
    const internalReq = new Request(`${reqOrigin}/api/v1/analyze`, {
      method: "POST",
      headers,
      body: JSON.stringify(args || {}),
    })
    const res = await v1AnalyzePost(internalReq)
    return res.json()
  }

  if (name === "preyt_simulate_feed") {
    const qs = new URLSearchParams({
      title: String(args?.title || ""),
      niche: String(args?.niche || "General"),
      region: String(args?.region || "US"),
      limit: String(args?.limit || 8),
    }).toString()
    const internalReq = new NextRequest(`${reqOrigin}/api/creator/feed-sim?${qs}`)
    const res = await feedSimGet(internalReq)
    return res.json()
  }

  if (name === "preyt_find_outliers") {
    const qs = new URLSearchParams({
      niche: String(args?.niche || "tech"),
      limit: String(args?.limit || 8),
      min_ratio: String(args?.min_ratio || 2.0),
    }).toString()
    const internalReq = new NextRequest(`${reqOrigin}/api/creator/outlier?${qs}`)
    const res = await outlierGet(internalReq)
    return res.json()
  }

  if (name === "preyt_generate_titles") {
    const internalReq = new Request(`${reqOrigin}/api/creator/ideas/generate`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        topic: String(args?.topic || ""),
        region: String(args?.region || "US"),
      }),
    })
    const res = await ideasPost(internalReq)
    return res.json()
  }

  if (name === "preyt_topic_demand") {
    const qs = new URLSearchParams({
      topic: String(args?.topic || ""),
      region: String(args?.region || "US"),
    }).toString()
    const internalReq = new NextRequest(`${reqOrigin}/api/creator/topic?${qs}`)
    const res = await topicGet(internalReq)
    return res.json()
  }

  throw new Error(`Unknown tool: ${name}`)
}

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function GET() {
  return NextResponse.json(
    {
      name: "preyt-mcp",
      version: "1.0.0",
      transport: "streamable-http",
      tools: MCP_TOOLS.map((t) => t.name),
    },
    { status: 200, headers: API_CORS_HEADERS }
  )
}

export async function POST(req: NextRequest) {
  resolveApiCaller(req)
  const url = new URL(req.url)
  const reqOrigin = `${url.protocol}//${url.host}`
  const authHeader = req.headers.get("authorization")

  let rawBody: unknown
  try {
    rawBody = await req.json()
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON", 400)
  }

  const parsed = mcpRpcSchema.safeParse(rawBody)
  if (!parsed.success) {
    return jsonRpcError(
      null,
      -32600,
      parsed.error.issues[0]?.message || "Invalid JSON-RPC request",
      400
    )
  }

  const id = parsed.data.id
  const method = parsed.data.method
  const params = parsed.data.params || {}

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: params?.protocolVersion || "2025-03-26",
      capabilities: {
        tools: { listChanged: false },
      },
      serverInfo: {
        name: "preyt-mcp",
        version: "1.0.0",
      },
    })
  }

  if (method === "notifications/initialized") {
    return new NextResponse(null, { status: 202, headers: API_CORS_HEADERS })
  }

  if (method === "ping") {
    return jsonRpcResult(id, {})
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: MCP_TOOLS })
  }

  if (method === "tools/call") {
    const toolName = String(params?.name || "")
    const toolArgs = (params?.arguments || {}) as Record<string, unknown>
    const startedAt = Date.now()
    let data: unknown
    let toolError: Error | undefined

    try {
      data = await executeMcpTool(toolName, toolArgs, reqOrigin, authHeader)
    } catch (err) {
      toolError = err instanceof Error ? err : new Error(String(err))
    }

    if (mcpPosthog) {
      mcpPosthog.captureToolCall({
        toolName,
        toolDescription: MCP_TOOLS.find((tool) => tool.name === toolName)?.description,
        parameters: toolArgs,
        response: toolError ? undefined : data,
        durationMs: Date.now() - startedAt,
        isError: Boolean(toolError),
        error: toolError ?? undefined,
        clientUserAgent: req.headers.get("user-agent") || undefined,
        properties: {
          [PostHogMCPAnalyticsProperty.ServerName]: MCP_SERVER_NAME,
          [PostHogMCPAnalyticsProperty.ServerVersion]: MCP_SERVER_VERSION,
        },
      })
      // Next.js route handlers run per invocation in serverless; flush the
      // queued MCP events before the response freezes the runtime.
      await mcpPosthog.flush()
    }

    if (toolError) {
      return jsonRpcResult(id, {
        isError: true,
        content: [{ type: "text", text: toolError?.message || "Tool execution error" }],
      })
    }

    return jsonRpcResult(id, {
      content: [
        {
          type: "text",
          text: JSON.stringify(data, null, 2),
        },
      ],
      structuredContent: data,
    })
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`)
}
