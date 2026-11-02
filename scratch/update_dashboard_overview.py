import os

dashboard_file = os.path.join("app", "dashboard", "page.tsx")
with open(dashboard_file, "r", encoding="utf-8") as f:
    content = f.read()

# Target area right after header
old_after_header = '''      </header>

      {/* ─── SECTION 1: HOW PREYT WORKS (Eliminates User Confusion) ─── */}'''

new_after_header = '''      </header>

      {/* ─── P0 SINGLE HERO CTA: FOCUSED VALUE FIRST (Eliminates Choice Paralysis) ─── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 p-8 sm:p-10 text-white shadow-xl border border-neutral-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 fill-red-400" />
            <span>Pre-Filming Packaging Intelligence</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
            Audit Your Video Packaging Before Filming.
          </h2>

          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
            Never spend 40 hours shooting and editing until you know your title and thumbnail will stop the scroll. Predict mobile CTR, 14:28 timestamp safe-zone clearance, and 30-second viewer bounce risk in 5 seconds.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <Link
              href="/dashboard/analyze"
              className="px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-lg hover:shadow-red-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Audit Your Video Package Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard/analyze?sample=tech_docker"
              className="px-5 py-3.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 text-neutral-200 hover:text-white text-sm font-semibold border border-neutral-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>⚡ Try Live Sample Demo (1-Click)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── P0 ONBOARDING CHECKLIST: GUIDED PATH TO ACTIVATION (Zeigarnik Effect) ─── */}
      <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-red-600" />
              <h2 className="text-base font-bold text-neutral-900">
                Creator Onboarding Checklist
              </h2>
            </div>
            <p className="text-xs text-neutral-500">
              Complete these 4 rapid steps to calibrate your channel packaging for maximum click-through rate.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="w-32 bg-neutral-100 h-2 rounded-full overflow-hidden">
              <div className="bg-red-600 h-full rounded-full transition-all duration-500" style={{ width: "25%" }} />
            </div>
            <span className="text-xs font-mono font-bold text-neutral-700">1 of 4 (25%)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Step 1: Completed */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-emerald-700">STEP 1</span>
              <span className="text-xs font-bold text-emerald-600">✓ Done</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900">Creator Studio Activated</h4>
            <p className="text-[11px] text-neutral-500">Workspace initialized with full OpenCV &amp; CatBoost engine access.</p>
          </div>

          {/* Step 2 */}
          <Link
            href="/dashboard/analyze"
            className="p-4 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 hover:bg-red-50/20 space-y-2 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-red-600">STEP 2</span>
              <span className="text-[11px] text-neutral-400 group-hover:text-red-600 font-bold">Action →</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
              Run First Video Package Audit
            </h4>
            <p className="text-[11px] text-neutral-500">Upload a thumbnail and title to test glanceability and CTR tier.</p>
          </Link>

          {/* Step 3 */}
          <Link
            href="/tools/youtube-feed-preview"
            className="p-4 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 hover:bg-red-50/20 space-y-2 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-red-600">STEP 3</span>
              <span className="text-[11px] text-neutral-400 group-hover:text-red-600 font-bold">Preview →</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
              Check 14:28 Duration Safe Zone
            </h4>
            <p className="text-[11px] text-neutral-500">Simulate dark-mode phone feed and ensure duration badge won\\'t cover text.</p>
          </Link>

          {/* Step 4 */}
          <Link
            href="/dashboard/analyze?sample=tech_docker"
            className="p-4 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 hover:bg-red-50/20 space-y-2 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-red-600">STEP 4</span>
              <span className="text-[11px] text-neutral-400 group-hover:text-red-600 font-bold">Audit Hook →</span>
            </div>
            <h4 className="text-xs font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
              Verify 30s Retention Hook
            </h4>
            <p className="text-[11px] text-neutral-500">Ensure video script delivers on the thumbnail premise in the first 30 seconds.</p>
          </Link>
        </div>
      </section>

      {/* ─── SECTION 1: HOW PREYT WORKS (Eliminates User Confusion) ─── */}'''

if old_after_header in content:
    content = content.replace(old_after_header, new_after_header, 1)

with open(dashboard_file, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] app/dashboard/page.tsx updated with Hero CTA and Onboarding Checklist.")
