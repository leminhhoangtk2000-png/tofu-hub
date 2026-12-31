import type { Program } from "../events/program";
export const dyes = {
  standard: "#24b7a6",
  ama: "#c63862",
  hunt: "#228254",
  focus: "#4274ac",
  walk: "#bc6042",
  watch: "#6d48ae",
  jam: "#eb5266",
  wheel: "#e76028",
};
export type Format = keyof typeof dyes;
export type Billing = {
  id: string;
  title: string;
  format: Format;
  live: boolean;
};
type Listing = {
  id: string;
  title: string;
  published: boolean;
  cancelled?: boolean;
  start: number;
  end: number;
  program?: { type: Program["type"] };
};

export function billing(
  events: Listing[],
  enabled: boolean,
  now: number,
  liveId?: string,
  featuredId?: string,
): Billing | undefined {
  if (!enabled) return;
  const current = events.filter(
    (e) => e.published && !e.cancelled && e.end > now && e.start < e.end,
  );
  const playing = current
    .filter((e) => e.start <= now)
    .sort((a, b) => a.end - b.end);
  const event =
    playing.find((e) => e.id === liveId) ??
    playing[0] ??
    current.find((e) => e.id === featuredId) ??
    current.sort((a, b) => a.start - b.start)[0];
  if (!event) return;
  const key = event.program?.type;
  return {
    id: event.id,
    title: event.title,
    live: event.start <= now,
    format:
      key && Object.prototype.hasOwnProperty.call(dyes, key) ? key : "standard",
  };
}
