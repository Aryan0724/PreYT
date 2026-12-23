import crypto from "crypto"
import fs from "fs"
import os from "os"
import path from "path"
import { NextResponse } from "next/server"
import {
  extractAuthenticatedUserId,
  verifyAnyPreytToken,
} from "@/lib/server/token-crypto"

export interface ApiKeyRecord {
  id: string
  name: string
  prefix: string
  key_hash: string
  user_id: string
  created_at: string
  last_used_at?: string
}

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const KEYS_FILE = path.join(STORAGE_DIR, "api_keys.json")
const TMP_KEYS_FILE = path.join(os.tmpdir(), "preyt_api_keys.json")

let memoryKeys: ApiKeyRecord[] | null = null

export const API_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-API-Key, Mcp-Session-Id, Idempotency-Key",
}

export function corsOptionsResponse(): NextResponse {
  return new NextResponse(null, { status: 204, headers: API_CORS_HEADERS })
}

export function jsonWithCors(data: any, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: API_CORS_HEADERS })
}

function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey).digest("hex")
}

function loadApiKeys(): ApiKeyRecord[] {
  if (memoryKeys) return memoryKeys
  for (const filePath of [KEYS_FILE, TMP_KEYS_FILE]) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
        if (Array.isArray(parsed)) {
          memoryKeys = parsed
          return parsed
        }
      }
    } catch (err) {
      console.warn("[API Keys] Read fallback notice:", err instanceof Error ? err.message : err)
    }
  }
  memoryKeys = []
  return []
}

function saveApiKeys(records: ApiKeyRecord[]): void {
  memoryKeys = records
  for (const filePath of [KEYS_FILE, TMP_KEYS_FILE]) {
    try {
      const dir = path.dirname(filePath)
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(filePath, JSON.stringify(records, null, 2), "utf-8")
    } catch (err) {
      console.warn("[API Keys] Write fallback notice:", err instanceof Error ? err.message : err)
    }
  }
}

export function createApiKey(userId: string, name = "Agent & Pipeline Key"): {
  rawKey: string
  record: ApiKeyRecord
} {
  const random = crypto.randomBytes(24).toString("hex")
  const rawKey = `pk_live_${random}`
  const record: ApiKeyRecord = {
    id: `key_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`,
    name: name.trim() || "Agent & Pipeline Key",
    prefix: rawKey.slice(0, 14),
    key_hash: hashApiKey(rawKey),
    user_id: userId,
    created_at: new Date().toISOString(),
  }
  const existing = loadApiKeys()
  saveApiKeys([record, ...existing].slice(0, 200))
  return { rawKey, record }
}

export function listApiKeysForUser(userId: string): ApiKeyRecord[] {
  return loadApiKeys().filter((k) => k.user_id === userId)
}

export function revokeApiKey(userId: string, keyId: string): boolean {
  const existing = loadApiKeys()
  const filtered = existing.filter(
    (k) => !(k.id === keyId && k.user_id === userId)
  )
  if (filtered.length === existing.length) return false
  saveApiKeys(filtered)
  return true
}

export function resolveApiCaller(req: Request): {
  authenticated: boolean
  userId: string
  authType: "api_key" | "bearer_token" | "anonymous_early_access"
} {
  const authHeader = req.headers.get("authorization") || ""
  const xApiKey = req.headers.get("x-api-key") || ""
  const bearer = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : ""
  const candidate = xApiKey.trim() || bearer

  if (candidate.startsWith("pk_live_")) {
    const hash = hashApiKey(candidate)
    const keys = loadApiKeys()
    const match = keys.find((k) => k.key_hash === hash)
    if (match) {
      match.last_used_at = new Date().toISOString()
      saveApiKeys(keys)
      return {
        authenticated: true,
        userId: match.user_id,
        authType: "api_key",
      }
    }
    const envMaster = process.env.PREYT_MASTER_API_KEY?.trim()
    if (envMaster && candidate === envMaster) {
      return {
        authenticated: true,
        userId: "master_pipeline",
        authType: "api_key",
      }
    }
  }

  if (candidate && verifyAnyPreytToken(candidate)) {
    const uid = extractAuthenticatedUserId(candidate) || "authenticated_user"
    return {
      authenticated: true,
      userId: uid,
      authType: "bearer_token",
    }
  }

  // Early-access public mode (matches PreYT's open tools policy while tagging caller)
  return {
    authenticated: false,
    userId: "anonymous",
    authType: "anonymous_early_access",
  }
}
