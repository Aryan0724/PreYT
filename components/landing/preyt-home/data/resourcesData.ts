import { blogArticles, type BlogArticle } from "./articles";

export interface ComparisonRow {
  aspect: string;
  legacy: string;
  preyt: string;
}

export interface ComparisonGuide {
  slug: string;
  badge: string;
  competitor: string;
  title: string;
  readTime: string;
  summary: string;
  verdict: string;
  rows: ComparisonRow[];
  takeaways: string[];
}

export interface PackagingCaseLog {
  id: string;
  niche: string;
  metricLift: string;
  beforeMetric: string;
  afterMetric: string;
  videoTitle: string;
  caughtBug: string;
  fixApplied: string;
  lesson: string;
}

export interface LearningPlaybook {
  tag: string;
  title: string;
  rule: string;
  action: string;
}

export const comparisonGuides: ComparisonGuide[] = [
  {
    slug: "preyt-vs-unlisted-youtube-uploads",
    badge: "Comparison · Speed & Workflow",
    competitor: "Unlisted YouTube Studio Drafts",
    title: "preYT vs. Uploading Unlisted Drafts to Test on Phone",
    readTime: "4 min compare",
    summary:
      "Many creators render, upload an unlisted 4K file, wait for SD/HD processing, and pull up their phone just to check a crop. Here is why pre-upload simulation saves 25 minutes per upload.",
    verdict: "Use preYT before exporting — skip waiting for YouTube draft processing just to inspect crops.",
    rows: [
      {
        aspect: "Time per packaging check",
        legacy: "15–30 min export + upload wait",
        preyt: "Under 30 seconds in browser",
      },
      {
        aspect: "Mobile 50-char title cutoff test",
        legacy: "Requires opening mobile YouTube app",
        preyt: "Instant inline strikethrough at char 50",
      },
      {
        aspect: "14:20 timestamp corner check",
        legacy: "Guessed until published or processed",
        preyt: "Live proportional duration overlay",
      },
      {
        aspect: "OLED Dark Mode (#0F0F0F) separation",
        legacy: "Manual theme toggling on two phones",
        preyt: "One-click Dark/Light + OpenCV rim contrast",
      },
      {
        aspect: "Opening 30s script-to-thumb alignment",
        legacy: "Not checked",
        preyt: "Automated hook match & bounce score",
      },
    ],
    takeaways: [
      "Eliminates repeated Studio re-uploads when tuning thumbnail margins.",
      "Lets your editor and designer approve Variant A vs. B in one link before rendering.",
    ],
  },
  {
    slug: "preyt-vs-vidiq-tubebuddy",
    badge: "Comparison · Pre-Upload vs Post-Upload",
    competitor: "VidIQ & TubeBuddy",
    title: "preYT vs. VidIQ & TubeBuddy: Pre-Upload Packaging vs. SEO Tools",
    readTime: "5 min compare",
    summary:
      "Traditional YouTube browser extensions focus heavily on keyword tags, subscriber milestones, and post-upload split tests after Browse impressions have already slowed down.",
    verdict: "SEO extensions help you count tags; preYT protects first-hour Browse CTR before upload.",
    rows: [
      {
        aspect: "When diagnostics run",
        legacy: "Primarily post-publish or keyword research",
        preyt: "100% pre-upload before hitting Publish",
      },
      {
        aspect: "Mobile crop & badge safe-zone audit",
        legacy: "Basic thumbnail upload preview",
        preyt: "Live 14:20 overlay, iOS dark feed & 50ch guard",
      },
      {
        aspect: "Deterministic OpenCV contrast check",
        legacy: "Not included",
        preyt: "Measured rim-contrast & luminance balance",
      },
      {
        aspect: "Script intro promise verification",
        legacy: "Not included",
        preyt: "Checks first 30s against thumbnail hook",
      },
      {
        aspect: "Pricing model",
        legacy: "Per-channel pro extensions",
        preyt: "Free tier (150 credits/mo) + Pro & Pro Max plans",
      },
    ],
    takeaways: [
      "Browse & Suggested algorithms weight the first 3–6 hours heavily — fixing packaging after Day 2 costs initial velocity.",
      "PreYT pairs visual computer vision with 10× Outlier title formulas.",
    ],
  },
  {
    slug: "preyt-vs-canva-figma-blind",
    badge: "Comparison · Design Reality",
    competitor: "Canva, Photoshop & Figma",
    title: "preYT vs. Designing Blind at Full Screen in Canva or Figma",
    readTime: "4 min compare",
    summary:
      "Designing a thumbnail at 100% zoom on a bright 27-inch monitor hides every flaw that kills phone CTR: 120px unreadability, dark backgrounds melting into dark mode, and bottom-right overlaps.",
    verdict: "Keep designing in Canva or Figma — validate every export inside preYT in 20 seconds.",
    rows: [
      {
        aspect: "Canvas context",
        legacy: "Full-screen isolated editor artboard",
        preyt: "Real 120px phone & desktop feed beside competitors",
      },
      {
        aspect: "YouTube UI overlays",
        legacy: "No live timestamp pill, avatar, or divider",
        preyt: "Accurate 14:20 badge & 2-line title wrap",
      },
      {
        aspect: "Title + Thumbnail pairing test",
        legacy: "Thumbnail inspected in isolation",
        preyt: "Tests title complement & repetition risk",
      },
      {
        aspect: "Team feedback speed",
        legacy: "Slack screenshots without scale",
        preyt: "Deterministic score + shareable audit card",
      },
    ],
    takeaways: [
      "A clean design on white Canva canvas often disappears inside YouTube Dark Mode (#0F0F0F).",
      "Drop PNG/JPG exports straight into preYT before handing off final deliverables.",
    ],
  },
  {
    slug: "preyt-vs-manual-outlier-sheets",
    badge: "Comparison · Research Desk",
    competitor: "Manual Spreadsheets & Bookmarks",
    title: "preYT vs. Manual Outlier Spreadsheets & Viral Guesswork",
    readTime: "4 min compare",
    summary:
      "Saving screenshot folders of viral videos doesn't show you each creator's 90-day baseline or extract repeatable title brackets you can adapt safely under 50 characters.",
    verdict: "Turn messy screenshot bookmarks into structured 5×–14× outlier blueprints.",
    rows: [
      {
        aspect: "Signal filtering",
        legacy: "Raw view counts bias huge channels",
        preyt: "Channel baseline multiplier (e.g. 11.4× avg)",
      },
      {
        aspect: "Title formula extraction",
        legacy: "Copywriting from scratch",
        preyt: "Structured brackets tested under 50ch",
      },
      {
        aspect: "Comment-gap ideation",
        legacy: "Skimming hundreds of threads manually",
        preyt: "Surfaces repeated unanswered viewer demand",
      },
      {
        aspect: "Direct integration with drafts",
        legacy: "Separate Notion doc or Sheet",
        preyt: "Click any AI hook directly into live tester",
      },
    ],
    takeaways: [
      "Never judge a video by raw views alone — an 11.4× outlier on an 18K-avg channel teaches cleaner packaging structure than a celebrity vlog.",
    ],
  },
];

