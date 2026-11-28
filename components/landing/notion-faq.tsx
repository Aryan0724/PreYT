"use client"

import React, { useState } from "react"
import { ChevronDown } from "lucide-react"

export function NotionFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const faqs = [
    {
      q: "Why does title length matter so much on mobile?",
      a: "Over 75% of YouTube impressions originate on mobile devices (iOS & Android apps). When a title exceeds 54 characters, YouTube inserts an ellipsis ('...') and truncates the remaining words. If your curiosity hook or primary payoff keyword is at the end of a 70-character title, mobile scrollers will never see it."
    },
    {
      q: "Does PreYT need access to manage or edit my YouTube channel?",
      a: "No, never. PreYT operates strictly as an pre-upload audit tool and uses only public YouTube metadata. We never request edit, upload, or channel manager permissions. Your channel remains 100% secure in your hands."
    },
    {
      q: "How does the Dark Mode contrast checker work?",
      a: "The vast majority of YouTube viewers browse in Dark Mode (#0F0F0F background). PreYT calculates the edge luminance delta and color separation of your thumbnail against YouTube's dark theme. If your subject lacks rim lighting or edge separation, it flags the thumbnail as 'muddy' before you publish."
    },
    {
      q: "How is PreYT different from vidIQ or TubeBuddy?",
      a: "vidIQ and TubeBuddy are post-upload SEO keyword tagging tools built for the 2017 search era. Modern YouTube is driven by Browse Features and Suggested Feeds, where CTR and packaging synergy decide 90% of your reach. PreYT focuses solely on pre-upload packaging diagnostics: mobile cutoffs, thumbnail contrast, and title curiosity."
    },
    {
      q: "Can I use PreYT if I don't have a YouTube channel yet?",
      a: "Yes! Anyone can paste a title and drop in a thumbnail image to immediately simulate feeds and evaluate readiness scores. You don't even need to connect a Google account to try your first audit."
    }
  ]

  return (
    <section className="py-20 bg-white text-[#191919]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-medium text-[#4D4D4D] mb-3">
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#111111]">
            Everything you need to know.
          </h2>
        </div>

        {/* Accordion */}
        <div className="divide-y divide-[#EFEFEF] border-t border-b border-[#EFEFEF]">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx
            return (
              <div key={idx} className="py-4">
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left gap-4 font-semibold text-sm text-[#191919] hover:text-black transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#787774] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="mt-2.5 text-xs text-[#5A5A5A] leading-relaxed animate-in fade-in duration-150 pr-6">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
