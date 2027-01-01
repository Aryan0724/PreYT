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
      "Live YouTube title character counter with a 50-character mobile cutoff preview.",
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
      "Yes. Every space, pipe, colon, bracket, and emoji counts toward the 100-character YouTube maximum, and emoji also take extra horizontal space in the mobile feed.",
  },
  {
    question: "Should I avoid ALL CAPS in YouTube titles?",
    answer:
      "Capitals take more horizontal space than lowercase letters, so a title set in ALL CAPS usually reaches the mobile cutoff sooner. Reserve caps for a single short emphasis word if you need them.",
  },
];

export default function YouTubeTitleCharacterCounterPage() {
  return (
    <StandaloneToolShell
      compact
      noCheckLimit
      badge="Character Counter"
      title="YouTube Title Character"
      accentTitle="Counter"
      description="Count exact characters against YouTube's 100-character limit and see how the first 50 read on a phone preview."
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
          current Android and iOS phones, the feed usually fits two narrow lines before adding an
          ellipsis, which lands around <strong>50 characters</strong> depending on letter width.
          That makes <strong>50 characters</strong> a useful planning target if you want every word
          visible.
        </p>
        <p className="text-sm sm:text-base leading-relaxed">
          Three formatting mistakes silently shrink your visible character budget: starting with
          series prefixes like <code>[EP 14] My Channel Show:</code> (burning 24 characters before
          mentioning the topic), stacking pipes and brackets at the front, and typing whole
          phrases in ALL CAPS (capitals take more horizontal space than lowercase letters). Keeping
          your strongest noun or number in the first 35 characters and tightening filler words like{" "}
          <em>&ldquo;How I Actually Managed To&rdquo;</em> down to <em>&ldquo;How I&rdquo;</em>{" "}
          saves 20 characters without losing meaning.
        </p>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200 space-y-2 text-xs sm:text-sm">
          <div className="font-bold text-neutral-950">Quick character budget cheat sheet</div>
          <ul className="list-disc pl-5 space-y-1 text-neutral-600">
            <li>
              <strong>0–45 chars:</strong> Usually fits fully on phone Home, Suggested, and Up Next feeds.
            </li>
            <li>
              <strong>46–55 chars:</strong> Often fits on phones if you avoid ALL CAPS and wide letters.
            </li>
            <li>
              <strong>56–70 chars:</strong> Usually clipped on phones; desktop cards may show more.
            </li>
            <li>
              <strong>71–100 chars:</strong> Clipped on phone feeds and often on desktop browse cards. Move trailing words into your description or pinned comment.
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
