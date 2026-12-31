import type { Placing } from "./standings";
export const pageSize = 10;
export type RankBook = {
  rows: Placing[];
  page: number;
  pages: number;
  title: string;
  subtitle: string;
  stamp: string;
  weekly: boolean;
  edition?: number;
  mine: number;
  changed: boolean;
  turn: (dir: number) => void;
  locate: () => void;
  choose: (slot: number) => void;
};
export function podiumSeat(size: number, index: number) {
  const first = Math.min(Math.max(0, index - 1), Math.max(0, size - 3));
  return [first, index - first] as const;
}
export function rankPage(rows: Placing[], page: number) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const at = Math.min(pages - 1, Math.max(0, Math.trunc(page)));
  return {
    page: at,
    pages,
    rows: rows.slice(at * pageSize, (at + 1) * pageSize),
  };
}
// Only the three podium winners have sample films. The weekly exhibition
// includes ties across the page boundary, never attributed to the viewer.
export function sampleRanks(weekly: boolean): Placing[] {
  const shells = [
    "Ember",
    "Frost",
    "Sprout",
    "Bubble",
    "Lunar",
    "Volt",
    "Original",
  ];
  const names = [
    "Pip",
    "Yuki",
    "Mochi",
    "Boba",
    "Lumi",
    "Zig",
    "Tofu",
    "Miso",
    "Coco",
    "Bean",
    "Mint",
    "Maple",
  ];
  return names.slice(0, weekly ? 12 : 3).map((name, i) => {
    const wins = Math.max(0, 3 - i),
      draws = i === 3 ? 2 : i >= 4 && i <= 7 ? 1 : 0;
    return {
      name,
      shell: shells[i % shells.length],
      rank: i < 4 ? i + 1 : i <= 7 ? 5 : 9,
      count: weekly ? 3 * wins + draws : wins,
      wins,
      draws,
      losses: i >= 6 ? 1 : 0,
      mine: false,
      replay: i < 3 ? "sample-" + i : undefined,
    };
  });
}
