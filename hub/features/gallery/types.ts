export type Status = "pending" | "published" | "rejected" | "changes";
export type Category = string;
export interface Award {
  name: string;
  prize: string;
  method: "admin" | "votes";
  count: number;
  winners: string[];
}
export interface Campaign {
  follows?: string;
  stampsNeeded?: number;
  maxEntries?: number;
  platforms?: string[];
  id: string;
  title: string;
  kind: "creative" | "social";
  cover: string;
  about: string;
  rules: string;
  category: Category | "Any";
  needsImage: boolean;
  needsUrl: boolean;
  needsCaption: boolean;
  discord: boolean;
  showGallery: boolean;
  starts: number;
  ends: number;
  voteFrom: number;
  voteUntil: number;
  mode: "off" | "single" | "multiple" | "unlimited" | "daily";
  limit: number;
  resetHour: number;
  voteSelf: boolean;
  voteChange: boolean;
  visibility: "public" | "end" | "admin";
  leaderboard: boolean;
  awards: Award[];
  live: boolean;
  resultsAt?: number;
}
export interface Entry {
  studio?: import('../studio/score').Score;
  publishedAt?: number;
  submissionKeys?: string[];
  id: string;
  title: string;
  caption: string;
  category: Category;
  image: string;
  url: string;
  author: string;
  campaign: string;
  status: Status;
  featured: boolean;
  created: number;
  note: string;
  sample?: boolean;
}
export function period(c: Campaign, now = Date.now()) {
  return c.mode === "daily"
    ? Math.floor((now - c.resetHour * 3600000) / 86400000)
    : 0;
}
export function phase(c: Campaign, now = Date.now()) {
  if (!c.live) return "Draft";
  if (c.resultsAt) return "Results";
  if (now < c.starts) return "Upcoming";
  if (now < c.ends) return "Open";
  if (c.mode !== "off" && now < c.voteUntil)
    return now >= c.voteFrom ? "Voting" : "Voting soon";
  return "Under review";
}
