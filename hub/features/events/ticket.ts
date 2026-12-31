import { notePages } from "../gallery/notePages";
export type TicketInfo = {
  title: string;
  status: string;
  sample: boolean;
  start: string;
  end: string;
  place: string;
  attendance: string;
  admission: string;
  description: string;
  type: string;
  page: number;
  total: number;
  number: number;
};
export function ticketInfo(
  a: {
    title: string;
    sample?: boolean;
    start: number;
    end: number;
    place: string;
    capacity: number;
    going: number;
    discord?: boolean;
    description: string;
    program?: { type: string };
  },
  status: string,
  when: (ms: number) => string,
  index: number,
  total: number,
): TicketInfo {
  const free = Math.max(0, a.capacity - a.going);
  const seats =
    a.capacity > 0 ? (free ? free + " left" : "Full") : "Open seating";
  const type =
    (
      {
        wheel:"Challenge Wheel",
        jam: "Shell Sketch Jam",
        focus: "Focus Friday",
        ama: "Founder AMA",
        hunt: "Treasure Hunt",
        walk: "Gallery Walk",
        watch: "Watch Party",
      } as Record<string, string>
    )[a.program?.type] || "Town event";
  return {
    title: a.title,
    status,
    sample: !!a.sample,
    start: when(a.start),
    end: when(a.end),
    place: a.place,
    attendance:
      a.going +
      " going · " +
      (status === "Cancelled" || status === "Past" ? status : seats),
    admission: a.discord ? "Discord membership required" : "",
    description: a.description || "",
    type,
    page: 0,
    total,
    number: index + 1,
  };
}
export const ticketFont = "600 48px system-ui,sans-serif";
export function ticketPages(info: TicketInfo, measure: (s: string) => number) {
  const body =
    [info.description, info.admission].filter(Boolean).join("\n") || info.type;
  const lines = notePages(body, (s) => (measure(s) * 910) / 1060).flat();
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += 4) pages.push(lines.slice(i, i + 4));
  return pages;
}
export function paginateTicket(info: TicketInfo) {
  const c =
    typeof document !== "undefined" &&
    document.createElement("canvas").getContext("2d");
  if (c) c.font = ticketFont;
  return ticketPages(info, (s) =>
    c ? c.measureText(s).width : Array.from(s).length * 26,
  );
}
