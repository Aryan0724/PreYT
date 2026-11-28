import Link from "next/link"

const TOOL_LINKS = [
  { href: "/youtube-thumbnail-tester", label: "Compare two thumbnails" },
  { href: "/youtube-title-analyzer", label: "Check a title for mobile cutoff" },
  { href: "/youtube-content-gap-finder", label: "Find a content gap" },
  { href: "/youtube-video-idea-generator", label: "Generate video ideas" },
]

function firstToolFor(postSlug: string): number {
  if (/title|truncat|headline/.test(postSlug)) return 1
  if (/thumbnail|contrast|safe-zone|blurry/.test(postSlug)) return 0
  if (/gap|niche|research/.test(postSlug)) return 2
  if (/idea|topic|generate/.test(postSlug)) return 3
  return 0
}

/** A small, relevant toolkit strip at the end of each article. */
export function RelatedToolLinks({ postSlug = "" }: { postSlug?: string }) {
  const primary = firstToolFor(postSlug)
  const ordered = [TOOL_LINKS[primary], ...TOOL_LINKS.filter((_, i) => i !== primary)].slice(0, 3)

  return (
    <div className="my-8 rounded-2xl border border-neutral-200 bg-white p-5">
      <p className="mb-3 text-[10px] font-mono font-bold uppercase tracking-widest text-red-600">
        Free tools for this topic
      </p>
      <div className="flex flex-wrap gap-2">
        {ordered.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-red-300 hover:text-red-700"
          >
            {tool.label} &rarr;
          </Link>
        ))}
      </div>
    </div>
  )
}