export const packagingCaseLogs: PackagingCaseLog[] = [
  {
    id: "log-01",
    niche: "Tech & SaaS",
    metricLift: "+5.1% CTR Lift",
    beforeMetric: "4.1% Early CTR",
    afterMetric: "9.2% Final CTR",
    videoTitle: "I Replaced 5 Paid Apps With 4 Free AI Tools",
    caughtBug: "Original draft placed '$0 COST' badge in bottom-right corner directly behind YouTube's 14:20 timestamp.",
    fixApplied: "Shifted focal price tag upper-left inside the Safe Zone and compressed title from 64 chars to 44 chars.",
    lesson: "Never burn primary numbers in the bottom-right 12% of a 16:9 canvas.",
  },
  {
    id: "log-02",
    niche: "Creator Business",
    metricLift: "2.4× Browse Velocity",
    beforeMetric: "66ch Truncated",
    afterMetric: "46ch Front-Loaded",
    videoTitle: "Why 90% of Thumbnails Fail in 1.5 Seconds",
    caughtBug: "Core payoff word ('Seconds') and metric were pushed past character 54 behind '...' on iOS Home feed.",
    fixApplied: "Removed filler intro phrase ('A Complete Breakdown Of') so high-tension metric sits inside words 1–5.",
    lesson: "Front-load conflict and outcome before mobile wrapping at char 50.",
  },
  {
    id: "log-03",
    niche: "Documentary & Essay",
    metricLift: "6.1:1 Rim Contrast",
    beforeMetric: "2.2:1 Dark Melt",
    afterMetric: "6.1:1 OLED Pop",
    videoTitle: "Inside the Browser Architecture War Nobody Saw",
    caughtBug: "Moody dark blazer and vignette background scored <2.5:1 luminance separation on YouTube Dark Mode (#0F0F0F).",
    fixApplied: "Added warm directional rim separation behind subject shoulder and lifted focal luminance into the 35–65 zone.",
    lesson: "Design for the hardest viewing environment first: phone OLED screens in Dark Mode.",
  },
  {
    id: "log-04",
    niche: "Developer Workflows",
    metricLift: "-22% Early Drop-Off",
    beforeMetric: "38% 30s Bounce",
    afterMetric: "16% 30s Bounce",
    videoTitle: "Stop Coding UI From Scratch (Use This Instead)",
    caughtBug: "Thumbnail promised a '40 HRS -> 20 MIN' comparison, while the spoken intro spent 42 seconds on greetings & sponsor setup.",
    fixApplied: "Cut preamble to show live speed comparison at second 00:05 matching the thumbnail's exact claim.",
    lesson: "First-hour retention collapses when the first 30 seconds delay the thumbnail's visual promise.",
  },
];

export const learningPlaybooks: LearningPlaybook[] = [
  {
    tag: "Playbook 01 · Typography",
    title: "50-Character Mobile Safe Rule",
    rule: "Over 72% of impressions land on mobile where titles truncate around chars 48–54.",
    action: "Put your highest-tension noun + outcome in words 1–5 before any secondary modifier.",
  },
  {
    tag: "Playbook 02 · Spatial Layout",
    title: "Bottom-Right 12% Duration Zone",
    rule: "YouTube stamps duration pills dynamically — hour-long uploads block nearly a fifth of the lower edge.",
    action: "Keep headlines, pricing badges, faces, and pointing arrows strictly outside bottom-right.",
  },
  {
    tag: "Playbook 03 · Luminance",
    title: "Dark Mode #0F0F0F Rim Floor",
    rule: "Flat dark vignettes vanish into dark YouTube cards on mobile OLED displays.",
    action: "Maintain ≥ 4.5:1 rim contrast around primary subjects and keep 1 clear focal anchor.",
  },
];

export { blogArticles, type BlogArticle };
