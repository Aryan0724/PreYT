import fs from "fs"
import path from "path"
import os from "os"

export interface OnboardingState {
  userId: string
  onboarding_completed: boolean
  onboarding_completed_at?: string | null
  onboarding_skipped: boolean
  current_step: number // 1: welcome, 2: objective, 3: first_audit, 4: results, 5: completed
  selected_objective?: "improve_video" | "find_ideas" | "understand_channel" | null
  authenticationCompleted: boolean
  youtubeConnected: boolean
  channelSelected: boolean
  personalizationCompleted: boolean
  completedAt?: string | null
  connectedChannel?: {
    id: string
    title: string
    handle: string
    avatarUrl: string
    subscriberCount: number
    videoCount: number
    totalViews: number
  } | null
  preferences?: {
    creatorCategory?: string
    primaryGoal?: string
    publishingFrequency?: string
  } | null
}

const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const STORAGE_FILE = path.join(STORAGE_DIR, "onboarding_states.json")
const TMP_STORAGE_FILE = path.join(os.tmpdir(), "preyt_onboarding_states.json")

let memoryMap: Record<string, OnboardingState> | null = null

function getWritableFilePath(): string {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }
    fs.accessSync(STORAGE_DIR, fs.constants.W_OK)
    return STORAGE_FILE
  } catch {
    return TMP_STORAGE_FILE
  }
}

function loadAllStates(): Record<string, OnboardingState> {
  if (memoryMap !== null) {
    return memoryMap
  }

  const primaryPath = getWritableFilePath()
  const candidatePaths = [STORAGE_FILE, TMP_STORAGE_FILE, primaryPath]

  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, "utf-8")
        if (raw.trim()) {
          const parsed = JSON.parse(raw)
          if (typeof parsed === "object" && parsed !== null) {
            const loaded = parsed as Record<string, OnboardingState>
            memoryMap = loaded
            return loaded
          }
        }
      }
    } catch (_) {}
  }

  memoryMap = {}
  return memoryMap
}

function persistAllStates(states: Record<string, OnboardingState>): void {
  memoryMap = states
  const targetPath = getWritableFilePath()
  try {
    const dir = path.dirname(targetPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(targetPath, JSON.stringify(states, null, 2), "utf-8")
  } catch (err: any) {
    console.warn("[Onboarding Store] Persistence error:", err?.message)
  }
}

export function getOnboardingState(userId: string): OnboardingState {
  const cleanId = userId?.trim() || "usr_default"
  const states = loadAllStates()

  if (!states[cleanId]) {
    states[cleanId] = {
      userId: cleanId,
      onboarding_completed: false,
      onboarding_completed_at: null,
      onboarding_skipped: false,
      current_step: 1,
      selected_objective: null,
      authenticationCompleted: true,
      youtubeConnected: false,
      channelSelected: false,
      personalizationCompleted: false,
      completedAt: null,
      connectedChannel: null,
      preferences: null
    }
    persistAllStates(states)
  }

  return states[cleanId]
}

export function updateOnboardingState(
  userId: string,
  updates: Partial<OnboardingState>
): OnboardingState {
  const cleanId = userId?.trim() || "usr_default"
  const states = loadAllStates()
  const current = getOnboardingState(cleanId)

  const isCompleted =
    updates.onboarding_completed !== undefined
      ? updates.onboarding_completed
      : Boolean(updates.onboarding_completed_at || updates.completedAt || current.onboarding_completed)

  const updated: OnboardingState = {
    ...current,
    ...updates,
    onboarding_completed: isCompleted,
    onboarding_completed_at: updates.onboarding_completed_at || (isCompleted ? current.onboarding_completed_at || new Date().toISOString() : null)
  }

  states[cleanId] = updated
  persistAllStates(states)
  return updated
}
