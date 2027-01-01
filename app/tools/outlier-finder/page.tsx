import type { Metadata } from "next"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { OutlierFinderTool } from "@/components/tools/outlier-finder-tool"

export const metadata: Metadata = {
  title: "YouTube Outlier & Breakout Video Finder",
  description:
    "Find real YouTube videos outperforming their channel's average views in any niche so you can study their titles and thumbnails.",
}

export default function OutlierFinderPage() {
  return (
    <StandaloneToolShell
      badge="Niche Breakout Video Scanner"
      title="Outliers & Breakout"
      accentTitle="Packaging Finder"
      description="Search any niche to spot real YouTube uploads outperforming their channel average and inspect the packaging behind the spike."
    >
      <OutlierFinderTool />
    </StandaloneToolShell>
  )
}
