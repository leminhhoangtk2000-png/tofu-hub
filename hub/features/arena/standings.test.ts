import test from "node:test";
import assert from "node:assert/strict";
import { standings, mondayUTC } from "./standings";
const start = Date.UTC(2026, 11, 28),
  now = start + 9000;
const make = (
  id: string,
  a: string,
  b: string,
  winner: number,
  at = start,
) => ({
  id,
  game: "Chess" as const,
  mode: "cup",
  reason: "Mate",
  winner,
  rate: 600,
  frames: [{}, {}],
  at,
  pair: [a, b].map((id) => ({ id, name: "Same", shell: "Frost" })),
});
const rank = (rows: ReturnType<typeof make>[], week = true) =>
  standings(
    rows,
    "Chess",
    now,
    week ? new Set(["cup"]) : null,
    "a",
    (id) => id === "hidden",
  );
test("Weekly League uses broadcast end UTC and excludes practice, invitation, unrevealed turns and hidden members", () => {
  assert.equal(mondayUTC(start - 1), start - 604800000);
  assert.equal(mondayUTC(now), start);
  const rows = rank([
    make("cross", "a", "b", 0, start - 900),
    make("early", "a", "b", 1, start - 1500),
    make("future", "c", "a", 0, now - 100),
    { ...make("invite", "b", "a", 0), mode: "invite" },
    { ...make("bot", "b", "a", 0), mode: "practice" },
    make("c", "hidden", "a", 0),
  ]);
  assert.deepEqual(
    rows.map((r) => [r.mine, r.count, r.wins, r.losses, r.replay]),
    [
      [true, 3, 1, 1, "cross"],
      [false, 0, 0, 1, undefined],
    ],
  );
  assert.ok(rows.every((r) => !("id" in r) && !("plan" in r)));
});
test("Draw of lots remains a tie, two equal names stay distinct and next rank skips", () => {
  const rows = rank([
    { ...make("lots", "a", "b", 1), reason: "Draw · draw of lots" },
    make("a", "a", "c", 0),
    make("b", "b", "c", 0),
  ]);
  assert.deepEqual(
    rows.map((r) => [r.rank, r.count, r.draws]),
    [
      [1, 4, 1],
      [1, 4, 1],
      [3, 0, 0],
    ],
  );
});
test("Wins outside first 160 still count without returning expired replay links", () => {
  const filler = Array.from({ length: 160 }, (_, i) =>
    make(String(i), "a", "b", 0),
  );
  const rows = rank([...filler, make("old", "c", "d", 1)], false);
  assert.equal(rows[0].count, 160);
  assert.equal(rows[1].count, 1);
  assert.equal(rows[1].replay, undefined);
});
test("a repeated ID counts once and the new Monday never leaks into last week", () => {
  const last = make("old", "a", "b", 1, start - 1201),
    fresh = make("fresh", "a", "b", 0, start - 1200);
  const both = [fresh, fresh, last, last];
  assert.equal(rank(both)[0].count, 3);
  const prior = standings(
    both,
    "Chess",
    start - 1,
    new Set(["cup"]),
    "b",
    () => false,
  );
  assert.equal(prior[0].replay, "old");
  assert.equal(prior[0].wins, 1);
  assert.equal(prior[0].losses, 0);
});
