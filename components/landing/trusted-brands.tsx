export function TrustedBrands() {
  const niches = [
    "Faceless Video Essays", "Tech & Hardware Reviews", "Gaming & Esports", "Culinary & Cooking",
    "Educational & Science", "Finance & Market Commentary", "Interviews & Podcasts", "Coding & Product Demos",
    "Faceless Video Essays", "Tech & Hardware Reviews", "Gaming & Esports", "Culinary & Cooking",
  ]

  return (
    <section className="w-full py-12 bg-neutral-50 border-y border-neutral-200 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 mb-6 text-center">
        <p className="text-xs font-bold tracking-widest uppercase text-neutral-500">
          Format-Adaptive Intelligence for Diverse Creator Niches
        </p>
      </div>

      <div className="relative flex overflow-x-hidden" aria-hidden="true">
        <div className="flex items-center gap-12 whitespace-nowrap animate-[marquee_35s_linear_infinite]">
          {niches.map((niche, i) => (
            <span
              key={i}
              className="text-sm font-semibold tracking-wide text-neutral-400 hover:text-neutral-900 transition-colors cursor-default"
            >
              {niche}
            </span>
          ))}
        </div>
        {/* Soft edge fades */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-neutral-50 to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-neutral-50 to-transparent pointer-events-none" />
      </div>
    </section>
  )
}
