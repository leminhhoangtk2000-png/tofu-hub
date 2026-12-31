import { notePages } from "../gallery/notePages";
import { ticketInfo } from "./ticket";

type Ended = Parameters<typeof ticketInfo>[0] & {
  id: string;
  recap?: string;
  badge?: string;
  mine?: { checked?: boolean; verified?: boolean };
};
export type SleevePage = { heading: string; lines: string[] };
export type RecordFeed = {
  kind: "record";
  id: string;
  title: string;
  sample: boolean;
  date: string;
  page: number;
  pages: SleevePage[];
  select: (page: number) => void;
};
export const sleeveFont = "500 57px system-ui, sans-serif";
export function sleevePages(event: Ended, when: (ms: number) => string) {
  const ticket = ticketInfo(event, "Past", when, 0, 1);
  const pages: SleevePage[] = [];
  const ctx =
    typeof document !== "undefined" &&
    document.createElement("canvas").getContext("2d");
  if (ctx) ctx.font = sleeveFont;
  const measure = (text: string) =>
    ctx ? ctx.measureText(text).width : Array.from(text).length * 33;
  function add(heading: string, body: string) {
    for (const lines of notePages(body, measure))
      pages.push({ heading, lines });
  }
  const recap = event.recap?.trim();
  if (recap) add("Host recap", recap);
  const attendance = !event.mine
    ? ""
    : event.mine.verified
      ? "Attendance confirmed"
      : event.mine.checked
        ? "Checked in · Awaiting host review"
        : "RSVP recorded";
  add(
    "Event details",
    [
      recap ? "" : "No recap published.",
      ticket.type,
      ticket.place,
      ticket.start + " – " + ticket.end,
      ticket.attendance,
      attendance,
      ticket.admission,
      event.badge ? event.badge + " · Requires host verification" : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );
  if (ticket.description.trim()) add("Original invitation", ticket.description);
  return pages;
}
