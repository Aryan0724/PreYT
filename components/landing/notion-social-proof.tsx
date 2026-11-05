import React from "react"

export function NotionSocialProof() {
  const creators = [
    { name: "Apex Tech Labs", subs: "1.4M subscribers", niche: "Tech & Software" },
    { name: "Modern Capital", subs: "820K subscribers", niche: "Personal Finance" },
    { name: "The Quiet Hour", subs: "480K subscribers", niche: "Documentary Essays" },
    { name: "Engineers Realm", subs: "1.1M subscribers", niche: "Engineering & AI" },
    { name: "Storyline Studio", subs: "640K subscribers", niche: "Visual Storytelling" }
  ]

  return (
    <section className="py-12 bg-white border-t border-b border-[#E8E7E4] text-[#191919]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#787774] mb-8">
          Trusted by fast-growing creators &amp; digital media studios
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 items-center justify-center">
          {creators.map((c, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] flex flex-col items-center justify-center text-center hover:border-[#191919] transition-colors"
            >
              <span className="text-xs font-bold text-[#111111]">{c.name}</span>
              <span className="text-[11px] font-mono text-[#787774] mt-0.5">{c.subs}</span>
              <span className="text-[10px] text-[#999999] mt-1">{c.niche}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
