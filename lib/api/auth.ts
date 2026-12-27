/**
 * lib/api/auth.ts
 * 
 * Production Client-Side Authentication, Google OAuth & YouTube Channel Connect Module for PreYT.
 * Manages JWT tokens, session persistence in localStorage & cookies, and workspace context.
 */

export interface YouTubeChannel {
  id: string
  title: string
  handle: string
  description?: string
  avatarUrl: string
  subscriberCount: number | string
  videoCount?: number | string
  totalViews?: number | string
  uploadsPlaylistId?: string
  country?: string
}

export interface AuthUser {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  is_verified: boolean
  isNew?: boolean
  country?: string
  niche?: string
  youtube_channel?: YouTubeChannel
  available_channels?: YouTubeChannel[]
}

export interface WorkspaceSummary {
  id: string
  name: string
  slug: string
  plan_tier: string
  role: string
}

export interface AuthSession {
  access_token: string
  refresh_token: string
  user: AuthUser
  workspace: WorkspaceSummary
}

const ACCESS_TOKEN_KEY = "preyt_access_token"
const REFRESH_TOKEN_KEY = "preyt_refresh_token"
const USER_KEY = "preyt_user"
const ACTIVE_WORKSPACE_KEY = "preyt_active_workspace"
const ACTIVE_CHANNEL_KEY = "preyt_active_channel"

export function normalizeYouTubeChannel(raw: any): YouTubeChannel | undefined {
  if (!raw || typeof raw !== "object") return undefined
  const handle = String(raw.handle || "").trim()
  const title = String(raw.title || raw.name || handle || "").trim()
  if (!raw.id && !handle && !title) return undefined
  return {
    id: String(raw.id || handle || title),
    title: title || handle || "YouTube Channel",
    handle: handle || (title ? `@${title.toLowerCase().replace(/\s+/g, "")}` : ""),
    description: typeof raw.description === "string" ? raw.description : undefined,
    avatarUrl: String(raw.avatarUrl || raw.avatar || ""),
    subscriberCount: raw.subscriberCount ?? raw.subscribers ?? 0,
    videoCount: raw.videoCount ?? raw.videos ?? 0,
    totalViews: raw.totalViews ?? raw.views ?? 0,
    uploadsPlaylistId: raw.uploadsPlaylistId ? String(raw.uploadsPlaylistId) : undefined,
    country: raw.country ? String(raw.country) : undefined,
  }
}

export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null
  let accessToken = localStorage.getItem(ACCESS_TOKEN_KEY)
  let refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
  let userJson = localStorage.getItem(USER_KEY)
  let wsJson = localStorage.getItem(ACTIVE_WORKSPACE_KEY)
  let channelJson = localStorage.getItem(ACTIVE_CHANNEL_KEY)

  // 1. If missing from localStorage, attempt to hydrate from the cookie set by Google OAuth callback
  if (!accessToken || !userJson) {
    try {
      const match = document.cookie.match(/preyt_session_data=([^;]+)/)
      if (match && match[1]) {
        const decodedStr = decodeURIComponent(match[1])
        const jsonStr = atob(decodedStr)
        const parsed = JSON.parse(jsonStr)
        if (parsed && parsed.access_token && parsed.user) {
          storeSession(parsed)
          return parsed
        }
      }
    } catch (e) {
      console.warn("[Auth] Cookie hydration error:", e)
    }

    // Secondary fallback: if only preyt_token exists in cookie
    try {
      const tokenMatch = document.cookie.match(/preyt_token=([^;]+)/)
      if (tokenMatch && tokenMatch[1]) {
        const token = decodeURIComponent(tokenMatch[1])
        const syntheticUser: AuthUser = {
          id: `usr_${Date.now()}`,
          email: "creator@youtube.com",
          full_name: "YouTube Creator",
          is_verified: true
        }
        const syntheticSession: AuthSession = {
          access_token: token,
          refresh_token: token,
          user: syntheticUser,
          workspace: { id: "default", name: "Creator Studio", slug: "default", plan_tier: "free", role: "owner" }
        }
        storeSession(syntheticSession)
        return syntheticSession
      }
    } catch (err) {
      console.warn("[Auth] Session URL fallback notice:", err instanceof Error ? err.message : err)
    }

    return null
  }

  try {
    const user: AuthUser = JSON.parse(userJson)
    if (!user.youtube_channel && channelJson) {
      user.youtube_channel = normalizeYouTubeChannel(JSON.parse(channelJson))
    } else if (user.youtube_channel) {
      user.youtube_channel = normalizeYouTubeChannel(user.youtube_channel)
    }

    return {
      access_token: accessToken,
      refresh_token: refreshToken || accessToken,
      user,
      workspace: wsJson
        ? JSON.parse(wsJson)
        : { id: "default", name: `${user.full_name}'s Workspace`, slug: "default", plan_tier: "free", role: "owner" }
    }
  } catch (err) {
    console.warn("[Auth] Stored session parse failed:", err instanceof Error ? err.message : err)
    return null
  }
}

