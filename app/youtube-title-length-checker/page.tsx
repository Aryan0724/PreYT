import type { Metadata } from "next";
import Link from "next/link";
import TitleChecker from "@/components/TitleChecker";
import { StandaloneToolShell } from "@/components/tools/standalone-tool-shell";
import { BreadcrumbSchema, FaqSchema, SoftwareAppSchema } from "@/components/seo/json-ld";
import { RelatedGuides } from "@/components/landing/related-guides";

export const metadata: Metadata = {
  title: "YouTube Title Length Checker",
  description:
    "Check how your YouTube title cuts off on mobile and desktop feeds before you upload. Stay under the 50-character mobile cutoff free, no signup needed.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/youtube-title-length-checker",
  },
  openGraph: {
    title: "YouTube Title Length Checker | PreYT",
    description:
      "See where YouTube truncates your video title on mobile phones vs desktop feeds before you publish.",
    url: "https://preyt.integralgroups.in/youtube-title-length-checker",
    siteName: "PreYT",
    type: "website",
  },
};

const TITLE_LENGTH_FAQS = [
  {
    question: "How long can a YouTube video title be before it gets cut off?",
    answer:
      "YouTube lets you enter up to 100 characters in Studio, but mobile Home and Suggested feeds typically cut off titles around 50 characters (50 to 55 depending on letter width). Desktop Home feeds usually show about 60 to 65 characters across two lines before adding an ellipsis.",
  },
  {
    question: "What is the ideal YouTube title length for mobile viewers?",
    answer:
      "Keep your main hook inside 45 to 50 characters. Even if your full title is 60 characters long, placing the clearest outcome, number, or subject in the first 50 characters guarantees mobile viewers never miss the point.",
  },
  {
    question: "Why does desktop YouTube truncate later than mobile?",
    answer:
      "Desktop video cards have wider text columns and two full lines under the thumbnail, whereas phone screens squeeze the title below a full-width card alongside channel badges and menu icons. Wider uppercase letters like W and M also eat horizontal pixel width faster.",
  },
  {
    question: "Does title length affect YouTube search or suggested traffic?",
    answer:
      "Title length does not directly boost rankings, but losing the second half of your headline to '...' lowers click-through rate on Browse and Suggested feeds. Viewers rarely tap a title whose payoff is hidden behind truncation.",
  },
];

export default function YouTubeTitleLengthCheckerPage() {
  return (
    <StandaloneToolShell
      compact
      badge="Title Cutoff Check"
      title="YouTube Title Length"
      accentTitle="Checker"
      description="Paste your title to see exact mobile (50-char) and desktop feed cutoffs before you upload."
      toolAboveFold={<TitleChecker source="youtube_title_length_checker" />}
    >
      <SoftwareAppSchema
        name="PreYT YouTube Title Length Checker"
        description="Free pre-upload YouTube title length checker with live 50-character mobile truncation preview."
        applicationCategory="UtilitiesApplication"
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "YouTube Title Length Checker", url: "/youtube-title-length-checker" },
        ]}
      />
      <FaqSchema items={TITLE_LENGTH_FAQS} />

      <section className="max-w-3xl mx-auto space-y-6 text-neutral-700">
        <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950">
          Mobile vs desktop YouTube title cutoffs explained
        </h2>
        <p className="text-sm sm:text-base leading-relaxed">
          YouTube accepts up to <strong>100 characters</strong> in the title field inside Studio,
          but viewers almost never see all 100 characters while scrolling. On iOS and Android Home
          and Suggested feeds, a title is rendered across two narrow lines and clips with an
          ellipsis (<code>...</code>) right around <strong>50 characters</strong>. On wide
          desktop screens, the feed shows roughly <strong>60 to 65 characters</strong> before
          truncating, while Desktop Search results may display close to 70 characters.
        </p>
        <p className="text-sm sm:text-base leading-relaxed">
          Because more than half of YouTube sessions happen on mobile phones, hiding the payoff of
          your video at character 58 means most scrollers only read setup words and skip past.
          For example, <em>&ldquo;I Spent 30 Days Testing Budget Microphones So You Know Which One Actually Sounds Studio Ready&rdquo;</em>{" "}
          looks clear in Studio, yet mobile feeds cut it off after{" "}
          <em>&ldquo;I Spent 30 Days Testing Budget Microphones...&rdquo;</em>. Flipping the order
          to <em>&ldquo;I Tested 5 Budget Mics for 30 Days (Shocking Winner)&rdquo;</em> sits at{" "}
          <strong>49 characters</strong> and shows 100% of your headline on every screen.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-white border border-neutral-200">
            <div className="text-xs font-mono font-bold text-red-600 uppercase">Mobile Feed</div>
            <div className="text-2xl font-black text-neutral-950 mt-1">~50 chars</div>
            <p className="text-xs text-neutral-600 mt-1">
              Hard cutoff zone on phone Home &amp; Up Next feeds. Keep the hook inside 50 chars.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-neutral-200">
            <div className="text-xs font-mono font-bold text-neutral-500 uppercase">Desktop Feed</div>
            <div className="text-2xl font-black text-neutral-950 mt-1">60–65 chars</div>
            <p className="text-xs text-neutral-600 mt-1">
              Two full lines under desktop cards before ellipsis kicks in.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-neutral-200">
            <div className="text-xs font-mono font-bold text-neutral-500 uppercase">Studio Hard Cap</div>
            <div className="text-2xl font-black text-neutral-950 mt-1">100 chars</div>
            <p className="text-xs text-neutral-600 mt-1">
              Maximum accepted by YouTube metadata, mostly visible only on watch pages.
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed">
          Need to check thumbnail contrast and timestamp overlap alongside your title? Open our{" "}
          <Link href="/youtube-thumbnail-tester" className="text-red-600 font-semibold underline">
            YouTube Thumbnail Tester
          </Link>{" "}
          or check{" "}
          <Link href="/youtube-thumbnail-size-and-safe-zone" className="text-red-600 font-semibold underline">
            thumbnail safe zones
          </Link>
          .
        </p>
      </section>

      <section className="max-w-3xl mx-auto mt-14 pt-10 border-t border-neutral-200 space-y-5">
        <h2 className="text-2xl font-bold text-neutral-950">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {TITLE_LENGTH_FAQS.map((faq) => (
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
