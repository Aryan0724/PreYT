export interface BlogArticle {
  slug: string;
  title: string;
  description: string;
  category: "Titles & Thumbnails" | "Competitor Research" | "Video Strategy";
  publishedAt: string;
  readTime: string;
  featuredStat: string;
  tags: string[];
  keyTakeaway: string;
  sections: Array<{
    heading: string;
    body: string[];
    bullets?: string[];
  }>;
}

export const blogArticles: BlogArticle[] = [
  {
    slug: "what-is-the-best-youtube-title-length",
    title: "What is the Best YouTube Title Length for Maximum CTR in 2026?",
    description:
      "Empirical analysis of 14.8M uploads reveals the title length sweet spot. Learn why 40–52 characters win on mobile feeds and how to avoid ellipsis cutoffs.",
    category: "Titles & Thumbnails",
    publishedAt: "Nov 25, 2026",
    readTime: "6 min read",
    featuredStat: "Top Read · 14.8M Uploads Analyzed",
    tags: ["Title Length", "Mobile Truncation", "CTR"],
    keyTakeaway:
      "Titles between 40 and 52 characters consistently earn the highest browse CTR. Once a title crosses 54 characters, mobile apps append '...' and cut off the payoff.",
    sections: [
      {
        heading: "The Optimal Character Sweet Spot: 40 to 52 Characters",
        body: [
          "When creators ask what the best title length is for a YouTube video, advice often swings between 90-character keyword stuffing and 3-word punchlines.",
          "Across 14.8M analyzed uploads, titles between 40 and 52 characters consistently achieve the highest median CTR across Home and Suggested browse feeds. Once a title exceeds 54 characters, browse CTR drops by an average of 18.4%.",
        ],
      },
      {
        heading: "Why Mobile Truncation Destroys CTR",
        body: [
          "Over 72% of all YouTube feed impressions happen on smartphones. On iOS and Android, YouTube caps title display at two lines before appending an ellipsis ('...').",
        ],
        bullets: [
          "Mobile App (Standard): 48–54 characters before cutoff",
          "Mobile App (Compact): 42–48 characters before cutoff",
          "Desktop Web Feed: 68–82 characters visible",
          "YouTube TV / Smart TV: 35–45 characters visible",
        ],
      },
      {
        heading: "Front-Loading Tension in the First 4 Words",
        body: [
          "Eye-tracking shows viewers glance at a feed card for 150 to 250 milliseconds. Front-loading places your highest-tension premise in the first four words so a phone viewer never misses the hook.",
        ],
      },
    ],
  },
  {
    slug: "why-high-impressions-low-ctr-youtube",
    title: "Why High Impressions + Low CTR Actually Means",
    description:
      "Understanding the clear verdict from YouTube analytics: the system trusts your topic, but your thumbnail and title are failing to convince enough viewers to click.",
    category: "Video Strategy",
    publishedAt: "Nov 26, 2026",
    readTime: "5 min read",
    featuredStat: "High Impact · Most Shared Guide",
    tags: ["Impressions", "Low CTR", "Packaging Diagnosis"],
    keyTakeaway:
      "High impressions with weak CTR is the cleanest feedback YouTube gives: distribution is working, so fixing the title + thumbnail pair unlocks immediate views without reshooting.",
    sections: [
      {
        heading: "Verdict: The System Trusts Your Topic, Not Your Packaging",
        body: [
          "High impressions paired with low click-through rate is one of the clearest signals YouTube Studio offers: the system believes your video is relevant to a wide audience, and your card is failing to convince enough of that audience to click.",
          "That is a specific packaging verdict, not a mysterious shadowban or a bad channel.",
        ],
      },
      {
        heading: "The 3-Step Rescue Checklist",
        body: [
          "Before abandoning a video that already receives Browse or Suggested impressions, audit three packaging levers:",
        ],
        bullets: [
          "Verify mobile title survival under 50 characters",
          "Remove text or faces colliding with the bottom-right duration pill",
          "Separate thumbnail copy from title copy so both add fresh curiosity",
        ],
      },
    ],
  },
  {
    slug: "youtube-thumbnail-duration-badge",
    title: "Does the Duration Badge Change Thumbnail Design?",
    description:
      "The bottom-right timestamp covers a real part of your thumbnail and grows wider on longer videos. How to protect your corner before exporting.",
    category: "Titles & Thumbnails",
    publishedAt: "Nov 26, 2026",
    readTime: "5 min read",
    featuredStat: "Visual Guide · Safe-Zone Blueprint",
    tags: ["Safe Zones", "14:20 Badge", "Thumbnail Layout"],
    keyTakeaway:
      "Treat the bottom-right eighth of your thumbnail frame as occupied by YouTube's interface. Never place text, prices, logos, or focal eyes there.",
    sections: [
      {
        heading: "Why It Catches Creators Off Guard",
        body: [
          "The duration badge is drawn by YouTube's interface, not baked into your 1280x720 file. You will never see it inside Figma, Canva, or Photoshop—only when the video lands in a live feed.",
          "Because an hour-long video renders a wider pill than a two-minute clip, the covered area expands with video length.",
        ],
      },
      {
        heading: "What Should Never Sit in the Bottom-Right",
        body: [
          "Reserve that corner for background gradients, textures, or shoulders. Keep essential elements at least one badge-width clear:",
        ],
        bullets: [
          "The final word of a thumbnail headline",
          "Numbers carrying meaning like prices ($0) or counts",
          "Channel logos or watermarks",
          "Arrows pointing at a corner subject",
        ],
      },
    ],
  },
  {
    slug: "youtube-thumbnail-dark-mode",
    title: "Does Your YouTube Thumbnail Work in Dark Mode?",
    description:
      "Dark mode changes the card around your thumbnail, not the image file. How to check luminance and contrast so your subject survives #0F0F0F feeds.",
    category: "Titles & Thumbnails",
    publishedAt: "Nov 23, 2026",
    readTime: "6 min read",
    featuredStat: "OpenCV Study · Dark UI Benchmark",
    tags: ["Dark Mode", "Contrast", "OpenCV Luminance"],
    keyTakeaway:
      "A thumbnail with dark edges blends straight into YouTube's #0F0F0F Dark Mode background. Aim for at least a 4.5:1–5.5:1 rim contrast floor.",
    sections: [
      {
        heading: "Why Dark Thumbnails Disappear on Mobile",
        body: [
          "When you design on a bright white canvas in an editor, the interface frames your dark rectangle automatically. Inside YouTube Dark Mode, the feed around your card turns near-black—collapsing low-contrast borders.",
        ],
      },
      {
        heading: "Designing for Both Dark and Light Mode",
        body: [
          "YouTube serves one thumbnail file regardless of the viewer's theme. Design for the harder case: verify subject rim separation against #0F0F0F dark mode and check that bright whites don't blow out in light mode.",
        ],
        bullets: [
          "Maintain 4.5:1+ contrast between foreground subject and background",
          "Keep average luminance balanced (30–70 range) to avoid crushed blacks",
          "Test at 120px mobile width against both black and white feeds",
        ],
      },
    ],
  },
  {
    slug: "youtube-title-thumbnail-match",
    title: "Do Your YouTube Title and Thumbnail Say the Same Thing?",
    description:
      "A title and thumbnail should tell one unified promise without repeating word for word. Here is the 2-second complementarity test before publishing.",
    category: "Video Strategy",
    publishedAt: "Nov 23, 2026",
    readTime: "6 min read",
    featuredStat: "Packaging Triad · 2-Sec Complement Test",
    tags: ["Packaging Triad", "Curiosity Gap", "Click-Through Rate"],
    keyTakeaway:
      "Title = what and why. Thumbnail = how it feels or what it looks like. Repeating the exact same words in both slots wastes half your packaging real estate.",
    sections: [
      {
        heading: "One Promise, Two Complementary Signals",
        body: [
          "The title supplies specificity: what the video is, who it helps, and what changes. The thumbnail supplies the visual reason to stop scrolling: contrast, expression, or before/after proof.",
          "Cover the title and inspect the thumbnail alone, then cover the thumbnail and read the title. If they repeat the exact same phrase word for word, one slot is wasted.",
        ],
      },
      {
        heading: "The 3-Point Pre-Publish Pair Check",
        body: ["Preview the pair together at mobile feed size and confirm:"],
        bullets: [
          "The title's promise survives the 50-character mobile cutoff",
          "The thumbnail text adds curiosity instead of echoing the title",
          "The opening 30 seconds of your script pay off the visual promise",
        ],
      },
    ],
  },
  {
    slug: "youtube-niche-too-saturated",
    title: "Is Your YouTube Niche Too Saturated? How to Tell the Difference",
    description:
      "A crowded niche and a saturated one are not the same thing. How to spot unmet viewer demand in competitor comments before choosing your next topic.",
    category: "Competitor Research",
    publishedAt: "Nov 26, 2026",
    readTime: "7 min read",
    featuredStat: "Creator Radar · Outlier Demand Signals",
    tags: ["Content Gaps", "Outliers", "Creator Radar"],
    keyTakeaway:
      "Stop counting how many channels cover a topic and start tracking repeated unanswered questions in top competitor comment threads.",
    sections: [
      {
        heading: "Crowded vs. Truly Saturated",
        body: [
          "A niche with fifty active channels can still be starving for specific answers if all fifty cover the exact same beginner surface and ignore real edge cases.",
        ],
      },
      {
        heading: "Where Unmet Viewer Demand Hides",
        body: ["Look for repeated friction signals before you script:"],
        bullets: [
          "Repeated 'But what about...' questions in comments of top videos",
          "Autocomplete suggestions whose top results are outdated or vague",
          "Outlier videos achieving 5x–10x a channel's 90-day baseline views",
        ],
      },
    ],
  },
];
