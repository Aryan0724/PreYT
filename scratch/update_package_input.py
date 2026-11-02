import os

file_path = os.path.join("components", "dashboard", "package-input.tsx")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update PackageInputProps
old_props = '''export interface PackageInputProps {
  onAnalyze: (params: {
    thumbnail: File
    title: string
    category: string
    region: string
    includeTopic: boolean
    archetype?: string
    transcript?: string
  }) => void
  isLoading?: boolean'''

new_props = '''export interface PackageInputProps {
  onAnalyze: (params: {
    thumbnail: File
    title: string
    category: string
    region: string
    includeTopic: boolean
    archetype?: string
    transcript?: string
  }) => void
  onLoadSample?: (sampleKey: string) => void
  isLoading?: boolean'''

if old_props in content:
    content = content.replace(old_props, new_props, 1)

# 2. Update component signature
old_sig = '''export function PackageInput({
  onAnalyze,
  isLoading = false,'''

new_sig = '''export function PackageInput({
  onAnalyze,
  onLoadSample,
  isLoading = false,'''

if old_sig in content:
    content = content.replace(old_sig, new_sig, 1)

# 3. Add 1-Click Sample bar right after header
old_header = '''        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            Packaging Decision Studio
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Simulate mobile feed glanceability, title truncation cutoffs, and audience curiosity before filming.
          </p>
        </div>'''

new_header = '''        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-foreground tracking-tight">
                Packaging Decision Studio
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Simulate mobile feed glanceability, title truncation cutoffs, and audience curiosity before filming.
              </p>
            </div>
            <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200 shrink-0">
              Zero Signup Needed
            </span>
          </div>
        </div>

        {/* 1-Click Instant Sample Demo Bar */}
        <div className="p-3.5 mb-8 rounded-2xl bg-gradient-to-r from-red-50/80 to-amber-50/60 border border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-red-600 text-white flex items-center justify-center text-xs font-black shadow-2xs">
              ⚡
            </span>
            <div>
              <span className="text-xs font-bold text-neutral-900 block">
                No thumbnail ready? Try a 1-click sample audit:
              </span>
              <span className="text-[11px] text-neutral-500">
                Experience real OpenCV glanceability, CatBoost score, and retention analysis immediately.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onLoadSample ? onLoadSample("tech_docker") : window.location.assign("/dashboard/analyze?sample=tech_docker")}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200 text-xs font-bold transition-all shadow-2xs hover:border-red-300 cursor-pointer"
            >
              💻 Tech (Local AI)
            </button>
            <button
              type="button"
              onClick={() => onLoadSample ? onLoadSample("finance_cloud") : window.location.assign("/dashboard/analyze?sample=finance_cloud")}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200 text-xs font-bold transition-all shadow-2xs hover:border-red-300 cursor-pointer"
            >
              📈 Finance ($0 Cloud)
            </button>
            <button
              type="button"
              onClick={() => onLoadSample ? onLoadSample("doc_media") : window.location.assign("/dashboard/analyze?sample=doc_media")}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200 text-xs font-bold transition-all shadow-2xs hover:border-red-300 cursor-pointer"
            >
              🎬 Documentary
            </button>
          </div>
        </div>'''

if old_header in content:
    content = content.replace(old_header, new_header, 1)

# 4. Consolidate Archetype Selector label
old_arch = '''        {/* Archetype Selector */}
        <div className="space-y-2 mb-6">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span>3. Channel Archetype</span>
          </label>'''

new_arch = '''        {/* Archetype & Category Selector (Consolidated - No double selection) */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span>3. Channel Archetype & Niche</span>
            </label>
            <span className="text-[11px] font-mono text-muted-foreground">
              Calibrates packaging rules
            </span>
          </div>'''

if old_arch in content:
    content = content.replace(old_arch, new_arch, 1)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] components/dashboard/package-input.tsx updated successfully.")
