"use client"

import React from "react"
import type { CreatorVideoItem } from "@/lib/creator-intelligence/types"
import { formatCompact } from "@/lib/creator-intelligence/scoring"

export function ScoreRing({
  score,
  grade,
  size = 112,
}: {
  score: number
  grade: string
  size?: number
}) {
  const clamped = Math.max(0, Math.min(100, score))
  const strokeWidth = 8
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - clamped / 100)

  const strokeColor =
    clamped >= 82
      ? "#10B981"
      : clamped >= 65
      ? "#38BDF8"
      : clamped >= 50
      ? "#F59E0B"
      : "#F43F5E"

  const glowColor =
    clamped >= 82
      ? "rgba(16,185,129,0.35)"
      : clamped >= 65
      ? "rgba(56,189,248,0.35)"
      : clamped >= 50
      ? "rgba(245,158,11,0.35)"
      : "rgba(244,63,94,0.35)"

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Overall creator score ${clamped} out of 100, grade ${grade}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 drop-shadow-sm"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="rgba(255,255,255,0.03)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)",
            filter: `drop-shadow(0 0 8px ${glowColor})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-black leading-none text-white tabular-nums tracking-tight">
          {clamped}
        </span>
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300 mt-1">
          Grade {grade}
        </span>
      </div>
    </div>
  )
}

export function ChannelDnaRadar({
  axes,
}: {
  axes: Array<{ label: string; score: number }>
}) {
  const size = 320
  const cx = size / 2
  const cy = size / 2
  const maxR = 112
  const n = axes.length
  if (n < 3) return null

  const pointAt = (i: number, radius: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    }
  }

  const rings = [25, 50, 75, 100]
  const dataPoints = axes.map((a, i) => pointAt(i, (Math.max(8, a.score) / 100) * maxR))
  const dataPath = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[320px] mx-auto select-none"
      role="img"
      aria-label="Channel DNA 8-axis score radar chart"
    >
      {rings.map((ring) => {
        const pts = axes
          .map((_, i) => pointAt(i, (ring / 100) * maxR))
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(" ")
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth={ring === 100 ? 1.5 : 1}
          />
        )
      })}

      {axes.map((_, i) => {
        const end = pointAt(i, maxR)
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth={1}
          />
        )
      })}

      <polygon
        points={dataPath}
        fill="rgba(239,68,68,0.18)"
        stroke="#EF4444"
        strokeWidth={2.5}
      />

      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={4.2}
          fill="#EF4444"
          stroke="#FFFFFF"
          strokeWidth={1.5}
        />
      ))}

      {axes.map((a, i) => {
        const lbl = pointAt(i, maxR + 28)
        return (
          <g key={a.label}>
            <text
              x={lbl.x}
              y={lbl.y - 4}
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-semibold"
            >
              {a.label}
            </text>
            <text
              x={lbl.x}
              y={lbl.y + 9}
              textAnchor="middle"
              className="fill-slate-950 text-[10px] font-black font-mono"
            >
              {a.score}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function ViewsTrendChart({
  videos,
  medianViews,
}: {
  videos: CreatorVideoItem[]
  medianViews: number
}) {
  const ordered = [...videos]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(-24)

  if (ordered.length === 0) {
    return (
      <div className="h-44 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
        No public uploads available for trend plotting.
      </div>
    )
  }

  const maxV = Math.max(medianViews * 1.4, ...ordered.map((v) => v.views), 1)
  const medPct = Math.min(95, (medianViews / maxV) * 100)

  return (
    <div className="space-y-2.5">
      <div className="relative h-48 pt-4 pb-1 flex items-end gap-1.5 border-b border-slate-200">
        {/* Median reference line */}
        <div
          className="absolute left-0 right-0 border-t border-dashed border-slate-400 pointer-events-none z-10"
          style={{ bottom: `${medPct}%` }}
        >
          <span className="absolute right-0 -top-4 px-1.5 py-0.5 rounded bg-slate-900 text-white text-[9px] font-mono font-bold">
            MEDIAN {formatCompact(medianViews)}
          </span>
        </div>

        {ordered.map((v) => {
          const pct = Math.max(4, Math.min(100, (v.views / maxV) * 100))
          const isBreakout = v.performanceMultiple >= 2
          const isWeak = v.performanceMultiple < 0.7
          return (
            <a
              key={v.videoId}
              href={`https://www.youtube.com/watch?v=${v.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              title={`${v.title} — ${formatCompact(v.views)} views (${v.performanceMultiple}× median)`}
              className="flex-1 h-full flex items-end group relative"
            >
              <div
                className={`w-full rounded-t-md transition-all ${
                  isBreakout
                    ? "bg-emerald-500 group-hover:bg-emerald-600"
                    : isWeak
                    ? "bg-amber-300 group-hover:bg-amber-400"
                    : "bg-slate-800 group-hover:bg-red-600"
                }`}
                style={{ height: `${pct}%` }}
              />
            </a>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>Oldest → Latest ({ordered.length} uploads)</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Breakout (≥2×)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-800" /> Normal
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-300" /> Below 0.7×
          </span>
        </div>
      </div>
    </div>
  )
}
