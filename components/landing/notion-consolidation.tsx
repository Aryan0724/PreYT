import React from "react"
import Link from "next/link"
import { Smartphone, Eye, TrendingUp, ArrowRight } from "lucide-react"

export function NotionConsolidation() {
  const tools = [
    {
      icon: <Smartphone className="w-5 h-5 text-[#EE1122]" />,
      title: "Title Diagnostics",
      description: "Stop counting characters by hand in notes apps. Test character limits, front-loaded hooks, and mobile cutoff rules automatically.",
      tag: "Replaces spreadsheets"
    },
    {
      icon: <Eye className="w-5 h-5 text-[#0070F3]" />,
      title: "Feed Simulator",
      description: "Stop uploading unlisted videos just to see how they look. Preview thumbnails and titles on real iPhone and desktop feeds with dark mode contrast scoring.",
      tag: "Replaces Photoshop templates"
    },
    {
      icon: <TrendingUp className="w-5 h-5 text-[#107C41]" />,
      title: "Outlier Intelligence",
      description: "Stop endlessly scrolling competitor channels. Automatically detect videos outperforming channel baselines by 3x to 10x in your niche.",
      tag: "Replaces manual research"
    }
  ]

  return (
    <section className="py-20 bg-[#FAF9F6] border-b border-[#E8E7E4] text-[#191919]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header (Notion Style) */}
        <div className="max-w-2xl text-left mb-12">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-3">
            <span>CONSOLIDATION</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            More views. Fewer tools.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5A5A5A] leading-relaxed">
            Stop juggling spreadsheets, Photoshop safe-zone templates, and unlisted YouTube uploads. PreYT gives you one connected workspace for your entire packaging workflow.
          </p>
        </div>

        {/* 3-Column Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tools.map((tool, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white border border-[#E5E5E0] shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:border-[#191919] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] flex items-center justify-center shrink-0">
                    {tool.icon}
                  </div>
                  <span className="text-[11px] font-mono text-[#787774] bg-[#F1F1EF] px-2 py-0.5 rounded">
                    {tool.tag}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#111111] mb-2">
                  {tool.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5A5A5A] leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#EFEFEF]">
                <Link
                  href="/signup?intent=consolidation"
                  className="text-xs font-semibold text-[#191919] hover:underline flex items-center gap-1"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
