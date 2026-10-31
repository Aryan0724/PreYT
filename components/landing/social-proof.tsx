import Link from "next/link"
import { Check, ArrowRight, ShieldCheck, CheckCircle2, Smartphone, Eye, Sparkles } from "lucide-react"

const packagingPrinciples = [
  {
    title: "Mobile Viewport Truncation",
    category: "TITLE AUDIT",
    description: "Over 70% of YouTube watch time originates on mobile devices. When titles exceed 48 characters, YouTube truncates the end with ellipses ('...'). PreYT ensures your primary hook is 100% visible before the cutoff.",
    metric: "48-Char Safe Zone",
    focus: "Prevents Hidden Hooks"
  },
  {
    title: "Dark Theme Edge Contrast",
    category: "THUMBNAIL CONTRAST",
    description: "Most smartphone users browse YouTube on Dark Theme (#0F0F0F). Dark edges cause thumbnails to vanish into the background feed. PreYT measures perimeter luminance to guarantee visual separation.",
    metric: "High Perimeter Contrast",
    focus: "Prevents Feed Blending"
  },
  {
    title: "Timestamp Collision Protection",
    category: "SAFE ZONE CHECK",
    description: "YouTube stamps the video duration badge in the bottom-right corner of every thumbnail. PreYT scans the badge area to ensure key facial expressions, punchlines, and focal elements remain fully visible.",
    metric: "Bottom-Right Clearance",
    focus: "Zero Occluded Punchlines"
  },
]

const stats = [
  { value: "< 60s", label: "Diagnostic Check", desc: "Full audit before you record" },
  { value: "48-Char", label: "Mobile Safe Zone", desc: "Front-loaded curiosity hooks" },
  { value: "100%", label: "Creator Controlled", desc: "Zero password storage · Official OAuth" },
  { value: "6 Rules", label: "Packaging Diagnostics", desc: "Contrast, safe zones & clarity" },
]

export function SocialProof() {
  return (
    <section className="py-24 bg-neutral-50/70 border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-mono uppercase tracking-wider">
            <span>[ PACKAGING METHODOLOGY ]</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-neutral-950 tracking-tight">
            Grounded diagnostics. <br />
            <span className="curved-underline">Fix issues before you film.</span>
          </h2>
          <p className="text-base text-neutral-600">
            PreYT checks the structural reasons why videos underperform on mobile feeds.
          </p>
        </div>

        {/* 3-Column Creator Principles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {packagingPrinciples.map((p, i) => (
            <div
              key={i}
              className="rounded-2xl p-6 sm:p-7 bg-white border border-neutral-200/90 card-shadow flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    {p.category}
                  </span>
                  <span className="text-neutral-500 font-mono text-xs">
                    {p.focus}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-neutral-900">
                  {p.title}
                </h3>

                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                  {p.description}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-neutral-100 flex items-center justify-between text-xs font-medium">
                <span className="font-mono text-neutral-800 font-semibold">{p.metric}</span>
                <span className="text-emerald-600 font-mono text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Automated Check
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Real Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 border-t border-neutral-200">
          {stats.map((s, i) => (
            <div key={i} className="text-center space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-950 font-mono tracking-tight">
                {s.value}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-neutral-800">
                {s.label}
              </div>
              <div className="text-[11px] text-neutral-500 font-mono">
                {s.desc}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
