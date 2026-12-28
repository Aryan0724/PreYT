"use client"

import { useState } from "react"
import { Plus, Minus, HelpCircle, ShieldCheck } from "lucide-react"
import { FaqSchema } from "@/components/seo/json-ld"

const faqs = [
  {
    question: "Do I need to connect my YouTube channel or grant channel permissions?",
    answer: "You can run quick checks with just a title, thumbnail, or public @handle — no password required. For tailored Channel Calibration and baseline-adjusted outlier scoring, you can optionally connect your channel via official read-only Google OAuth."
  },
  {
    question: "How does PreYT evaluate packaging before a video is published?",
    answer: "PreYT benchmarks your draft title and thumbnail against empirical mobile feed heuristics: measuring exact 54-character mobile viewport cutoff boundaries, testing subject luminance isolation against YouTube's dark mode (#0F0F0F), verifying duration clock safe-zones, and analyzing linguistic tension to ensure your hook is front-loaded."
  },
  {
    question: "How is PreYT different from VidIQ or TubeBuddy?",
    answer: "Traditional browser extensions focus primarily on retrospective keyword tags and post-upload metrics. PreYT is built specifically as a pre-upload packaging assistant: catching mobile feed truncations, dark mode contrast pop, duration badge overlaps, and concept demand gaps before you spend 40 hours shooting."
  },
  {
    question: "Is PreYT really free to use during early access?",
    answer: "Yes. Every pre-upload packaging audit tool, feed simulator, and discovery feature is completely free while the platform is in early access. You do not need to enter a credit card, and you will not be locked out by sudden paywalls."
  },
  {
    question: "What file formats and image sizes are supported?",
    answer: "You can enter any working title string and upload thumbnail files in PNG, JPG, JPEG, or WebP format up to 10MB. The engine automatically scales and tests your canvas across both mobile feed (120px squint test) and desktop browse dimensions."
  }
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="py-20 md:py-28 bg-white border-b border-neutral-200">
      <FaqSchema items={faqs} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-red-600" />
            <span>[ FREQUENTLY ASKED QUESTIONS ]</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-neutral-950 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-neutral-600 max-w-xl mx-auto font-normal">
            Everything you need to know about pre-upload packaging audits, data privacy, and workflow compatibility.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={i}
                className="rounded-2xl border border-neutral-200 bg-neutral-50/50 overflow-hidden shadow-2xs transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full py-5 px-6 sm:px-8 flex items-center justify-between text-left focus:outline-hidden cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg font-bold text-neutral-950 pr-4">
                    {faq.question}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-white border border-neutral-200 flex items-center justify-center shrink-0 text-neutral-700">
                    {isOpen ? <Minus className="w-4 h-4 text-red-600" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>
                <div
                  className={`px-6 sm:px-8 pb-6 text-sm sm:text-base text-neutral-600 leading-relaxed font-normal ${
                    isOpen ? "block" : "hidden"
                  }`}
                >
                  {faq.answer}
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
