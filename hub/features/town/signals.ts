import { phase, type Campaign } from "../gallery/types";
export type Signal = {
  site: number;
  id: string;
  label: string;
  image?: string;
};
export type Ribbon = { owner: string; id: string };
export function activeRibbon(
  saved: Ribbon | null,
  owner: string,
  quests: Campaign[],
  now: number,
  allowed: boolean,
) {
  if (!allowed || !saved || owner !== saved.owner) return;
  return quests.find((q) => q.id === saved.id && phase(q, now) === "Open");
}
type TownActivity = {
  events: {
    id: string;
    published: boolean;
    cancelled?: boolean;
    start: number;
    end: number;
  }[];
  matches: { id: string; live: boolean; mode: string; at: number }[];
  campaigns: Campaign[];
  pictures: {
    id: string;
    image: string;
    status: string;
    town?: boolean;
    showGallery: boolean;
    created: number;
    sample?: boolean;
  }[];
};
export function signals(
  data: TownActivity,
  enabled: (i: number) => boolean,
  now: number,
) {
  const items: Signal[] = [];
  const event = data.events
    .filter((e) => e.published && !e.cancelled && e.start <= now && e.end > now)
    .sort((a, b) => a.end - b.end)[0];
  if (enabled(3) && event) items.push({ site: 3, id: event.id, label: "Live" });
  const match = data.matches.find(
    (m) => m.live && m.mode !== "practice" && m.at <= now,
  );
  if (enabled(4) && match) items.push({ site: 4, id: match.id, label: "Live" });
  const day = 86400000;
  const open = data.campaigns.filter((q) => phase(q, now) === "Open");
  const closing = open
    .filter((q) => q.ends - now < day)
    .sort((a, b) => a.ends - b.ends)[0];
  if (enabled(1) && closing)
    items.push({ site: 1, id: closing.id, label: "Ends soon" });
  const recent: (Signal & { at: number })[] = [];
  const latest = open
    .filter((q) => now - q.starts < day * 3)
    .sort((a, b) => b.starts - a.starts)[0];
  if (!closing && enabled(1) && latest)
    recent.push({ site: 1, id: latest.id, label: "Open", at: latest.starts });
  const work = data.pictures.find(
    (e) =>
      e.image &&
      e.town !== false &&
      e.showGallery &&
      e.status === "published" &&
      !e.sample &&
      e.created <= now &&
      now - e.created < day * 3,
  );
  if (enabled(2) && work)
    recent.push({
      site: 2,
      id: work.id,
      label: "On view",
      image: work.image,
      at: work.created,
    });
  return [...items, ...recent.sort((a, b) => b.at - a.at)].slice(0, 2);
}
