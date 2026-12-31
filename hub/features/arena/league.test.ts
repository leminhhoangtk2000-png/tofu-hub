import test from "node:test";
import assert from "node:assert/strict";
import { seed, view, act } from "./server";
import { mondayUTC } from "./standings";
import type { Context } from "../contract";
import { affectsPublicView } from "../live/server";
const game = "Chess";
function fixture() {
  const s = seed(true);
  const host: Context = {
    demo: true,
    ai: async () => null,
    can: () => true,
    users: {},
    me: {
      id: "owner-secret",
      name: "Host",
      badges: [],
      shell: "Original",
      role: "owner",
    },
  };
  const player: Context = {
    ...host,
    me: { ...host.me, id: "hidden-id", role: "member" },
    can: () => false,
  };
  s.cups.push({
    game,
    id: "cup",
    seats: [],
    pairs: [],
    updated: [],
    advancers: [],
  } as any);
  s.matches.push({
    id: "round",
    at: mondayUTC(Date.now()) - 60000,
    rate: 500,
    frames: [{}],
    pair: ["hidden-id", "other-id"].map((id) => ({
      id,
      name: "Fern",
      shell: "Volt",
    })),
    mode: "cup",
    game,
    winner: 0,
    reason: "Mate",
    cheers: [],
  } as any);
  const review = () => view(s, host).leagueReview[game];
  const publish = (token = review().token, reason = "", c = host) =>
    act(s, c, "closeWeek", { token, reason, game });
  return { s, host, player, review, publish };
}
test("Host review freezes last week, rejects stale and duplicate versions, requires public correction", async () => {
  const { s, host, player, review, publish } = fixture();
  assert.ok(affectsPublicView("arena", "closeWeek", {}));
  const first = review().token;
  await assert.rejects(publish(first, "", player), /Host/);
  await publish();
  await assert.rejects(publish(first), /changed/);
  await assert.rejects(publish(), /No new/);
  const visible = () => view(s, player);
  assert.equal(visible().previousWeek.Chess[0].mine, true);
  assert.ok(!visible().leagueReview);
  assert.doesNotMatch(
    JSON.stringify([visible().previousWeek, visible().leagueSeal]),
    /hidden-id|owner-secret|other-id/,
  );
  const stale = review().token;
  s.matches[0].winner = 1;
  assert.equal(visible().previousWeek.Chess[0].mine, true);
  await assert.rejects(publish(stale), /changed/);
  await assert.rejects(publish(), /reason/);
  await publish(undefined, "Cup result corrected");
  const copy = view(JSON.parse(JSON.stringify(s)), player);
  assert.equal(copy.previousWeek.Chess[0].mine, false);
  assert.equal(copy.leagueSeal[game].number, 2);
  assert.equal(copy.leagueSeal[game].reason, "Cup result corrected");
  assert.equal(s.editions.length, 2);
  assert.equal(s.editions[1].rows[0].member, player.me.id);
  assert.equal(
    view(s, { ...host, me: null, can: () => false }).previousWeek.Chess.some(
      (r) => r.mine,
    ),
    false,
  );
});
test("Restricted players and expired films immediately disappear without changing issued places", async () => {
  const { s, player, review, publish } = fixture();
  await publish();
  for (let i = 0; i < 160; i++)
    s.matches.unshift({ ...s.matches[0], id: "test" + i, mode: "practice" });
  assert.equal(review().changed, false);
  assert.equal(view(s, player).previousWeek.Chess[0].replay, undefined);
  player.users[player.me.id] = { ...player.me, blocked: true };
  assert.deepEqual(
    view(s, player).previousWeek.Chess.map((r) => r.rank),
    [2],
  );
  assert.equal(review().changed, true);
});

test("Host sees one score per match, public reasons survive a full withdrawal", async () => {
  const { s, review, publish, player } = fixture();
  s.matches.push({ ...s.matches[0] });
  assert.equal(review().rounds.length, 1);
  assert.deepEqual(review().rounds[0].points, [3, 0]);
  await publish();
  s.matches = [];
  await publish(undefined, "Invalid Cup removed");
  const guest = view(s, player);
  assert.equal(guest.previousWeek.Chess.length, 0);
  assert.equal(guest.leagueSeal.Chess.reason, "Invalid Cup removed");
});
