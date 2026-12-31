import type { Game } from "./rules";
export type Chip = {
  name: string;
  shell: string;
  mine?: boolean;
  version?: number;
  advanced?: boolean;
  updated?: boolean;
  score?: number;
  group?: string;
};
export type Round = {
  id: string;
  stage: string;
  players: Chip[];
  winner: number;
  live: boolean;
  watch: boolean;
  lots?: boolean;
};
export type CupView = {
  id: string;
  name: string;
  game: Game;
  round: string;
  limit: number;
  group: boolean;
  seats: Chip[];
  rounds: Round[];
  nextPairs: Chip[][];
  gold: number;
  due: number;
  deadline?: number;
  start?: number;
  requiresDiscord?: boolean;
  minutes: number;
  prize?: string;
};
export type Branch = { label: string; nodes: Round[]; connected: boolean };
const samples = [
  { name: "Pip", shell: "Ember" },
  { name: "Lumi", shell: "Lunar" },
  { name: "Yuki", shell: "Frost" },
  { name: "Boba", shell: "Bubble" },
];
export function rehearsal(game: Game): CupView {
  const sample = (i: number, a: number, b: number): Round => ({
    id: "practice-cup-" + i,
    stage: i === 2 ? "Final" : "Semifinals",
    players: [samples[a], samples[b]],
    live: false,
    watch: true,
    winner: 0,
  });
  return {
    id: "exhibition",
    name: "Lantern Cup",
    round: "Exhibition",
    game,
    group: false,
    seats: samples,
    limit: 4,
    gold: -1,
    due: 0,
    minutes: 0,
    nextPairs: [],
    rounds: [sample(0, 0, 1), sample(1, 2, 3), sample(2, 0, 2)],
  };
}
export function bracket(t: CupView): Branch[] {
  const list: Branch[] = [];
  const played = t.rounds || [];
  const by = (stage: string, n: number): Round => {
    const finished = played.filter((m) => m.stage === stage)[n];
    if (finished) return finished;
    const pair = t.round === stage ? t.nextPairs?.[n] : null;
    return {
      id: "waiting-" + stage + n,
      stage,
      players: pair || [],
      winner: -2,
      watch: false,
      live: false,
    };
  };
  if (["Registering", "Cancelled"].includes(t.round)) {
    const count = Math.ceil(t.limit / 3);
    for (let n = 0; n < count; n++) {
      const nodes: Round[] = Array.from(
        { length: Math.min(3, t.limit - 3 * n) },
        (_, i) => {
          const seat = t.seats[n * 3 + i];
          return {
            stage: "Seat " + (n * 3 + i + 1),
            players: seat ? [seat] : [],
            id: "seat-" + (n * 3 + i),
            winner: -2,
            live: false,
            watch: false,
          };
        },
      );
      list.push({
        nodes,
        connected: false,
        label: "Seats " + (3 * n + 1) + "–" + Math.min(t.limit, 3 * n + 3),
      });
    }
    return list;
  }
  if (t.group) {
    for (let j = 0; j < t.limit / 4; j++)
      for (let half = 0; half < 2; half++)
        list.push({
          label: "Group " + (j ? "B" : "A") + " · " + (half + 1) + "/2",
          connected: false,
          nodes: [0, 1, 2].map((i) => by("Groups", j * 6 + 3 * half + i)),
        });
  }
  const size = t.group ? t.limit / 2 : t.limit;
  if (size === 8)
    for (let j = 0; j < 2; j++)
      list.push({
        label: "Quarterfinals · " + (j + 1) + "/2",
        connected: true,
        nodes: [
          by("Quarterfinals", 2 * j),
          by("Quarterfinals", 2 * j + 1),
          by("Semifinals", j),
        ],
      });
  list.push({
    label: size === 2 ? "Final" : "Semifinals → Final",
    connected: size > 2,
    nodes:
      size === 2
        ? [by("Final", 0)]
        : [by("Semifinals", 0), by("Semifinals", 1), by("Final", 0)],
  });
  return list;
}
export function crowned(t: CupView) {
  return t.round === "Published" && t.gold >= 0 ? t.seats[t.gold] : undefined;
}

// Use the recorded seats from the final. Display names may be identical.
export function publishedFinal(t: CupView) {
  if (!crowned(t)) return;
  const match = t.rounds.find(m => m.stage === "Final");
  if (!match || match.live || match.players.length !== 2 ||
      (match.winner !== 0 && match.winner !== 1)) return;
  return { runner: match.players[1 - match.winner], match };
}
