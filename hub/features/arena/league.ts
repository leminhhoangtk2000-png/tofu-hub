import { createHash } from "node:crypto";
import { GAMES, type Game } from "./rules";
import { mondayUTC, recordStandings, type Placing } from "./standings";
import type { State } from "./server";
import type { Context } from "../contract";

type Entry = Omit<Placing, "mine"> & { member: string };
export type Edition = {
  start: number;
  game: Game;
  number: number;
  issued: number;
  by: string;
  reason: string;
  rows: Entry[];
};

function reconcile(s: State, c: Context, now: number, game: Game) {
  const end = mondayUTC(now),
    start = end - 604800000;
  const prior = s.editions?.find((e) => e.start === start && e.game === game);
  const cups = new Set(s.cups.filter((t) => t.game === game).map((t) => t.id));
  const rounds: {
    cup: string;
    at: number;
    names: string[];
    points: number[];
  }[] = [];
  const names = new Map(s.cups.map((t) => [t.id, t.name]));
  const full = recordStandings(
    s.matches,
    game,
    end - 1,
    cups,
    undefined,
    (id) => !!c.users[id]?.blocked,
    undefined,
    c.can("manage")
      ? (m, at, draw) =>
          rounds.push({
            cup: names.get(m.mode),
            at,
            names: m.pair.map((p) => (c.users[p.id]?.blocked ? "—" : p.name)),
            points: m.pair.map((p, i) =>
              c.users[p.id]?.blocked ? null : draw ? 1 : i === m.winner ? 3 : 0,
            ),
          })
      : undefined,
  );
  const rows = full.map(({ mine, ...row }) => row);
  // A film falling out of the replay window is not a points correction.
  const content = (list: Entry[]) =>
    JSON.stringify(
      list.map((r) => [
        r.member,
        r.name,
        r.shell,
        r.rank,
        r.wins,
        r.draws,
        r.losses,
        r.count,
      ]),
    );
  const changed = !prior || content(rows) !== content(prior.rows);
  const token = () =>
    createHash("sha256")
      .update(
        JSON.stringify([start, game, prior?.number, content(rows), rounds]),
      )
      .digest("hex");
  return { start, prior, rows, changed, token, rounds };
}
export function closeWeek(
  s: State,
  c: Context,
  now: number,
  game: Game,
  token: string,
  reason: string,
) {
  if (!c.me || !c.can("manage")) throw Error("Host access required.");
  const r = reconcile(s, c, now, game);
  if (token !== r.token()) throw Error("Standings changed. Review again.");
  if ((!r.rows.length && !r.prior) || !r.changed)
    throw Error("No new results to publish.");
  if (r.prior && (!reason || reason.length < 5))
    throw Error("Give a public reason for the correction.");
  (s.editions ??= []).unshift({
    start: r.start,
    game,
    number: (r.prior?.number ?? 0) + 1,
    issued: now,
    by: c.me.id,
    reason: r.prior ? reason : "",
    rows: r.rows,
  });
}

export function previousLeague(s: State, c: Context, now: number) {
  const previousWeek: Record<string, Placing[]> = {},
    leagueReview: Partial<
      Record<
        Game,
        {
          rows: Placing[];
          rounds: ReturnType<typeof reconcile>["rounds"];
          changed: boolean;
          token: string;
        }
      >
    > = {},
    leagueSeal: Partial<
      Record<Game, Pick<Edition, "number" | "issued" | "reason">>
    > = {};
  const available = new Set(
    s.matches
      .slice(0, 160)
      .filter((m) => m.at + m.rate * m.frames.length <= now)
      .map((m) => m.id),
  );
  const host = c.can("manage");
  for (const game of GAMES) {
    const { prior, rows, changed, token, rounds } = reconcile(s, c, now, game);
    // Redact restrictions immediately. Retain the issued ranks until a host reviews the delta.
    const visible = (list: Entry[]) =>
      list
        .filter((r) => !c.users[r.member]?.blocked)
        .map(({ member, replay, ...row }) => ({
          ...row,
          mine: member === c.me?.id,
          replay: available.has(replay) ? replay : undefined,
        }));
    previousWeek[game] = visible(prior?.rows ?? rows);
    if (prior)
      leagueSeal[game] = {
        number: prior.number,
        issued: prior.issued,
        reason: prior.reason,
      };
    if (host)
      leagueReview[game] = {
        rows: visible(rows),
        rounds,
        changed,
        token: token(),
      };
  }
  return {
    previousWeek,
    leagueSeal,
    leagueReview: host ? leagueReview : undefined,
  };
}
