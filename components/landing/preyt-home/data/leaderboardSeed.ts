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

export const initialLeaderboardEntries: LeaderboardEntry[] = [];
