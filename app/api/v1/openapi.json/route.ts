import { corsOptionsResponse, jsonWithCors } from "@/lib/server/api-v1-auth"

export const runtime = "nodejs"

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    `${url.protocol}//${url.host}` ||
    "https://preyt.integralgroups.in"

  const spec = {
    openapi: "3.1.0",
    info: {
      title: "PreYT Creator Packaging & Feed Intelligence API",
      version: "1.0.0",
      description:
        "Audit YouTube titles and thumbnails before publishing, simulate diverse multi-creator feeds, discover breakout outliers, and research topic demand.",
    },
    servers: [{ url: origin, description: "PreYT API Server" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "pk_live_...",
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      "/api/v1/analyze": {
        post: {
          operationId: "analyzePackaging",
          summary: "Audit a YouTube title and optional thumbnail",
          description:
            "Evaluates mobile title truncation (52 chars), visual contrast, timestamp corner safety, 3-4 word thumbnail text hooks, and stronger title alternatives.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["title"],
                  properties: {
                    title: { type: "string", description: "Draft YouTube video title" },
                    niche: { type: "string", default: "General" },
                    region: { type: "string", default: "US" },
                    thumbnail_url: {
                      type: "string",
                      description: "Public URL of the thumbnail image (optional)",
                    },
                    thumbnail_base64: {
                      type: "string",
                      description: "Base64 or data URI of the thumbnail image (optional)",
                    },
                    transcript: {
                      type: "string",
                      description: "Opening 30-60s spoken script for promise-delivery audit",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Packaging score, title suggestions, and thumbnail fixes" },
          },
        },
      },
      "/api/v1/feed-sim": {
        get: {
          operationId: "simulateFeed",
          summary: "Simulate a diverse multi-creator YouTube feed",
          parameters: [
            { name: "title", in: "query", required: true, schema: { type: "string" } },
            { name: "niche", in: "query", required: false, schema: { type: "string", default: "General" } },
            { name: "region", in: "query", required: false, schema: { type: "string", default: "US" } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", default: 8 } },
          ],
          responses: {
            "200": { description: "Channel-deduplicated feed simulation results" },
          },
        },
      },
      "/api/v1/outliers": {
        get: {
          operationId: "findOutliers",
          summary: "Find breakout outlier videos for a niche or keyword",
          parameters: [
            { name: "niche", in: "query", required: true, schema: { type: "string" } },
            { name: "limit", in: "query", required: false, schema: { type: "integer", default: 8 } },
            { name: "min_ratio", in: "query", required: false, schema: { type: "number", default: 2.0 } },
          ],
          responses: {
            "200": { description: "Outlier videos and niche packaging patterns" },
          },
        },
      },
      "/api/v1/ideas": {
        post: {
          operationId: "generateTitleIdeas",
          summary: "Generate natural mobile-safe titles, hooks, and reference videos",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["topic"],
                  properties: {
                    topic: { type: "string" },
                    region: { type: "string", default: "US" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "4 grounded title concepts + reference winners/losers" },
          },
        },
      },
      "/api/v1/topic": {
        get: {
          operationId: "getTopicDemand",
          summary: "Analyze YouTube search autocomplete intent and demand for a topic",
          parameters: [
            { name: "topic", in: "query", required: true, schema: { type: "string" } },
            { name: "region", in: "query", required: false, schema: { type: "string", default: "US" } },
          ],
          responses: {
            "200": { description: "Search demand, related queries, and top ranking videos" },
          },
        },
      },
    },
  }

  return jsonWithCors(spec)
}
