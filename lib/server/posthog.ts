import { PostHog } from "posthog-node"

export function getServerPostHog(): PostHog | null {
  const key = (
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
    process.env.NEXT_PUBLIC_POSTHOG_KEY ||
    ""
  ).trim()
  if (!key) return null

  const host = (
    process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com"
  ).trim()

  return new PostHog(key, {
    host,
    flushAt: 1,
    flushInterval: 0,
  })
}

export async function captureServerEvent(
  distinctId: string,
  event: string,
  properties: Record<string, any> = {}
): Promise<void> {
  const client = getServerPostHog()
  if (!client) return
  try {
    client.capture({
      distinctId: distinctId || "anonymous",
      event,
      properties,
    })
    await client.shutdown()
  } catch {
    // Non-blocking analytics
  }
}