export async function hydrateSessionFromProfile(): Promise<AuthSession | null> {
  if (typeof window === "undefined") return null
  try {
    const res = await fetch("/api/creator/profile", {
      credentials: "include",
      cache: "no-store",
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => null)
    const p = data?.profile
    if (!p?.id || !p?.email) return null
    const normalizedChannel = normalizeYouTubeChannel(p.connected_channel)
    const hydrated: AuthSession = {
      access_token: "cookie_session",
      refresh_token: "",
      user: {
        id: String(p.id),
        email: String(p.email),
        full_name: String(p.full_name || "Creator"),
        avatar_url: p.avatar_url || "",
        is_verified: true,
        youtube_channel: normalizedChannel,
      },
      workspace: {
        id: `ws_${p.id}`,
        name: normalizedChannel?.title ? `${normalizedChannel.title} Studio` : `${p.full_name || "Creator"}'s Workspace`,
        slug: "default",
        plan_tier: p.plan_tier || "free",
        role: "owner",
      },
    }
    storeSession(hydrated)
    return hydrated
  } catch (err) {
    console.warn("[Auth] Cookie session hydration error:", err)
    return null
  }
}

export function storeSession(session: AuthSession): void {
  if (typeof window === "undefined") return
  localStorage.setItem(ACCESS_TOKEN_KEY, session.access_token)
  if (session.refresh_token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refresh_token)
  }
  localStorage.setItem(USER_KEY, JSON.stringify(session.user))
  if (session.workspace) {
    localStorage.setItem(ACTIVE_WORKSPACE_KEY, JSON.stringify(session.workspace))
  }
  if (session.user.youtube_channel) {
    localStorage.setItem(ACTIVE_CHANNEL_KEY, JSON.stringify(session.user.youtube_channel))
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return

  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(ACTIVE_WORKSPACE_KEY)
    localStorage.removeItem(ACTIVE_CHANNEL_KEY)
    
    // Clear user-scoped audit caches to prevent cross-account leakage
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && (k.startsWith("preyt_audits_") || k.startsWith("preyt_persisted_audits") || k.startsWith("preyt_onboarding_"))) {
        localStorage.removeItem(k)
      }
    }
    
    sessionStorage.clear()
  } catch (err) {
    console.warn("[Auth] Storage cleanup notice:", err instanceof Error ? err.message : err)
  }

  // Wiping all authentication and channel cookies thoroughly
  const cookieNames = [
    "preyt_token",
    "preyt_yt_channel",
    "preyt_user_id",
    "preyt_session_data",
    "preyt_active_channel"
  ]

  cookieNames.forEach((name) => {
    try {
      document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0`
      document.cookie = `${name}=; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0`
    } catch (err) {
      console.warn("[Auth] Cookie clear notice:", err instanceof Error ? err.message : err)
    }
  })
}

export function getConnectedYouTubeChannel(): YouTubeChannel | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem(ACTIVE_CHANNEL_KEY)
  if (stored) {
    try {
      return normalizeYouTubeChannel(JSON.parse(stored)) || null
    } catch (err) {
      console.warn("[Auth] Channel cache parse notice:", err instanceof Error ? err.message : err)
    }
  }
  const session = getStoredSession()
  return session?.user?.youtube_channel || null
}

export function setConnectedYouTubeChannel(channel: YouTubeChannel, options?: { silent?: boolean }): void {
  if (typeof window === "undefined") return
  localStorage.setItem(ACTIVE_CHANNEL_KEY, JSON.stringify(channel))

  const session = getStoredSession()
  if (session) {
    session.user.youtube_channel = channel
    storeSession(session)
  }

  try {
    document.cookie = `preyt_yt_channel=${encodeURIComponent(channel.handle)}; path=/; max-age=2592000; SameSite=Lax`
  } catch (err) {
    console.warn("[Auth] Channel cookie set notice:", err instanceof Error ? err.message : err)
  }

  if (!options?.silent) {
    // Trigger custom window event so listening components update instantly
    window.dispatchEvent(new CustomEvent("preyt_channel_changed", { detail: channel }))
  }
}

export async function refreshConnectedChannelMetadata(
  currentChannel: YouTubeChannel,
  forceRefresh: boolean = false
): Promise<{
  channel: YouTubeChannel
  recentVideos?: Array<{ id: string; title: string; publishedAt?: string; thumbnailUrl: string }>
} | null> {
  if (typeof window === "undefined") return null
  const params = new URLSearchParams({ includeVideos: "1" })
  if (currentChannel.id && !currentChannel.id.startsWith("mock_")) {
    params.set("id", currentChannel.id)
  }
  if (currentChannel.handle) {
    params.set("handle", currentChannel.handle)
  } else if (currentChannel.title && !currentChannel.id) {
    params.set("handle", currentChannel.title)
  }
  if (!params.has("id") && !params.has("handle")) return null
  if (forceRefresh) params.set("refresh", "1")

  try {
    const res = await fetch(`/api/youtube/channel?${params.toString()}`, { cache: "no-store" })
    if (!res.ok) return null
    const json = await res.json().catch(() => null)
    if (!json?.channel) return null
    const fresh = json.channel
    const merged: YouTubeChannel = {
      ...currentChannel,
      ...fresh,
      uploadsPlaylistId: fresh.uploadsPlaylistId || currentChannel.uploadsPlaylistId,
      country: fresh.country || currentChannel.country,
    }
    setConnectedYouTubeChannel(merged, { silent: true })
    return {
      channel: merged,
      recentVideos: Array.isArray(json.recentVideos) ? json.recentVideos : undefined,
    }
  } catch (err) {
    console.warn("[Auth] Channel refresh notice:", err instanceof Error ? err.message : err)
    return null
  }
}

export function disconnectYouTubeChannel(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(ACTIVE_CHANNEL_KEY)

  const session = getStoredSession()
  if (session) {
    delete session.user.youtube_channel
    storeSession(session)
  }

  try {
    document.cookie = "preyt_yt_channel=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
  } catch (err) {
    console.warn("[Auth] Channel cookie delete notice:", err instanceof Error ? err.message : err)
  }

  window.dispatchEvent(new CustomEvent("preyt_channel_changed", { detail: null }))
}

export function getAuthHeaders(): HeadersInit {
  const session = getStoredSession()
  const headers: Record<string, string> = {}
  if (session?.access_token && session.access_token !== "cookie_session") {
    headers["Authorization"] = `Bearer ${session.access_token}`
  }
  if (session?.workspace?.id) {
    headers["X-Workspace-Id"] = session.workspace.id
  }
  return headers
}

export async function loginUser(email: string, password: string): Promise<AuthSession> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.detail || data.error || "Failed to log in.")
  }

  const session: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user: data.user,
    workspace: data.workspace
  }

  storeSession(session)
  return session
}

export async function registerUser(email: string, password: string, fullName: string): Promise<AuthSession> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name: fullName })
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.detail || data.error || "Registration failed.")
  }

  const session: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user: data.user,
    workspace: data.workspace
  }

  storeSession(session)
  return session
}

export async function sendOtp(email: string): Promise<{ success: boolean; message: string; debugCode?: string; cooldownRemaining?: number }> {
  const res = await fetch("/api/auth/otp/send", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || "Failed to send verification code.")
  }

  return data
}

export async function verifyOtpCode(email: string, code: string): Promise<AuthSession> {
  const res = await fetch("/api/auth/otp/verify", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code })
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || "Invalid verification code.")
  }

  const session: AuthSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user: data.user,
    workspace: data.workspace
  }

  storeSession(session)
  return session
}

export async function saveOnboardingPreferences(preferences: {
  creatorCategory: string
  primaryGoal: string
  publishingFrequency: string
}): Promise<boolean> {
  try {
    const res = await fetch("/api/onboarding/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders()
      },
      body: JSON.stringify(preferences)
    })
    return res.ok
  } catch (err) {
    console.warn("[Auth] Onboarding preference save error:", err instanceof Error ? err.message : err)
    return false
  }
}

export async function getOnboardingStatus(): Promise<any> {
  try {
    const res = await fetch("/api/onboarding/status", {
      headers: getAuthHeaders()
    })
    if (!res.ok) return null
    return await res.json()
  } catch (err) {
    console.warn("[Auth] Onboarding status fetch failed:", err instanceof Error ? err.message : err)
    return null
  }
}

export function updateUserProfilePreferences(country: string, niche: string): void {
  if (typeof window === "undefined") return
  const session = getStoredSession()
  if (session) {
    session.user.country = country
    session.user.niche = niche
    storeSession(session)
  }
  try {
    document.cookie = `preyt_user_country=${encodeURIComponent(country)}; path=/; max-age=2592000; SameSite=Lax`
    document.cookie = `preyt_user_niche=${encodeURIComponent(niche)}; path=/; max-age=2592000; SameSite=Lax`
  } catch (err) {
    console.warn("[Auth] Preference cookie notice:", err instanceof Error ? err.message : err)
  }
}

export async function logoutUser(redirect = true): Promise<void> {
  const session = getStoredSession()
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session?.refresh_token || "" })
    })
  } catch (err) {
    console.warn("[Auth] Logout request notice:", err instanceof Error ? err.message : err)
  }

  clearSession()

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("preyt_logged_out"))
    if (redirect) {
      // Force hard navigation to /login?logged_out=1 to completely reset router cache
      window.location.href = "/login?logged_out=1"
    }
  }
}
