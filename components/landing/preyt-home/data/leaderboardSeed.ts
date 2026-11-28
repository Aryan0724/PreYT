export type FeedbackCategory =
  | "Audit Engine"
  | "Feed Simulator"
  | "A/B Split Lab"
  | "PreYT AI"
  | "Outliers & Radar"
  | "UI & Exports";

export type FeedbackStatus = "Shipped" | "In Progress" | "Planned" | "Under Review";

export interface LeaderboardEntry {
  id: string;
  title: string;
  details: string;
  author: string;
  channelSize: string;
  category: FeedbackCategory;
  status: FeedbackStatus;
  upvotes: number;
  downvotes: number;
  createdAt: number;
  timeLabel: string;
}

export const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  "Audit Engine",
  "Feed Simulator",
  "A/B Split Lab",
  "PreYT AI",
  "Outliers & Radar",
  "UI & Exports",
];

export const initialLeaderboardEntries: LeaderboardEntry[] = [
  {
    id: "fb-1",
    title: "Add Smart TV & YouTube Shorts shelf preview in Feed Simulator",
    details:
      "45% of our documentary views happen on living-room TVs where titles cut off around 38 characters. Having a TV 10-foot preview beside Phone Dark Mode would catch big-screen truncation instantly.",
    author: "Marcus T.",
    channelSize: "210K subs",
    category: "Feed Simulator",
    status: "In Progress",
    upvotes: 84,
    downvotes: 3,
    createdAt: 1764100000000,
    timeLabel: "2 days ago",
  },
  {
    id: "fb-2",
    title: "Figma & Canva plugin to push draft thumbnails straight into PreYT",
    details:
      "Instead of exporting PNGs every iteration, let designers send the current frame straight from Figma or Canva into the A/B Split Lab for instant contrast and 14:20 corner checks.",
    author: "Priya K.",
    channelSize: "95K subs",
    category: "UI & Exports",
    status: "Planned",
    upvotes: 71,
    downvotes: 4,
    createdAt: 1764050000000,
    timeLabel: "3 days ago",
  },
  {
    id: "fb-3",
    title: "Color-blindness & 120px blur stress-test toggle in Audit Stage",
    details:
      "Adding a one-click Deuteranopia / Protanopia + slight Gaussian blur check helps verify whether your focal subject still reads during fast mobile thumb scrolling.",
    author: "Daniel R.",
    channelSize: "Channel Manager",
    category: "Audit Engine",
    status: "Shipped",
    upvotes: 63,
    downvotes: 2,
    createdAt: 1763980000000,
    timeLabel: "5 days ago",
  },
  {
    id: "fb-4",
    title: "Shareable client approval link for thumbnail A/B comparisons",
    details:
      "Agencies and editors need a 1-click read-only link so a creator can vote between Variant A and B with the PreYT score and mobile preview side by side.",
    author: "Hannah S.",
    channelSize: "340K subs",
    category: "A/B Split Lab",
    status: "Planned",
    upvotes: 52,
    downvotes: 5,
    createdAt: 1763900000000,
    timeLabel: "1 week ago",
  },
  {
    id: "fb-5",
    title: "Filter Niche Outliers by channel age and upload cadence",
    details:
      "When studying 10x breakouts, let us filter out 10M+ mega-channels so smaller channels under 50K subscribers see realistic packaging wins they can actually replicate.",
    author: "Leo M.",
    channelSize: "180K subs",
    category: "Outliers & Radar",
    status: "Under Review",
    upvotes: 44,
    downvotes: 6,
    createdAt: 1763820000000,
    timeLabel: "1 week ago",
  },
];
