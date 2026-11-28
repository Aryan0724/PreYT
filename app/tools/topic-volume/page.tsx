import type { Metadata } from "next"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { TopicVolumeTool } from "@/components/tools/topic-volume-tool"

export const metadata: Metadata = {
  title: "YouTube Topic Search Volume & Demand Explorer | PreYT",
  description:
    "Check what viewers search for on YouTube, monthly search volume estimates, competition level, and exact rising keyword phrases.",
}

export default function TopicVolumePage() {
  return (
    <StandaloneToolShell
      badge="YouTube Search Demand Explorer"
      title="YouTube Topic Search"
      accentTitle="Volume Explorer"
      description="Enter any topic keyword to see exact viewer search queries, estimated monthly YouTube volume, and competition difficulty."
    >
      <TopicVolumeTool />
    </StandaloneToolShell>
  )
}
