"use client"

import React, { useState } from "react"
import { Play } from "lucide-react"

export function NotionVideo() {
  const [isPlaying, setIsPlaying] = useState(false)
  const videoId = process.env.NEXT_PUBLIC_INTRO_VIDEO_ID || "ZxDEOgFOfy4"

  return (
    <section id="video-walkthrough" className="py-20 bg-white border-b border-[#E8E7E4] text-[#191919]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Section Header */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-3">
          <span>PRODUCT WALKTHROUGH</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
          From draft to data-backed packaging in 60 seconds.
        </h2>

        <p className="mt-3 text-sm sm:text-base text-[#5A5A5A] max-w-xl mx-auto leading-relaxed">
          Watch how PreYT tests titles on live mobile feeds, calculates dark-mode contrast, and flags cutoffs before you publish.
        </p>

        {/* Video Player Box */}
        <div className="mt-10 relative rounded-2xl overflow-hidden border border-[#E5E5E0] bg-[#0F0F0F] shadow-[0_8px_30px_rgba(0,0,0,0.06)] aspect-video">
          {isPlaying ? (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
              title="PreYT Product Walkthrough"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div
              onClick={() => setIsPlaying(true)}
              className="w-full h-full relative cursor-pointer group flex items-center justify-center"
            >
              <img
                src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                alt="Walkthrough Preview"
                className="w-full h-full object-cover filter brightness-90 group-hover:brightness-100 transition-all duration-300"
                onError={(e) => {
                  // Fallback image if maxres isn't available
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1280&q=80"
                }}
              />

              {/* Play Button Overlay (Notion Style) */}
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-[#191919] shadow-xl flex items-center justify-center pl-1 group-hover:scale-105 transition-transform duration-200">
                  <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current text-[#191919]" />
                </div>
              </div>

              <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-sm text-xs font-medium text-white">
                ▶ Watch 1-minute live demo
              </div>
            </div>
          )}
        </div>

      </div>
    </section>
  )
}
