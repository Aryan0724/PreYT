import type { Metadata } from "next"
import Link from "next/link"
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld"
import { PublicFeedPreviewer } from "@/components/tools/public-feed-previewer"
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell"

export const metadata: Metadata = {
  title: "YouTube Feed Preview & Mobile Thumbnail Simulator | PreYT",
  description: "Preview your YouTube title and thumbnail together in a simulated mobile or desktop feed. Check title cutoff, dark-mode edges, and the timestamp corner.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/tools/youtube-feed-preview",
  },
  openGraph: {
    title: "YouTube Feed Preview & Mobile Thumbnail Simulator",
    description: "See your draft title and thumbnail together in a simulated YouTube mobile or desktop feed before you publish.",
    url: "https://preyt.integralgroups.in/tools/youtube-feed-preview",
    siteName: "PreYT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YouTube Feed Preview & Mobile Thumbnail Simulator",
    description: "See your draft title and thumbnail together in a simulated YouTube mobile or desktop feed before you publish.",
  }
}

const FEED_PREVIEW_FAQS = [
  {
    question: "What does the YouTube feed preview show?",
    answer: "It places your draft thumbnail and title together in a mock YouTube feed card on mobile or desktop, in dark or light theme. It cuts long titles at 50 characters on mobile, marks where the duration badge sits, and lets you check the thumbnail edge against both feed backgrounds."
  },
  {
    question: "How many characters of a YouTube title show on mobile?",
    answer: "YouTube does not publish one fixed character cutoff for feed titles; the real limit varies with letter width, screen width and font scale. This simulator uses 50 characters as a conservative planning cutoff. Put the main subject or hook at the front so the point survives even if YouTube cuts the rest."
  },
  {
    question: "Where does the duration timestamp sit on a YouTube thumbnail?",
    answer: "YouTube overlays the video length in the bottom-right corner of the thumbnail. The exact badge size varies by device, so the simulator draws a dashed safe-zone box in that corner. Keep faces, text and key details outside it."
  },
  {
    question: "Can a feed preview predict my click-through rate?",
    answer: "No. It shows how your title and thumbnail look together at feed size and catches obvious problems such as cut-off titles, low-contrast edges and subjects sitting under the timestamp. Real CTR also depends on your audience, the topic and what else is in the feed, so judge changes against your own YouTube Studio data."
  }
]

const RELATED_GUIDES = [
  {
    href: "/blog/youtube-thumbnail-size-and-safe-zones",
    label: "Thumbnail size and safe zones",
    note: "What the duration badge covers and where to keep key details."
  },
  {
    href: "/blog/youtube-thumbnail-blurry-on-mobile",
    label: "Why thumbnails look blurry on mobile",
    note: "Common export mistakes that soften a thumbnail at feed size."
  },
  {
    href: "/blog/what-is-the-best-youtube-title-length",
    label: "Best YouTube title length",
    note: "How to plan a title that still works when the feed cuts it."
  },
  {
    href: "/blog/youtube-title-cut-off",
    label: "Will your title get cut off?",
    note: "How to test a title before publishing."
  },
  {
    href: "/blog/how-to-test-thumbnails-before-publishing",
    label: "How to test thumbnails before publishing",
    note: "A practical pre-publish check that does not rely on guesses."
  },
  {
    href: "/blog/is-my-youtube-thumbnail-good",
    label: "Is my thumbnail good?",
    note: "A checklist for judging a thumbnail at the size viewers see it."
  }
]

