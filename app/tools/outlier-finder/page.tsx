import type { Metadata } from "next"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { OutlierFinderTool } from "@/components/tools/outlier-finder-tool"

export const metadata: Metadata = {
  title: "YouTube Outlier & Breakout Video Finder | PreYT",
  description:
    "Discover real YouTube videos getting 3x to 40x their channel average views in any niche so you can study proven title and thumbnail patterns.",
}

export default function OutlierFinderPage() {
  return (
    <StandaloneToolShell
      badge="BLOG READER TOOL · 3 FREE RUNS"
      title="Outliers & Breakout"
      accentTitle="Packaging Finder"
      description="Search any niche to spot real YouTube uploads outperforming their channel average and inspect the packaging behind the spike."
    >
      <OutlierFinderTool />
    </StandaloneToolShell>
  )
}
