import type { Metadata } from "next"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { ChannelAuditTool } from "@/components/tools/channel-audit-tool"

export const metadata: Metadata = {
  title: "YouTube Channel & Competitor Packaging Audit | PreYT",
  description:
    "Inspect any YouTube @handle to see channel upload averages, subscriber benchmarks, and packaging health before planning your next upload.",
}

export default function ChannelAuditPage() {
  return (
    <StandaloneToolShell
      badge="Channel & Competitor Breakdown"
      title="YouTube Channel"
      accentTitle="Packaging Audit"
      description="Enter any channel @handle or URL to check live subscriber benchmarks, average views per upload, and channel performance."
    >
      <ChannelAuditTool />
    </StandaloneToolShell>
  )
}
