"use client"

import React, { useEffect, useState } from "react"
import { Check, Copy, Plug, Terminal, X } from "lucide-react"

const MCP_URL = "https://preyt.integralgroups.in/api/mcp"

const MCP_TOOLS = [
  { name: "preyt_analyze_packaging", desc: "Audit title & thumbnail + mobile 50c cutoff & contrast" },
  { name: "preyt_simulate_feed", desc: "Simulate a diverse YouTube Home/Search feed" },
  { name: "preyt_find_outliers", desc: "Find real breakout YouTube videos across creators" },
  { name: "preyt_generate_titles", desc: "Generate 4 grounded titles & spoken opening hooks" },
  { name: "preyt_topic_demand", desc: "Check real topic search demand & competition" },
]

const CONFIG_SNIPPETS: Record<"claude" | "cursor" | "chatgpt", { label: string; hint: string; code: string }> = {
  claude: {
    label: "Claude / Antigravity",
    hint: "Add to your Claude Desktop or Antigravity MCP config:",
    code: JSON.stringify(
      {
        mcpServers: {
          preyt: {
            url: MCP_URL,
          },
        },
      },
      null,
      2
    ),
  },
  cursor: {
    label: "Cursor / VS Code",
    hint: "Add to .cursor/mcp.json or your MCP client config:",
    code: JSON.stringify(
      {
        mcpServers: {
          preyt: {
            type: "http",
            url: MCP_URL,
          },
        },
      },
      null,
      2
    ),
  },
  chatgpt: {
    label: "ChatGPT / URL",
    hint: "Paste this MCP server endpoint into ChatGPT Apps / custom connector:",
    code: MCP_URL,
  },
}

interface McpConnectModalProps {
  open: boolean
  onClose: () => void
  onOpenWebChecker?: () => void
}

export function McpConnectModal({ open, onClose, onOpenWebChecker }: McpConnectModalProps) {
  const [clientTab, setClientTab] = useState<"claude" | "cursor" | "chatgpt">("claude")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const current = CONFIG_SNIPPETS[clientTab]

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.code).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mcp-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      style={{ zIndex: 1000 }}
    >
      <div
        className="auth-modal-card"
        style={{ maxWidth: "560px", width: "92vw", background: "#0d1017", color: "#f8fafc", border: "1px solid #242b3d" }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "14px" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, color: "#93c5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>
              <Plug size={13} />
              <span>PreYT MCP Server · Live</span>
            </div>
            <h3 id="mcp-modal-title" style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#fff" }}>
              Add PreYT inside Claude, ChatGPT &amp; Cursor
            </h3>
            <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#94a3b8", lineHeight: 1.5 }}>
              Run live outlier scans, mobile feed simulations, packaging audits, and title generation directly inside your AI chat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close MCP modal"
            style={{ background: "#1e2433", color: "#cbd5e1", border: "1px solid #2e374b", borderRadius: "8px", padding: "6px", cursor: "pointer" }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Client Tabs */}
        <div style={{ display: "flex", gap: "6px", marginBottom: "10px", flexWrap: "wrap" }}>
          {(["claude", "cursor", "chatgpt"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setClientTab(k)
                setCopied(false)
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                border: clientTab === k ? "1px solid #3b82f6" : "1px solid #273044",
                background: clientTab === k ? "#1d4ed8" : "#141925",
                color: clientTab === k ? "#fff" : "#cbd5e1",
              }}
            >
              {CONFIG_SNIPPETS[k].label}
            </button>
          ))}
        </div>

        <p style={{ margin: "0 0 8px", fontSize: "12px", color: "#94a3b8" }}>{current.hint}</p>

        <div style={{ position: "relative", borderRadius: "10px", background: "#07090e", border: "1px solid #232a3b", padding: "12px 14px", marginBottom: "14px" }}>
          <pre style={{ margin: 0, fontSize: "12px", color: "#a5f3fc", overflowX: "auto", fontFamily: "ui-monospace, SFMono-Regular, monospace" }}>
            {current.code}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            style={{
              position: "absolute",
              top: "8px",
              right: "8px",
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "5px 10px",
              borderRadius: "7px",
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
              background: copied ? "#059669" : "#1e293b",
              color: "#fff",
              border: "1px solid #334155",
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        {/* 5 Real MCP Tools */}
        <div style={{ marginBottom: "14px" }}>
          <div style={{ fontSize: "10.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#64748b", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
            <Terminal size={12} />
            <span>5 Live Tools Included</span>
          </div>
          <div style={{ display: "grid", gap: "6px" }}>
            {MCP_TOOLS.map((t) => (
              <div
                key={t.name}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: "10px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  background: "#131824",
                  border: "1px solid #1e2536",
                  fontSize: "11.5px",
                  flexWrap: "wrap",
                }}
              >
                <code style={{ color: "#93c5fd", fontWeight: 700 }}>{t.name}</code>
                <span style={{ color: "#94a3b8", fontSize: "11px" }}>{t.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", borderTop: "1px solid #1f2738", paddingTop: "12px", flexWrap: "wrap" }}>
          {onOpenWebChecker ? (
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenWebChecker()
              }}
              style={{ background: "transparent", color: "#94a3b8", border: "none", fontSize: "12px", fontWeight: 600, textDecoration: "underline", cursor: "pointer", padding: 0 }}
            >
              Or run a quick web check instead
            </button>
          ) : (
            <span />
          )}
          <a
            href="/dashboard"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "8px 14px",
              borderRadius: "9px",
              background: "#2563eb",
              color: "#fff",
              fontSize: "12px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Open PreYT Studio →
          </a>
        </div>
      </div>
    </div>
  )
}
