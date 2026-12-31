import type { Entry } from "./types";
type Contribution = Pick<
  Entry,
  "id" | "campaign" | "created" | "publishedAt" | "status" | "sample"
>;

// Reconstruct only from still-public approvals. A creation date for a real
// submission says nothing about when it passed moderation.
export function milestones<T extends Contribution>(
  entries: T[],
  campaign: string,
  demo: boolean,
) {
  const eligible = entries.filter(
    (e) => e.campaign === campaign && e.status === "published",
  );
  const real = eligible.filter((e) => !e.sample);
  const sample = demo && !real.length && eligible.length > 0;
  const time = (e: T) => e.publishedAt || (sample ? e.created : 0);
  const tiles = (sample ? eligible : real).sort(
    (a, b) => time(a) - time(b) || a.id.localeCompare(b.id),
  );
  const stages: number[] = [];
  for (let i = 1; i < tiles.length; i++) {
    const before = time(tiles[i - 1]);
    if (before && before < time(tiles[i])) stages.push(i);
  }
  stages.push(tiles.length);
  return { tiles, stages, sample };
}
