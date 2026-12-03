import type { Metadata } from "next";
import Link from "next/link";
import TitleChecker from "@/components/TitleChecker";
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell";
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld";
import { RelatedGuides } from "@/components/landing/related-guides";

export const metadata: Metadata = {
  title: "YouTube Title Character Counter",
  description:
    "Count exact YouTube title characters and see where phone screens cut your headline off with ellipses. Target 50 characters or fewer before publishing.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-title-character-counter",
  },
  openGraph: {
    title: "YouTube Title Character Counter | PreYT",
    description:
      "Live YouTube title character counter with 50-character mobile cutoff warning and desktop preview.",
    url: "https://preyt.integralgroups.in/youtube-title-character-counter",
    siteName: "PreYT",
    type: "website",
  },
};

const CHAR_COUNTER_FAQS = [
  {
    question: "How many characters can a YouTube title have?",
    answer:
      "YouTube enforces a strict 100-character limit (including spaces and punctuation) in the Studio title box. Anything over 100 characters cannot be saved.",
  },
  {
    question: "Why does 50 characters matter more than the 100-character limit?",
    answer:
      "Phone screens wrap YouTube titles onto two narrow lines that usually truncate around 50 characters. Writing to 100 characters puts your key words in the clipped half that mobile viewers never read before deciding whether to click.",
  },
  {
    question: "Do spaces and emojis count toward the YouTube character limit?",
    answer:
      "Yes. Every space, pipe, colon, bracket, and emoji counts toward the 100-character YouTube maximum, and standard emojis consume 2 UTF-16 code units plus wide horizontal pixel space in mobile feeds.",
  },
  {
    question: "Should I avoid ALL CAPS in YouTube titles?",
    answer:
      "Overusing ALL CAPS increases letter width by 15% to 25% compared to sentence case, forcing YouTube's mobile UI to truncate several words earlier than expected. Reserve caps for a single short emphasis word if needed.",
  },
];

export default function YouTubeTitleCharacterCounterPage() {
  return (
    <StandaloneToolShell
      compact
      badge="Character Counter"
      title="YouTube Title Character"
      accentTitle="Counter"
      description="Count characters, check mobile cutoffs at 50 chars, and preview how your title wraps on phones."
      toolAboveFold={<TitleChecker source="youtube_title_character_counter" />}
    >
      <SoftwareAppSchema
        name="PreYT YouTube Title Character Counter"
        description="Free YouTube title character counter showing live character limits, 50-char mobile safety, and truncation preview."
        applicationCategory="UtilitiesApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "YouTube Title Character Counter", url: "/youtube-title-character-counter" },
        ]}
      />
      <FaqSchema items={CHAR_COUNTER_FAQS} />

      <section className="max-w-3xl mx-auto space-y-6 text-neutral-700">
        <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
          How character counts turn into feed cutoffs
        </h2>
        <p className="text-sm sm:text-base leading-relaxed">
          When you paste a draft into a general word processor, 75 characters looks tidy. Inside
          YouTube&rsquo;s mobile app, character count translates directly into pixel width. Across
          standard Android and iOS viewports (360 px to 430 px wide), YouTube truncates titles once
          two lines fill up—almost always between <strong>48 and 54 characters</strong>. That makes{" "}
          <strong>50 characters</strong> the practical ceiling if you want every word visible.
        </p>
        <p className="text-sm sm:text-base leading-relaxed">
          Three formatting mistakes silently shrink your visible character budget: starting with
          series prefixes like <code>[EP 14] My Channel Show:</code> (burning 24 characters before
          mentioning the topic), stacking pipes and brackets at the front, and typing whole
          phrases in ALL CAPS (which renders roughly 20% wider per glyph than lowercase). Keeping
          your strongest noun or number in the first 35 characters and tightening filler words like{" "}
          <em>&ldquo;How I Actually Managed To&rdquo;</em> down to <em>&ldquo;How I&rdquo;</em>{" "}
          saves 20 characters without losing meaning.
        </p>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200 space-y-2 text-xs sm:text-sm">
          <div className="font-bold text-neutral-950">Quick character budget cheat sheet</div>
          <ul className="list-disc pl-5 space-y-1 text-neutral-600">
            <li>
              <strong>0–45 chars:</strong> Fits completely on mobile Home, Suggested, and Up Next feeds.
            </li>
            <li>
              <strong>46–55 chars:</strong> Sweet spot—fits on most phones cleanly if you avoid ALL CAPS.
            </li>
            <li>
              <strong>56–70 chars:</strong> Visible on desktop feeds; clipped on phones after ~50 chars.
            </li>
            <li>
              <strong>71–100 chars:</strong> Clipped on both mobile and desktop browse feeds. Move trailing words into your description or pinned comment.
            </li>
          </ul>
        </div>

        <p className="text-sm leading-relaxed">
          Finished trimming your character count? Pair your title with our{" "}
          <Link href="/youtube-title-length-checker" className="text-red-600 font-semibold underline">
            YouTube Title Length Checker
          </Link>{" "}
          or preview how your card looks beside competitors in the{" "}
          <Link href="/youtube-thumbnail-tester" className="text-red-600 font-semibold underline">
            YouTube Thumbnail Tester
          </Link>
          .
        </p>
      </section>

      <section className="max-w-3xl mx-auto mt-14 pt-10 border-t border-neutral-200 space-y-5">
        <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {CHAR_COUNTER_FAQS.map((faq) => (
            <div key={faq.question} className="p-5 rounded-2xl bg-white border border-neutral-200">
              <h3 className="text-sm font-bold text-neutral-950">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-1.5">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <RelatedGuides
        slugs={[
          "youtube-title-cut-off",
          "how-to-test-a-youtube-title",
          "how-to-write-youtube-titles-that-get-clicks",
        ]}
        kicker="From the PreYT Blog"
      />
    </StandaloneToolShell>
  );
}
