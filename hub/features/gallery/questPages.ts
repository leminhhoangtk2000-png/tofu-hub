import { notePages } from "./notePages";
import type { Campaign } from "./types";
import { phase } from "./types";
export type QuestPrint = {
  title: string;
  compact?: boolean;
  heading: string;
  deadline: string;
  lines: string[];
  page: number;
  count: number;
  pinned?: boolean;
  submission?: string;
  prepare?: boolean;
  entry?: { id: string; image: string; author: string };
};
export function questPages(
  q: Campaign,
  back: boolean,
  date: (ms: number) => string,
  now: number,
  measure: (s: string) => number,
  compact = false,
) {
  const stage = phase(q, now);
  const deadline =
    stage === "Upcoming"
      ? "Opens " + date(q.starts)
      : stage === "Open"
        ? "Enter by " + date(q.ends)
        : stage === "Voting"
          ? "Vote by " + date(q.voteUntil)
          : stage === "Voting soon"
            ? "Voting starts " + date(q.voteFrom)
            : stage;
  const limits = q.maxEntries || 1;
  const rules = [
    q.rules,
    limits === 1 ? "One entry per member." : limits + " entries per member.",
    q.platforms?.join(", "),
    q.discord ? "Linked Discord server membership required." : "",
    "Entries · " + date(q.starts) + " – " + date(q.ends),
    q.mode !== "off"
      ? "Voting · " + date(q.voteFrom) + " – " + date(q.voteUntil)
      : "",
    ...q.awards.map(
      (a) =>
        a.name +
        " × " +
        a.count +
        " · " +
        (a.method === "admin" ? "Team selection" : "Community vote") +
        "\n" +
        a.prize,
    ),
  ]
    .filter(Boolean)
    .join("\n");
  const text = back ? rules : q.about || "Turn over to read the rules.";
  const lines = notePages(text, measure).flat();
  const size = compact ? (back ? 8 : 3) : back ? 14 : 5;
  const pages: QuestPrint[] = [];
  for (let i = 0; i < lines.length; i += size)
    pages.push({
      title: q.title,
      compact,
      heading: back
        ? "Rules & awards"
        : (q.kind === "creative" ? "Creative" : "Social") + " · " + stage,
      deadline,
      lines: lines.slice(i, i + size),
      page: pages.length,
      count: Math.ceil(lines.length / size),
    });
  return pages;
}
export const printFont = "500 46px system-ui, sans-serif";
export function measureQuest() {
  const ctx =
    typeof document !== "undefined" &&
    document.createElement("canvas").getContext("2d");
  if (ctx) ctx.font = printFont;
  return (s: string) =>
    ctx ? ctx.measureText(s).width : Array.from(s).length * 26;
}
