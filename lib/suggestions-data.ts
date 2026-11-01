import fs from "fs"
import path from "path"
import os from "os"

export interface FeatureSuggestion {
  id: string
  title: string
  description: string
  category: "Transcript & Retention" | "Thumbnail Forensics" | "Mobile Simulator" | "Creator Radar" | "A/B Lab" | "General"
  status: "under_review" | "planned" | "in_progress" | "completed" | "rejected"
  upvotes: number
  downvotes: number
  score: number
  author_name: string
  author_channel?: string
  author_email?: string
  created_at: string
  updated_at: string
  is_featured?: boolean
  admin_notes?: string
}

const LOCAL_STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const LOCAL_SUGGESTIONS_FILE = path.join(LOCAL_STORAGE_DIR, "suggestions.json")
const TMP_SUGGESTIONS_FILE = path.join(os.tmpdir(), "preyt_suggestions.json")

// In-memory runtime cache to ensure instant persistence across serverless invocations
let memorySuggestions: FeatureSuggestion[] | null = null

function getWritableFilePath(): string {
  try {
    if (!fs.existsSync(LOCAL_STORAGE_DIR)) {
      fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true })
    }
    // Test if writable
    fs.accessSync(LOCAL_STORAGE_DIR, fs.constants.W_OK)
    return LOCAL_SUGGESTIONS_FILE
  } catch {
    return TMP_SUGGESTIONS_FILE
  }
}

export function getAllSuggestions(): FeatureSuggestion[] {
  if (memorySuggestions !== null) {
    return memorySuggestions
  }

  const pathsToTry = [LOCAL_SUGGESTIONS_FILE, TMP_SUGGESTIONS_FILE]
  for (const filePath of pathsToTry) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8")
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          memorySuggestions = parsed
          return parsed
        }
      }
    } catch {
      // Try next path
    }
  }

  // Start with clean empty suggestions list (ZERO mock data)
  memorySuggestions = []
  return memorySuggestions
}

export function saveAllSuggestions(suggestions: FeatureSuggestion[]): boolean {
  memorySuggestions = suggestions
  const targetPath = getWritableFilePath()

  try {
    const dir = path.dirname(targetPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(targetPath, JSON.stringify(suggestions, null, 2), "utf-8")
  } catch (err: any) {
    console.warn(`[SuggestionsData] Failed writing to ${targetPath}:`, err?.message)
  }

  // Always write to /tmp as redundant backup on Vercel
  try {
    if (targetPath !== TMP_SUGGESTIONS_FILE) {
      fs.writeFileSync(TMP_SUGGESTIONS_FILE, JSON.stringify(suggestions, null, 2), "utf-8")
    }
  } catch {
    // Non-fatal
  }

  return true
}

export function applyVote(id: string, type: "up" | "down" | "clear", previousType?: "up" | "down" | null): { success: boolean; suggestion?: FeatureSuggestion; error?: string } {
  const items = getAllSuggestions()
  const target = items.find(s => s.id === id)

  if (!target) {
    return { success: false, error: "Suggestion not found" }
  }

  // Revert previous vote if exists
  if (previousType === "up") {
    target.upvotes = Math.max(0, (target.upvotes || 0) - 1)
  } else if (previousType === "down") {
    target.downvotes = Math.max(0, (target.downvotes || 0) - 1)
  }

  // Apply new vote
  if (type === "up") {
    target.upvotes = (target.upvotes || 0) + 1
  } else if (type === "down") {
    target.downvotes = (target.downvotes || 0) + 1
  }

  target.score = (target.upvotes || 0) - (target.downvotes || 0)
  target.updated_at = new Date().toISOString()

  saveAllSuggestions(items)
  return { success: true, suggestion: target }
}

export function deleteSuggestionById(id: string): boolean {
  const items = getAllSuggestions()
  const filtered = items.filter(s => s.id !== id)
  saveAllSuggestions(filtered)
  return true
}

export function updateSuggestionStatusById(id: string, status: string, adminNotes?: string): FeatureSuggestion | null {
  const items = getAllSuggestions()
  const target = items.find(s => s.id === id)
  if (!target) return null

  if (["under_review", "planned", "in_progress", "completed", "rejected"].includes(status)) {
    target.status = status as any
  }
  if (adminNotes !== undefined) {
    target.admin_notes = adminNotes
  }
  target.updated_at = new Date().toISOString()
  saveAllSuggestions(items)
  return target
}
