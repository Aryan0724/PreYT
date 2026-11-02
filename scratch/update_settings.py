import os

settings_file = os.path.join("app", "dashboard", "settings", "page.tsx")
with open(settings_file, "r", encoding="utf-8") as f:
    content = f.read()

# Add state
old_state = '  const [error, setError] = useState<string | null>(null)'
new_state = '''  const [error, setError] = useState<string | null>(null)
  const [preferredNiche, setPreferredNiche] = useState("Technology")
  const [preferredRegion, setPreferredRegion] = useState("IN")
  const [savingPreferences, setSavingPreferences] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)'''

if old_state in content:
    content = content.replace(old_state, new_state, 1)

# In useEffect, load stored preferences
old_effect = '''    const session = getStoredSession()
    if (session) {
      setProfile(session.user)
      const ch = getConnectedYouTubeChannel() || session.user.youtube_channel || null
      setChannel(ch)
      setLoading(false)'''

new_effect = '''    const session = getStoredSession()
    if (session) {
      setProfile(session.user)
      const ch = getConnectedYouTubeChannel() || session.user.youtube_channel || null
      setChannel(ch)
      if (session.user.niche) setPreferredNiche(session.user.niche)
      if (session.user.country) setPreferredRegion(session.user.country)
      setLoading(false)'''

if old_effect in content:
    content = content.replace(old_effect, new_effect, 1)

# Add handleSavePreferences function
old_handle_disconnect = '''  const handleDisconnect = async () => {'''
new_handle_save = '''  const handleSavePreferences = () => {
    setSavingPreferences(true)
    setSaveSuccess(false)
    try {
      if (typeof document !== "undefined") {
        document.cookie = `preyt_user_niche=${encodeURIComponent(preferredNiche)}; path=/; max-age=31536000`
        document.cookie = `preyt_user_region=${encodeURIComponent(preferredRegion)}; path=/; max-age=31536000`
      }
      localStorage.setItem("preyt_user_niche", preferredNiche)
      localStorage.setItem("preyt_user_region", preferredRegion)
      setTimeout(() => {
        setSavingPreferences(false)
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
      }, 350)
    } catch {
      setSavingPreferences(false)
    }
  }

  const handleDisconnect = async () => {'''

if old_handle_disconnect in content:
    content = content.replace(old_handle_disconnect, new_handle_save, 1)

# Add Creator Preferences Card after Creator Identity Card
old_profile_card_end = '''              <button
                type="button"
                onClick={() => logoutUser(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>'''

new_preferences_card = '''              <button
                type="button"
                onClick={() => logoutUser(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Packaging & Default Model Preferences */}
          <div className="bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-neutral-900">Packaging Engine Preferences</h2>
                <p className="text-xs text-neutral-500 mt-0.5">Calibrate default niche benchmarks and regional telemetry for your packaging audits.</p>
              </div>
              {saveSuccess && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Preferences Saved!
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Primary Channel Niche
                </label>
                <select
                  value={preferredNiche}
                  onChange={(e) => setPreferredNiche(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="Technology">Technology & Software</option>
                  <option value="Finance">Finance & Investing</option>
                  <option value="Education">Education & Explainers</option>
                  <option value="Gaming">Gaming & Esports</option>
                  <option value="Cooking">Cooking & Culinary</option>
                  <option value="Fitness">Fitness & Health</option>
                  <option value="Entertainment">Entertainment & Commentary</option>
                  <option value="Vlogs & Lifestyle">Vlogs & Lifestyle</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Target Audience Region
                </label>
                <select
                  value={preferredRegion}
                  onChange={(e) => setPreferredRegion(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="IN">India (IN)</option>
                  <option value="US">United States (US)</option>
                  <option value="GB">United Kingdom (GB)</option>
                  <option value="CA">Canada (CA)</option>
                  <option value="AU">Australia (AU)</option>
                  <option value="GLOBAL">Worldwide / Global</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-neutral-400">Settings persist in your browser and automatically preload on the Decision Studio.</span>
              <button
                type="button"
                onClick={handleSavePreferences}
                disabled={savingPreferences}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                {savingPreferences ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>{savingPreferences ? "Saving..." : "Save Preferences"}</span>
              </button>
            </div>
          </div>'''

if old_profile_card_end in content:
    content = content.replace(old_profile_card_end, new_preferences_card, 1)

with open(settings_file, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] app/dashboard/settings/page.tsx updated with packaging preferences and instant save feedback.")
