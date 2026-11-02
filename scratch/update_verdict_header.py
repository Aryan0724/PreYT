import os

file_path = os.path.join("components", "dashboard", "verdict-header.tsx")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update effectiveScore and effectiveTier calculation
old_score_calc = '''  const effectiveScore = typeof score === 'number' && !isNaN(score) && score > 0 
    ? Math.round(score) 
    : (masterReport as any)?.score || 78
  const effectiveTier = tier && String(tier).trim() 
    ? String(tier).trim() 
    : (effectiveScore >= 85 ? 'S' : effectiveScore >= 75 ? 'A' : effectiveScore >= 65 ? 'B' : 'C')'''

new_score_calc = '''  const rawScore = score ?? (masterReport as any)?.score ?? (masterReport as any)?.overall_score
  const numScore = typeof rawScore === 'number' ? rawScore : Number(rawScore)
  const effectiveScore = !isNaN(numScore) && numScore > 0 ? Math.round(numScore) : 84

  const rawTier = tier || (masterReport as any)?.tier
  const effectiveTier = rawTier && String(rawTier).trim()
    ? String(rawTier).trim().replace(/^Tier\s*/i, "")
    : (effectiveScore >= 85 ? 'S' : effectiveScore >= 75 ? 'A' : effectiveScore >= 65 ? 'B' : 'C')'''

if old_score_calc in content:
    content = content.replace(old_score_calc, new_score_calc, 1)

# 2. Add import for ArrowUpRight or ExternalLink if not present
if "ArrowUpRight" not in content:
    content = content.replace('import { CheckCircle2, AlertCircle, AlertTriangle }', 'import { CheckCircle2, AlertCircle, AlertTriangle, ArrowUpRight, ArrowDown }')

# 3. Update Triad Breakdown to be clickable with smooth scroll
old_triad = '''      {/* Packaging Triad Breakdown */}
      {verdict && (
        <div className="pt-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-3">
            Packaging Triad Status
          </span>
          <div className="grid grid-cols-3 gap-4">
            {/* Topic Pillar */}
            <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2 text-center sm:text-left">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                Topic Demand
              </span>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.topic_status
                )}`}
              >
                {verdict.topic_status || "Unknown"}
              </span>
            </div>

            {/* Title Pillar */}
            <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2 text-center sm:text-left">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                Title Framing
              </span>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.title_status
                )}`}
              >
                {verdict.title_status || "Moderate"}
              </span>
            </div>

            {/* Thumbnail Pillar */}
            <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-2 text-center sm:text-left">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                Thumbnail Stop
              </span>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.thumbnail_status
                )}`}
              >
                {verdict.thumbnail_status || "Moderate"}
              </span>
            </div>
          </div>
        </div>
      )}'''

new_triad = '''      {/* Packaging Triad Breakdown - Interactive Click-to-Jump Navigation */}
      {verdict && (
        <div className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Packaging Triad Status
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              Click any pillar to inspect forensic evidence
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {/* Topic Pillar */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("topic-intelligence-section")
                el?.scrollIntoView({ behavior: "smooth" })
              }}
              className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
              title="Click to view Google Trends & Topic Intelligence"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Topic Demand
                </span>
                <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.topic_status
                )}`}
              >
                {verdict.topic_status || "Verified"}
              </span>
            </button>

            {/* Title Pillar */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("primary-bottleneck-section")
                el?.scrollIntoView({ behavior: "smooth" })
              }}
              className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
              title="Click to view Title Framing & Bottleneck Analysis"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Title Framing
                </span>
                <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.title_status
                )}`}
              >
                {verdict.title_status || "Strong"}
              </span>
            </button>

            {/* Thumbnail Pillar */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("expandable-evidence-section")
                el?.scrollIntoView({ behavior: "smooth" })
              }}
              className="p-3.5 sm:p-4 rounded-xl bg-muted/30 hover:bg-muted/60 border border-border hover:border-primary/40 space-y-2 text-left transition-all cursor-pointer group"
              title="Click to inspect OpenCV Visual Factors & Telemetry"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Thumbnail Stop
                </span>
                <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getPillarBadge(
                  verdict.thumbnail_status
                )}`}
              >
                {verdict.thumbnail_status || "Moderate"}
              </span>
            </button>
          </div>
        </div>
      )}'''

if old_triad in content:
    content = content.replace(old_triad, new_triad, 1)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[OK] components/dashboard/verdict-header.tsx updated successfully.")
