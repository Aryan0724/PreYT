import type { Metadata } from "next"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { PackagingAuditTool } from "@/components/tools/packaging-audit-tool"

export const metadata: Metadata = {
  title: "Free Pre-Upload Packaging Audit Studio | PreYT",
  description:
    "Audit your YouTube video title and thumbnail before hitting upload. Check mobile cutoff, timestamp corner overlap, and click readiness in seconds.",
}

export default function PackagingAuditPage() {
  return (
    <StandaloneToolShell
      badge="Pre-Upload Packaging Studio"
      title="Pre-Upload Packaging"
      accentTitle="Audit Studio"
      description="Combine title mobile cutoff checks, thumbnail visual inspection, and CTR readiness scoring before you publish."
    >
      <PackagingAuditTool />
    </StandaloneToolShell>
  )
}
