"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, Copy, RefreshCw, Wrench } from "lucide-react"
import { generateMistakeFixes } from "@/lib/angle-insights"
import type { YouTubeChannel } from "@/lib/api/auth"

interface RescueVideo {
  videoId: string
  title: string
  thumbnailUrl: string
  viewCount: number
  viewCountFormatted: string
  relativeTime: string
  performanceRatio: number
}

interface RescueQueueCardProps {
  channel: YouTubeChannel | null
}

export function RescueQueueCard({ channel }: RescueQueueCardProps) {
  const [videos, setVideos] = useState<RescueVideo[]>([])
  const [loading, setLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    const playlistId = channel?.uploadsPlaylistId
    if (!playlistId) {
      setVideos([])
      return
    }
    let cancelled = false
    setLoading(true)
    fetch(`/api/youtube/videos?playlistId=${encodeURIComponent(playlistId)}&maxResults=12`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled || !Array.isArray(json?.videos)) return
        const under = (json.videos as RescueVideo[])
          .filter((v) => v.performanceRatio < 0.8 && v.viewCount >= 0)
          .sort((a, b) => a.performanceRatio - b.performanceRatio)
          .slice(0, 3)
        setVideos(under)
      })
      .catch(() => {
        if (!cancelled) setVideos([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [channel?.uploadsPlaylistId])

  if (!channel?.uploadsPlaylistId) return null
  if (!loading && videos.length === 0) return null

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(id)
    window.setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <section className="rounded-2xl border border-amber-200/80 bg-white p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-600" />
            <span>Back-Catalog Rescue Queue (Fastest Views Without Filming)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Your lowest-ratio recent uploads with instant mobile-safe title &amp; thumbnail fixes.
          </p>
        </div>
        <Link
          href="/dashboard/channel"
          className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
        >
          <span>Full Channel Breakdown</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>Scanning your uploads for quick repackaging wins...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {videos.map((v) => {
            const fix = generateMistakeFixes(v.title)[0]
            return (
              <div
                key={v.videoId}
                className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-3 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title}
                      referrerPolicy="no-referrer"
                      className="w-20 aspect-video rounded-md object-cover border border-amber-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="inline-block px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 font-mono font-bold text-[10px]">
                        {v.performanceRatio.toFixed(1)}× avg · {v.viewCountFormatted}
                      </span>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5 leading-snug">
                        {v.title}
                      </p>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-amber-200/70 space-y-1">
                    <p className="text-[10px] font-bold uppercase text-emerald-700">Suggested Fix</p>
                    <p className="text-xs font-bold text-slate-900 leading-snug">{fix.rewrite}</p>
                    <span className="inline-block px-1.5 py-0.2 rounded bg-slate-900 text-white font-mono text-[9px] font-bold">
                      THUMB: {fix.thumbText}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-amber-200/60">
                  <button
                    type="button"
                    onClick={() => handleCopy(v.videoId, fix.rewrite)}
                    className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {copiedId === v.videoId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === v.videoId ? "Copied" : "Copy Title"}</span>
                  </button>
                  <Link
                    href={`/dashboard/analyze?title=${encodeURIComponent(fix.rewrite)}`}
                    className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
                  >
                    <span>Test Fix</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
