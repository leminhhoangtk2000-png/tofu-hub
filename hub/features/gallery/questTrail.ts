import type { Campaign } from "./types";
type Credit = {
  campaign: string;
  status: string;
  mine: boolean;
  sample?: boolean;
};
export function questTrail(
  campaigns: Campaign[],
  entries: Credit[],
  id: string,
) {
  const publicQuests = campaigns.filter((q) => q.live);
  const byId = new Map(publicQuests.map((q) => [q.id, q]));
  const next = new Map(
    publicQuests.filter((q) => q.follows).map((q) => [q.follows, q]),
  );
  const seen = new Set<string>();
  let first = byId.get(id);
  while (first?.follows && byId.has(first.follows)) {
    if (seen.has(first.id)) return [];
    seen.add(first.id);
    first = byId.get(first.follows);
  }
  seen.clear();
  const counts = new Map<string, number>();
  for (const e of entries)
    if (e.mine && !e.sample && e.status === "published")
      counts.set(e.campaign, (counts.get(e.campaign) || 0) + 1);
  const stops: {
    quest: Campaign;
    count: number;
    needed: number;
    stitched: boolean;
  }[] = [];
  let continuous = true;
  for (let q = first; q && !seen.has(q.id); q = next.get(q.id)) {
    seen.add(q.id);
    const count = counts.get(q.id) || 0,
      needed = q.stampsNeeded ?? 1;
    continuous = continuous && count >= needed;
    stops.push({ quest: q, count, needed, stitched: continuous });
  }
  return stops;
}
