import type { Game } from "./rules";
import type { Placing } from "./standings";

export type PublicWin = {
  id: string;
  game: Game;
  at: number;
  live: boolean;
  winner: number;
  pair: { name: string }[];
  frames: unknown[];
  reason?: string;
};
export type Credit = { opponent: string; date: string; sample: boolean };

// Only the visible match window can supply a playable film. Standings can
// legitimately outlive that window or a server refresh can withdraw a match.
export function replayRow(
  row: Placing,
  game: Game,
  matches: PublicWin[],
  sample: boolean,
): Placing & { credit?: Credit } {
  if (!row.replay) return row;
  if (sample && /^sample-[012]$/.test(row.replay))
    return {
      ...row,
      credit: { opponent: "Boba", date: "Exhibition", sample: true },
    };
  const match = matches.find((m) => m.id === row.replay && m.game === game);
  if (
    sample ||
    !match ||
    match.live !== false ||
    !match.frames?.length ||
    (match.winner !== 0 && match.winner !== 1) ||
    match.reason?.endsWith(" · draw of lots") ||
    !match.pair?.[1 - match.winner]?.name ||
    !Number.isFinite(new Date(match.at).getTime())
  )
    return { ...row, replay: undefined };
  return {
    ...row,
    credit: {
      opponent: match.pair[1 - match.winner].name,
      date: new Date(match.at).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      sample: false,
    },
  };
}

// A standing only carries a public replay reference, never a private member ID.
// Avoid pinning a removed entry or treating two equal display names as one.
export function keepPodium(
  snapshot: Placing[],
  current: Placing[],
  pick: number,
) {
  if (!snapshot[pick] || !snapshot[pick].replay) return false;
  return snapshot.every((old) =>
    current.some((row) =>
      old.replay
        ? row.replay === old.replay &&
          old.name === row.name &&
          old.shell === row.shell
        : JSON.stringify(old) === JSON.stringify(row),
    ),
  );
}

export function locateReplay(
  rows: Placing[],
  replay: string | undefined,
  first: number,
  pick: number,
) {
  const index = replay ? rows.findIndex((r) => r.replay === replay) : -1;
  const pos = Math.min(
    Math.max(0, rows.length - 3),
    Math.max(0, index < 0 ? first : index - pick),
  );
  return { pos, sel: index < 0 ? -1 : index - pos };
}

export function podiumReturn(
  route: string,
  data: import("../contract").Props["data"],
) {
  const [id, back] = route.split("/from/");
  const [, mode, sport, offset, pick] = back.split("/");
  const list =
    mode === "previous"
      ? data.previousWeek
      : mode === "week" || data.board?.visible === false
        ? data.weekly
        : data.community;
  const rows: Placing[] =
    list?.[sport === "shell" ? "Shell Battle" : "Chess"] ?? [];
  const { pos, sel } = locateReplay(
    rows,
    id,
    Number(offset) || 0,
    Number(pick) || 0,
  );
  return ["podium", mode, sport, pos, ...(sel < 0 ? [] : [sel])].join("/");
}
