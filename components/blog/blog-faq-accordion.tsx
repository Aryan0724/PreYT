import React from "react"

export interface BlogFaqItem {
  question: string
  answer: string
}

export function BlogFaqAccordion({
  items,
  heading = "Frequently Asked Questions",
}: {
  items: BlogFaqItem[]
  heading?: string
}) {
  if (!items || items.length === 0) return null

  return (
    <section id="frequently-asked-questions" className="pt-4 space-y-4 scroll-mt-24">
      <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 tracking-tight pb-2 border-b border-neutral-100">
        {heading}
      </h2>
      <div className="space-y-3">
        {items.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-2xl border border-neutral-200 bg-neutral-50/70 open:bg-white transition-colors"
          >
            <summary className="cursor-pointer list-none px-5 py-4 flex items-start justify-between gap-4 font-bold text-neutral-950 text-sm sm:text-base leading-snug">
              <h3>{faq.question}</h3>
              <span
                aria-hidden="true"
                className="shrink-0 text-neutral-400 group-open:rotate-45 transition-transform text-lg leading-none mt-0.5"
              >
                +
              </span>
            </summary>
            <div className="px-5 pb-4 text-sm sm:text-[15px] text-neutral-600 leading-relaxed">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