export default function YouTubeFeedPreviewPage() {
  return (
    <StandaloneToolShell
      badge="Mobile & Desktop Feed Preview"
      title="YouTube Feed Preview"
      accentTitle="& Mobile Thumbnail Simulator"
      description="Paste your draft title, upload a thumbnail, and see how the pair holds up in a simulated mobile or desktop feed before you publish."
    >
      <SoftwareAppSchema
        name="PreYT YouTube Feed Preview"
        description="Free browser-based YouTube feed simulator for creators to check thumbnail contrast, duration-badge safe zone and title truncation before publishing."
        applicationCategory="DesignApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "YouTube Feed Preview", url: "/tools/youtube-feed-preview" }
        ]}
      />
      <FaqSchema items={FEED_PREVIEW_FAQS} />

      {/* Interactive Simulator Component */}
      <PublicFeedPreviewer />

      {/* What the simulator does and does not check */}
      <section className="mt-16 pt-12 border-t border-[#EAEFF4]">
        <div className="mb-6">
          <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">[ HOW TO READ THE PREVIEW ]</div>
          <h2 className="text-xl font-bold text-neutral-950 mt-1">What this feed preview checks — and what it does not</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-[#EAEFF4] space-y-3">
            <h3 className="text-sm font-bold text-neutral-950">What it checks</h3>
            <ul className="text-xs text-neutral-600 leading-relaxed space-y-2 list-disc pl-4">
              <li><strong>Title cutoff:</strong> the mobile card truncates the title at 50 characters and adds an ellipsis.</li>
              <li><strong>Timestamp corner:</strong> a dashed box marks the bottom-right area the simulator reserves for the duration badge.</li>
              <li><strong>Dark and light feeds:</strong> toggle the theme to see whether the thumbnail edge separates from the feed background.</li>
              <li><strong>Mobile and desktop widths:</strong> the same title and thumbnail are shown in two card sizes.</li>
            </ul>
          </div>
          <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
            <h3 className="text-sm font-bold text-neutral-950">What it does not do</h3>
            <ul className="text-xs text-neutral-600 leading-relaxed space-y-2 list-disc pl-4">
              <li>It does not predict click-through rate, views or recommendations.</li>
              <li>It does not reproduce every YouTube surface, such as search results, the sidebar or Shorts.</li>
              <li>The 50-character cutoff and badge box are fixed simulation settings; YouTube&apos;s real truncation and badge size vary by device, font and locale.</li>
              <li>It does not fetch your channel or upload your image anywhere: the thumbnail is previewed locally in your browser.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Educational Authority Deep Dive */}
      <section className="mt-12 grid md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">[ 01 / TITLE_CUTOFF ]</div>
          <h2 className="text-lg font-bold text-neutral-950">Make the first words carry the hook</h2>
          <p className="text-xs text-neutral-600 leading-relaxed font-normal">
            On a phone, a long title gets cut with an ellipsis, so the subject and stakes have to land early. Type your draft above and watch where the mobile preview cuts it. Treat 50 characters as a planning ceiling, not an official YouTube limit.
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">[ 02 / SAFE_ZONE ]</div>
          <h2 className="text-lg font-bold text-neutral-950">Keep the bottom-right corner clear</h2>
          <p className="text-xs text-neutral-600 leading-relaxed font-normal">
            YouTube places the video&apos;s duration badge in the bottom-right corner of the thumbnail. Toggle Timestamp Safe Zone to see the area the simulator reserves. Faces, text or key objects placed there can be covered in the real feed.
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">[ 03 / LUMINANCE ]</div>
          <h2 className="text-lg font-bold text-neutral-950">Check edge separation in both themes</h2>
          <p className="text-xs text-neutral-600 leading-relaxed font-normal">
            Viewers use the YouTube app in dark and light themes. Toggle the theme and look at the edge of your thumbnail: if a dark subject melts into the dark feed, add rim light or a brighter border behind it before upload.
          </p>
        </div>
      </section>

      {/* Related guides */}
      <section className="mt-16 pt-12 border-t border-[#EAEFF4]">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-[10px] font-mono font-bold text-red-600 uppercase tracking-widest">[ FIX WHAT THE PREVIEW CATCHES ]</div>
            <h2 className="text-xl font-bold text-neutral-950 mt-1">Related guides and tools</h2>
          </div>
          <Link href="/youtube-thumbnail-tester" className="text-xs font-semibold text-red-600 hover:underline shrink-0">
            Compare two thumbnails side by side →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {RELATED_GUIDES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="block p-5 rounded-2xl bg-white border border-[#EAEFF4] hover:border-neutral-300 transition-colors space-y-1.5"
            >
              <div className="text-sm font-bold text-neutral-950">{g.label}</div>
              <p className="text-xs text-neutral-600 leading-relaxed">{g.note}</p>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-[11px] text-neutral-500">
          Also try the <Link href="/youtube-thumbnail-analyzer" className="underline hover:text-neutral-800">thumbnail analyzer</Link> for contrast and safe-zone checks and the <Link href="/youtube-title-analyzer" className="underline hover:text-neutral-800">title analyzer</Link> for truncation and wording.
        </p>
      </section>

      {/* FAQ Accordion Section for Rich Snippets */}
      <section className="mt-20 pt-16 border-t border-neutral-200">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
            <p className="text-xs text-neutral-500 font-mono uppercase tracking-wider">[ Packaging Architecture Insights ]</p>
          </div>

          <div className="space-y-6">
            {FEED_PREVIEW_FAQS.map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white border border-[#EAEFF4] space-y-2">
                <h3 className="text-sm font-bold text-slate-950">{faq.question}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="mt-10 text-center text-[11px] text-neutral-500">
        Last updated: December 28, 2026
      </p>
    </StandaloneToolShell>
  )
}
