import type { Game } from "./rules";
export type Placing = {
  name: string;
  shell: string;
  replay?: string;
  count: number;
  rank: number;
  mine: boolean;
  wins: number;
  draws: number;
  losses: number;
};
type RecordMatch = {
  id: string;
  at: number;
  rate: number;
  frames: unknown[];
  game: Game;
  mode: string;
  winner: number;
  reason: string;
  pair: { id: string; name: string; shell: string }[];
};
export function mondayUTC(now: number) {
  const day = 86400000;
  return Math.floor((now - 4 * day) / (7 * day)) * 7 * day + 4 * day;
}
export function recordStandings(
  matches: RecordMatch[],
  game: Game,
  now: number,
  cups: Set<string> | null,
  uid: string | undefined,
  blocked: (id: string) => boolean,
  board?: { start: number; end: number; mode: string; cups: Set<string> },
  onCount?: (match: RecordMatch, end: number, draw: boolean) => void,
) {
  const rows = new Map<string, Placing & { last: number; lastWin: number }>();
  const counted = new Set<string>();
  const start = mondayUTC(now);
  matches.forEach((m, index) => {
    const end = m.at + m.rate * m.frames.length;
    if (
      (board &&
        (end < board.start ||
          end >= board.end ||
          (board.mode === "Cup" && !board.cups.has(m.mode)) ||
          (board.mode === "Quick" && m.mode !== "quick") ||
          (board.mode === "Friends" && m.mode !== "accept"))) ||
      m.game !== game ||
      m.mode === "practice" ||
      end > now ||
      m.winner < -1 ||
      (cups && (!cups.has(m.mode) || end < start))
    )
      return;
    if (counted.has(m.id)) return;
    counted.add(m.id);
    const draw = m.winner === -1 || m.reason.endsWith(" · draw of lots");
    onCount?.(m, end, draw);
    m.pair.forEach((f, i) => {
      const won = i === m.winner && !draw;
      if (blocked(f.id) || (!cups && !won)) return;
      const row = rows.get(f.id) || {
        name: f.name,
        shell: f.shell,
        count: 0,
        rank: 0,
        mine: f.id === uid,
        wins: 0,
        draws: 0,
        losses: 0,
        last: -1,
        lastWin: -1,
        replay: undefined as string | undefined,
      };
      if (end > row.last) {
        row.last = end;
        row.name = f.name;
        if (row.lastWin < 0) row.shell = f.shell;
      }
      if (won) {
        row.wins++;
        if (end > row.lastWin) {
          row.lastWin = end;
          row.shell = f.shell;
          row.replay = index < 160 ? m.id : undefined;
        }
      } else if (draw) row.draws++;
      else row.losses++;
      row.count = cups ? 3 * row.wins + row.draws : row.wins;
      rows.set(f.id, row);
    });
  });
  let rank = 0;
  return [...rows.entries()]
    .sort(
      ([a, x], [b, y]) =>
        y.count - x.count || y.wins - x.wins || a.localeCompare(b),
    )
    .map(([member, item], i, all) => {
      if (!i || all[i - 1][1].count !== item.count) rank = i + 1;
      const { last, lastWin, ...row } = item;
      return { ...row, rank, member };
    });
}

export function standings(
  ...args: Parameters<typeof recordStandings>
): Placing[] {
  return recordStandings(...args).map(({ member, ...row }) => row);
}
