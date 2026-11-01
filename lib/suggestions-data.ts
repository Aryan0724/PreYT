import fs from "fs"
import path from "path"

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

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const SUGGESTIONS_FILE = path.join(STORAGE_DIR, "suggestions.json")

const INITIAL_SUGGESTIONS: FeatureSuggestion[] = [
  {
    id: "sug_01_transcript_retention",
    title: "Thumbnail-to-Transcript Promise & Retention Audit",
    description: "Scan whether the video script or transcript actually delivers on what the thumbnail hook promised in the first 60 seconds, preventing early drop-offs.",
    category: "Transcript & Retention",
    status: "planned",
    upvotes: 52,
    downvotes: 1,
    score: 51,
    author_name: "Marcus V. (Science Explainer)",
    author_channel: "@MarcusExplains",
    created_at: "2026-10-28T14:30:00.000Z",
    updated_at: "2026-11-01T10:00:00.000Z",
    is_featured: true,
    admin_notes: "Prioritized for Sprint v2.4 based on community demand."
  },
  {
    id: "sug_02_mobile_timestamp_notch",
    title: "Mobile Safe-Area Timestamp & Phone Notch Simulator",
    description: "Overlay the live 14:28 duration badge and phone notches on draft thumbnails so crucial faces and punchline text are never obscured.",
    category: "Mobile Simulator",
    status: "in_progress",
    upvotes: 41,
    downvotes: 2,
    score: 39,
    author_name: "Elena R. (Tech Reviews)",
    author_channel: "@ElenaTech",
    created_at: "2026-10-25T11:20:00.000Z",
    updated_at: "2026-10-31T09:15:00.000Z",
    is_featured: true,
    admin_notes: "Engineered in A/B Lab v1.8, refining mobile notch models."
  },
  {
    id: "sug_03_ab_contrast_split_tester",
    title: "Side-by-Side A/B Title & Thumbnail Feed Split Tester",
    description: "Simulate two packaging variants (Title A vs Title B) in a simulated #0F0F0F dark mode feed to predict winning glanceability before filming.",
    category: "A/B Lab",
    status: "in_progress",
    upvotes: 34,
    downvotes: 0,
    score: 34,
    author_name: "David K. (Gaming)",
    author_channel: "@DavidPlays",
    created_at: "2026-10-26T16:45:00.000Z",
    updated_at: "2026-10-30T18:00:00.000Z",
    is_featured: false
  },
  {
    id: "sug_04_niche_outlier_trends",
    title: "Niche Outlier Packaging Trends (Last 7 Days)",
    description: "Surface videos in your niche that achieved 3x–10x their channel median views, with a visual breakdown of their thumbnail style and curiosity angle.",
    category: "Creator Radar",
    status: "planned",
    upvotes: 28,
    downvotes: 1,
    score: 27,
    author_name: "Sarah T. (Food & Cooking)",
    author_channel: "@SarahCooks",
    created_at: "2026-10-29T08:10:00.000Z",
    updated_at: "2026-10-29T08:10:00.000Z",
    is_featured: false
  },
  {
    id: "sug_05_dark_mode_rim_light_meter",
    title: "Automated Rim-Lighting & Dark UI Contrast Scorer",
    description: "Check if your thumbnail's main subject has sufficient edge rim-lighting (>5.5:1 contrast) to prevent blending into YouTube dark mode.",
    category: "Thumbnail Forensics",
    status: "completed",
    upvotes: 24,
    downvotes: 0,
    score: 24,
    author_name: "PreYT Research Team",
    created_at: "2026-10-20T10:00:00.000Z",
    updated_at: "2026-10-31T12:00:00.000Z",
    is_featured: false,
    admin_notes: "Live in Thumbnail Analyzer and A/B Lab."
  }
]

export function getAllSuggestions(): FeatureSuggestion[] {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }
    if (!fs.existsSync(SUGGESTIONS_FILE)) {
      fs.writeFileSync(SUGGESTIONS_FILE, JSON.stringify(INITIAL_SUGGESTIONS, null, 2), "utf-8")
      return INITIAL_SUGGESTIONS
    }
    const raw = fs.readFileSync(SUGGESTIONS_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
    }
    return INITIAL_SUGGESTIONS
  } catch (err) {
    console.warn("[SuggestionsData] Storage read note:", err)
    return INITIAL_SUGGESTIONS
  }
}

export function saveAllSuggestions(suggestions: FeatureSuggestion[]): boolean {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }
    fs.writeFileSync(SUGGESTIONS_FILE, JSON.stringify(suggestions, null, 2), "utf-8")
    return true
  } catch (err) {
    console.warn("[SuggestionsData] Storage write error:", err)
    return false
  }
}
