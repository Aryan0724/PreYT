import type { Metadata } from "next";
import Link from "next/link";
import { ThumbnailTester } from "@/components/tools/thumbnail-tester";
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell";
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld";
import { RelatedGuides } from "@/components/landing/related-guides";

export const metadata: Metadata = {
  title: "YouTube Thumbnail Size & Safe Zone Checker",
  description:
    "Check YouTube thumbnail dimensions (1280×720, 16:9) and preview the bottom-right duration badge safe zone before uploading. Free, no signup.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-thumbnail-size-and-safe-zone",
  },
  openGraph: {
    title: "YouTube Thumbnail Size & Safe Zone Checker | PreYT",
    description:
      "Test your 1280×720 thumbnail against YouTube's bottom-right duration badge overlay in dark and light mode.",
    url: "https://preyt.integralgroups.in/youtube-thumbnail-size-and-safe-zone",
    siteName: "PreYT",
    type: "website",
  },
};

const SAFE_ZONE_FAQS = [
  {
    question: "What is the exact YouTube thumbnail size in 2026?",
    answer:
      "YouTube recommends 1280 × 720 pixels (minimum width 640 pixels) in a 16:9 widescreen aspect ratio, saved as JPG, PNG, or GIF under 2 MB.",
  },
  {
    question: "How big is the YouTube thumbnail safe zone in the bottom-right corner?",
    answer:
      "The safe-zone overlay in the previewer reserves roughly the bottom-right 24% of the frame width and 26% of its height for the duration badge and hover controls. Keep faces, prices, and key words out of that corner.",
  },
  {
    question: "Why do crisp thumbnails sometimes look blurry on mobile YouTube?",
    answer:
      "Uploading an image narrower than 1280 px wide, exporting below 640 px, or compressing text heavily with low-quality JPG artifacts makes YouTube's WebP re-encoder soften thin strokes when scaled down.",
  },
  {
    question: "Does dark mode vs light mode change thumbnail readability?",
    answer:
      "Yes. Dark edges disappear into YouTube's #0F0F0F dark-mode background while bright white borders lose edge separation in light mode. Always preview both before exporting.",
  },
];

export default function YouTubeThumbnailSizeAndSafeZonePage() {
  return (
    <StandaloneToolShell
      compact
      badge="1280×720 & Safe Zone"
      title="YouTube Thumbnail Size &"
      accentTitle="Safe Zone Checker"
      description="Check 16:9 framing and toggle the bottom-right timestamp overlay to verify nothing important gets covered."
    >
      <SoftwareAppSchema
        name="PreYT YouTube Thumbnail Size & Safe Zone Checker"
        description="Free 1280x720 YouTube thumbnail size and bottom-right duration badge safe zone previewer."
        applicationCategory="DesignApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          {
            name: "YouTube Thumbnail Size & Safe Zone Checker",
            url: "/youtube-thumbnail-size-and-safe-zone",
          },
        ]}
      />
      <FaqSchema items={SAFE_ZONE_FAQS} />

      <ThumbnailTester />

      <section className="max-w-3xl mx-auto mt-14 space-y-6 text-neutral-700">
        <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
          YouTube thumbnail dimensions &amp; safe-zone rules
        </h2>
        <p className="text-sm sm:text-base leading-relaxed">
          YouTube&rsquo;s official spec is <strong>1280 × 720 pixels</strong> at a{" "}
          <strong>16:9 aspect ratio</strong>, under <strong>2 MB</strong> in JPG or PNG format
          (minimum width 640 px). While the artwork is 1280×720, mobile Home and Suggested feeds
          show it much smaller, so fine detail and small text disappear.
        </p>
        <p className="text-sm sm:text-base leading-relaxed">
          Even cleanly sized images fail in the feed when key details collide with YouTube UI
          overlays. The biggest culprit is the <strong>bottom-right timestamp pill</strong> (for
          example, <code>14:20</code> or <code>1:02:15</code>), alongside Watch Later and Add to
          Queue hover controls on desktop. The previewer&rsquo;s safe-zone overlay reserves roughly
          the <strong>bottom-right 24% of the frame width and 26% of its height</strong>. Placing a punchline word,
          dollar amount, or face near that corner causes viewers to misread or miss the hook. Stick
          to 2–4 bold words in clear high-contrast corners, add rim separation so dark edges stand
          out against YouTube&rsquo;s <code>#0F0F0F</code> dark mode, and toggle Safe-Zone Overlay
          above before exporting.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-white border border-neutral-200">
            <div className="text-xs font-mono font-bold text-neutral-500 uppercase">Resolution</div>
            <div className="text-xl font-black text-neutral-950 mt-1">1280 × 720 px</div>
            <p className="text-xs text-neutral-600 mt-1">16:9 aspect ratio, 640 px minimum width.</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-neutral-200">
            <div className="text-xs font-mono font-bold text-neutral-500 uppercase">Max File Size</div>
            <div className="text-xl font-black text-neutral-950 mt-1">Under 2 MB</div>
            <p className="text-xs text-neutral-600 mt-1">JPG, PNG, or GIF accepted by Studio.</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-neutral-200">
            <div className="text-xs font-mono font-bold text-red-600 uppercase">Badge Danger Zone</div>
            <div className="text-xl font-black text-neutral-950 mt-1">~24% × 26%</div>
            <p className="text-xs text-neutral-600 mt-1">Safe-zone box reserved for the duration badge in the previewer.</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed">
          Check your headline alongside your artwork with our{" "}
          <Link href="/youtube-title-length-checker" className="text-red-600 font-semibold underline">
            YouTube Title Length Checker
          </Link>{" "}
          or compare drafts in the{" "}
          <Link href="/youtube-thumbnail-tester" className="text-red-600 font-semibold underline">
            YouTube Thumbnail Tester
          </Link>
          .
        </p>
      </section>

      <section className="max-w-3xl mx-auto mt-14 pt-10 border-t border-neutral-200 space-y-5">
        <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {SAFE_ZONE_FAQS.map((faq) => (
            <div key={faq.question} className="p-5 rounded-2xl bg-white border border-neutral-200">
              <h3 className="text-sm font-bold text-neutral-950">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-1.5">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <RelatedGuides
        slugs={[
          "youtube-thumbnail-blurry-on-mobile",
          "youtube-thumbnail-contrast",
          "is-my-youtube-thumbnail-good",
        ]}
        kicker="From the PreYT Blog"
      />
    </StandaloneToolShell>
  );
}
