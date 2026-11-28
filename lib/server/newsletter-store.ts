import fs from "fs"
import path from "path"
import os from "os"

export interface NewsletterSubscriber {
  email: string
  source: string
  created_at: string
}

/**
 * Newsletter list persistence.
 *
 * The durable record of a signup is the admin email sent by /api/capture-email;
 * this file is the exportable list. Serverless filesystems are ephemeral, so we
 * mirror the same write-to-project-then-tmp strategy the user store uses and
 * never let a storage failure block the reader's welcome email.
 */
const STORAGE_DIR = path.join(process.cwd(), "backend", "storage")
const STORAGE_FILE = path.join(STORAGE_DIR, "newsletter_subscribers.json")
const TMP_STORAGE_FILE = path.join(os.tmpdir(), "preyt_newsletter_subscribers.json")

let memory: NewsletterSubscriber[] | null = null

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

function readFile(file: string): NewsletterSubscriber[] {
  try {
    if (!fs.existsSync(file)) return []
    const parsed = JSON.parse(fs.readFileSync(file, "utf-8"))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function getNewsletterSubscribers(): NewsletterSubscriber[] {
  if (memory) return memory
  const fromProject = readFile(STORAGE_FILE)
  memory = fromProject.length > 0 ? fromProject : readFile(TMP_STORAGE_FILE)
  return memory
}

export function addNewsletterSubscriber(
  email: string,
  source: string
): { added: boolean; total: number } {
  const normalized = email.trim().toLowerCase()
  const current = getNewsletterSubscribers()
  const exists = current.some((row) => row.email === normalized)

  if (exists) {
    return { added: false, total: current.length }
  }

  const next = [
    ...current,
    { email: normalized, source: source.slice(0, 120), created_at: new Date().toISOString() },
  ]
  memory = next

  const target = getWritableFilePath()
  try {
    const dir = path.dirname(target)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(target, JSON.stringify(next, null, 2), "utf-8")
  } catch (err) {
    console.warn("[Newsletter] Persistent write failed; admin email remains the record:", err)
  }

  return { added: true, total: next.length }
}
