import type { Metadata } from "next"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"
import { HookCheckerTool } from "@/components/tools/hook-checker-tool"

export const metadata: Metadata = {
  title: "First 30s Hook & Intro Retention Checker | PreYT",
  description:
    "Check whether your opening 30 seconds match your YouTube video title promise and catch early viewer drop-off triggers.",
}

export default function HookCheckerPage() {
  return (
    <StandaloneToolShell
      badge="BLOG READER TOOL · 3 FREE RUNS"
      title="First 30-Second Hook"
      accentTitle="& Retention Check"
      description="Paste your video title and opening intro script to see if your first 30 seconds deliver on what viewers clicked for."
    >
      <HookCheckerTool />
    </StandaloneToolShell>
  )
}
