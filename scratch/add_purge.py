import os

user_store_file = os.path.join("lib", "server", "user-store.ts")
with open(user_store_file, "r", encoding="utf-8") as f:
    content = f.read()

new_func = '''
export async function purgeUserChannel(userEmailOrId: string): Promise<boolean> {
  const clean = userEmailOrId.toLowerCase().trim()
  const users = getAllRegisteredUsers()
  const target = users.find(u => u.email.toLowerCase() === clean || u.id === clean)

  if (!target) return false

  target.connected_channel = null
  target.last_login_at = new Date().toISOString()

  // 1. Write to local file store
  try {
    ensureStorageDir()
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(users, null, 2), "utf-8")
  } catch (err: any) {
    console.warn("[User Registry] Purge write note:", err?.message)
  }

  // 2. Also forward purge to Python backend database
  try {
    const backendUrl = getBackendBaseUrl()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    await fetch(`${backendUrl}/admin/sync-user`, {
      method: "POST",
      headers: getBackendHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        user_id: target.id,
        email: target.email,
        full_name: target.full_name,
        youtube_channel: null
      }),
      signal: controller.signal
    }).catch(() => {})
    clearTimeout(timer)
  } catch {}

  return true
}
'''

if "purgeUserChannel" not in content:
    content += new_func
    with open(user_store_file, "w", encoding="utf-8") as f:
        f.write(content)
    print("[OK] purgeUserChannel added to lib/server/user-store.ts")
else:
    print("[SKIP] purgeUserChannel already present")
