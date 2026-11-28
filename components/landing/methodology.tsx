import Link from "next/link"
import { Check, X } from "lucide-react"

const comparisons = [
  {
    capability: "Title Optimization",
    traditional: "Drafting by feel, then asking the team in Slack",
    preyt: "Checks mobile truncation, length, power words and clarifier tags in the browser",
  },
  {
    capability: "Mobile Feed Safety",
    traditional: "Assuming the desktop preview is what viewers see",
    preyt: "Previews the title at phone width and shows where it truncates",
  },
  {
    capability: "Thumbnail Contrast",
    traditional: "Judging the image in isolation inside Photoshop or Figma",
    preyt: "Samples focal contrast and luminance at feed size, including the timestamp zone",
  },
  {
    capability: "Topic Selection",
    traditional: "Producing videos on topics the niche has already covered",
    preyt: "Surfaces recurring questions and gaps from public search and comment signals",
  },
  {
    capability: "Title-to-Content Match",
    traditional: "Finding out about a promise mismatch after publishing",
    preyt: "Compares the title's promise with the opening transcript before you film",
  },
]

export function Methodology() {
  return (
    <section id="methodology" className="py-24 bg-neutral-50/50 border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 space-y-3">
          <div className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-wider">
            [ METHODOLOGY COMPARISON ]
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-950 tracking-tight">
            Repeatable checks vs. intuition-based guesswork.
          </h2>
          <p className="text-base text-neutral-600 max-w-2xl font-normal leading-relaxed">
            What each check measures, and what it deliberately does not claim to predict.
          </p>
        </div>

        {/* Structured Comparison Table */}
        <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200 font-mono text-neutral-500 text-xs">
              <tr>
                <th className="py-3.5 px-5 font-semibold w-1/4">CAPABILITY</th>
                <th className="py-3.5 px-5 font-semibold w-3/8 text-neutral-400">TRADITIONAL WORKFLOW</th>
                <th className="py-3.5 px-5 font-semibold w-3/8 text-red-600 font-bold">PREYT CHECK</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-700">
              {comparisons.map((row, idx) => (
                <tr key={idx} className="hover:bg-neutral-50/60 transition-colors">
                  <td className="py-4 px-5 font-bold text-neutral-900 align-top">
                    {row.capability}
                  </td>
                  <td className="py-4 px-5 text-neutral-500 align-top">
                    <div className="flex items-start gap-2">
                      <X className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                      <span>{row.traditional}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-neutral-950 font-medium align-top bg-red-50/10">
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{row.preyt}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Evidence boundary */}
        <div className="mt-12 p-7 rounded-2xl bg-white border border-neutral-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1 max-w-2xl">
            <p className="text-sm text-neutral-800 leading-relaxed font-normal">
              PreYT does not publish customer CTR claims it cannot verify. The table above
              describes what the tools check; your own analytics decide whether a change worked.
            </p>
            <div className="text-xs text-neutral-500 pt-1">
              No invented benchmarks, testimonials or before/after numbers.
            </div>
          </div>

          <Link
            href="/signup"
            className="shrink-0 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Run a free audit
          </Link>
        </div>
      </div>
    </section>
  )
}
