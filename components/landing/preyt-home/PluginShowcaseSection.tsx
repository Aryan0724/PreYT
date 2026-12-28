"use client"

import React, { useState } from "react"
import { Check, Chrome, Copy, Plug, ShieldCheck, Sparkles } from "lucide-react"

const MCP_URL = "https://preyt.integralgroups.in/api/mcp"

const TOOLS = [
  "preyt_analyze_packaging",
  "preyt_simulate_feed",
  "preyt_find_outliers",
  "preyt_generate_titles",
  "preyt_topic_demand",
]

interface PluginShowcaseSectionProps {
  onOpenMcpModal: () => void
}

export function PluginShowcaseSection({ onOpenMcpModal }: PluginShowcaseSectionProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(MCP_URL).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section
      id="plugins"
      style={{
        maxWidth: "1120px",
        margin: "0 auto",
        padding: "72px 20px",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 38px" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "5px 12px",
            borderRadius: "999px",
            background: "rgba(37, 99, 235, 0.16)",
            border: "1px solid rgba(59, 130, 246, 0.35)",
            color: "#93c5fd",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            marginBottom: "14px",
          }}
        >
          <Sparkles size={12} />
          <span>Plugins &amp; Integrations</span>
        </span>
        <h2
          style={{
            margin: "0 0 12px",
            fontSize: "clamp(26px, 4vw, 38px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: "#ffffff",
            lineHeight: 1.15,
          }}
        >
          Use PreYT inside your AI &amp; directly on YouTube
        </h2>
        <p style={{ margin: 0, fontSize: "15px", color: "#94a3b8", lineHeight: 1.6 }}>
          Stop switching tabs. Connect PreYT&apos;s live MCP server to Claude, ChatGPT, or Cursor — and inspect any video with our YouTube Chrome Extension.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Card 1: PreYT MCP Plugin */}
        <div
          style={{
            borderRadius: "20px",
            background: "linear-gradient(180deg, #131926 0%, #0d111a 100%)",
            border: "1px solid rgba(59, 130, 246, 0.35)",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "20px",
          }}
        >
          <div style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
              <span
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  background: "rgba(37, 99, 235, 0.2)",
                  border: "1px solid rgba(59, 130, 246, 0.35)",
                  color: "#60a5fa",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Plug size={20} />
              </span>
              <span
                style={{
                  fontSize: "10.5px",
                  fontWeight: 700,
                  padding: "3px 9px",
                  borderRadius: "999px",
                  background: "rgba(16, 185, 129, 0.14)",
                  color: "#34d399",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                }}
              >
                Live Endpoint
              </span>
            </div>

            <div>
              <h3 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#fff" }}>
                PreYT MCP Server
              </h3>
              <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8", lineHeight: 1.55 }}>
                Connect Claude, ChatGPT, Cursor, or Antigravity to real YouTube outlier search, packaging audits, feed simulation, and title generation.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
                padding: "9px 12px",
                borderRadius: "10px",
                background: "#070a10",
                border: "1px solid #242c3e",
              }}
            >
              <code style={{ fontSize: "11.5px", color: "#a5f3fc", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {MCP_URL}
              </code>
              <button
                type="button"
                onClick={handleCopyUrl}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 9px",
                  borderRadius: "6px",
                  background: copied ? "#059669" : "#1e293b",
                  border: "1px solid #334155",
                  color: "#fff",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {TOOLS.map((t) => (
                <code
                  key={t}
                  style={{
                    fontSize: "10.5px",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    background: "#151b29",
                    border: "1px solid #263046",
                    color: "#bfdbfe",
                  }}
                >
                  {t}
                </code>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenMcpModal}
            style={{
              width: "100%",
              padding: "11px 16px",
              borderRadius: "11px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Connect PreYT MCP (Copy Config) →
          </button>
        </div>

        {/* Card 2: PreYT Chrome Extension + OAuth Channel Calibration */}
        <div
          style={{
            borderRadius: "20px",
            background: "linear-gradient(180deg, #131926 0%, #0d111a 100%)",
            border: "1px solid #273046",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "20px",
          }}
        >
          <div style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
              <span
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  background: "rgba(239, 68, 68, 0.16)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#f87171",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Chrome size={20} />
              </span>
              <span
                style={{
                  fontSize: "10.5px",
                  fontWeight: 700,
                  padding: "3px 9px",
                  borderRadius: "999px",
                  background: "rgba(148, 163, 184, 0.14)",
                  color: "#cbd5e1",
                  border: "1px solid rgba(148, 163, 184, 0.25)",
                }}
              >
                v1.1.0 · Chrome Extension
              </span>
            </div>

            <div>
              <h3 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#fff" }}>
                YouTube Watch-Page Extension
              </h3>
              <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8", lineHeight: 1.55 }}>
                Auto-mounts a Watch Scorecard directly in YouTube&apos;s right sidebar plus a pre-publish mobile cutoff &amp; safe-zone gate inside YouTube Studio.
              </p>
            </div>

            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "12.5px", color: "#cbd5e1", lineHeight: 1.75 }}>
              <li>#X of last 10 rank, outlier ratio &amp; Views/Hr (VPH)</li>
              <li>Clickable hook landing beats &amp; transcript pacing</li>
              <li>50-char mobile title cutoff &amp; duration safe-zone box</li>
              <li>Unanswered viewer questions mined from comments</li>
            </ul>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11.5px", color: "#94a3b8" }}>
              <ShieldCheck size={14} color="#34d399" />
              <span>Works alongside official read-only Google OAuth channel sync.</span>
            </div>
          </div>

          <a
            href="/dashboard/channel"
            style={{
              width: "100%",
              padding: "11px 16px",
              borderRadius: "11px",
              background: "#1e293b",
              color: "#f8fafc",
              border: "1px solid #334155",
              fontSize: "13px",
              fontWeight: 700,
              textAlign: "center",
              textDecoration: "none",
              display: "block",
            }}
          >
            Connect Your YouTube Channel →
          </a>
        </div>
      </div>
    </section>
  )
}
