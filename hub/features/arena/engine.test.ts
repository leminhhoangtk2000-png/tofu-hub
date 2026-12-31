import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { fight } from "./engine";
import { basic } from "./rules";
import { seed, tick, act, view } from "./server";
import type { Context, Member } from "../contract";

const f = (id: string) => ({
  id,
  name: id,
  version: 1,
  shell: "Original",
  plan: basic,
});
test("Shell is cosmetic including damage and timing", () => {
  const a = f("a"),
    b = f("b");
  const original = fight("Shell Battle", [a, b], () => 0.3);
  a.shell = "Sprout";
  b.shell = "Ember";
  assert.deepEqual(
    original,
    fight("Shell Battle", [a, b], () => 0.3),
  );
  assert.ok(original.frames.length <= 42);
  for (const frame of original.frames)
    assert.ok(frame.hp!.every((x) => x >= 0 && x <= 100));
});
test("Every chess ply replays in chess.js", () => {
  const m = fight("Chess", [f("a"), f("b")], () => 0.5);
  const board = new Chess();
  for (const frame of m.frames) {
    if (frame.action === m.reason) continue;
    board.move(frame.action);
    assert.equal(board.fen(), frame.fen);
  }
  assert.ok(board.history().length > 0);
});
const users: Record<string, Member> = {};
const ctx = (id: string): Context => ({
  users,
  me: (users[id] ??= {
    id,
    role: "member",
    shell: "Original",
    name: id,
    badges: [],
  }),
  demo: true,
  can: () => id === "host",
  ai: async () => null,
});
test("Cup snapshots freeze both builds and results until reveal, both bracket types", async () => {
  const original = Date.now;
  let clock = original();
  Date.now = () => clock;
  try {
    for (const group of [false, true]) {
      const s = seed(true),
        c = ctx("host");
      await assert.rejects(act(s, ctx("member"), "create", {}));
      await act(s, c, "create", {
        name: "Trial",
        game: "Shell Battle",
        limit: 4,
        minutes: 0,
        group,
        automatic: ["Groups", "Semifinals", "Final"],
      });
      const t = s.cups[0];
      const args = { id: t.id };
      for (const i of ["a", "b", "c", "d"]) await act(s, ctx(i), "join", args);
      await act(s, ctx("a"), "train", { game: t.game, prompt: "attack" });
      await act(s, ctx("a"), "apply", { game: t.game });
      await act(s, c, "start", args);
      const preview = view(s, ctx("b"));
      assert.equal(preview.matches[0].winner, -2);
      assert.equal(preview.matches[0].frames.length, 0);
      assert.equal(
        preview.cups[0].seats.find((x) => x.name === "a")!.version,
        1,
      );
      assert.equal("plan" in preview.cups[0].seats[0], false);
      await assert.rejects(act(s, c, "confirm", args));
      for (let j = 0; j < 2; j++) {
        clock += 65000;
        tick(s, c);
      }
      assert.equal(t.round, "Under review");
      await act(s, c, "confirm", args);
      assert.equal(t.round, "Published");
      assert.equal(s.matches.length, group ? 7 : 3);
      assert.ok(
        users[t.champion!].badges.includes("Shell Battle Cup champion"),
      );
    }
  } finally {
    Date.now = original;
  }
});
test("Friend challenges are single-use and private instructions are excluded", async () => {
  const s = seed(true),
    game = "Shell Battle";
  await act(s, ctx("a"), "train", { game, prompt: "attack" });
  await act(s, ctx("a"), "apply", { game });
  const code = await act(s, ctx("a"), "invite", { game });
  assert.ok(code);
  await assert.rejects(act(s, ctx("a"), "accept", { code }));
  await act(s, ctx("b"), "accept", { code });
  assert.equal(s.matches.length, 1);
  await assert.rejects(act(s, ctx("c"), "accept", { code }));
  assert.equal(view(s, ctx("d")).coaches[game], undefined);
});
test("Quick match requires opt-in and training changes need confirmation", async () => {
  const s = seed(true),
    game = "Shell Battle",
    a = ctx("A"),
    b = ctx("B");
  await assert.rejects(act(s, a, "quick", { game }), /opted-in/);
  await act(s, b, "offline", { game });
  await act(s, a, "quick", { game });
  assert.equal(s.matches.length, 1);
  await act(s, b, "offline", { game });
  await assert.rejects(act(s, a, "quick", { game }), /opted-in/);
  await act(s, a, "train", { game, prompt: "attack the enemy" });
  const plan = s.coaches[game].A;
  assert.ok(plan.offer);
  assert.equal(plan.history.length, 1);
  await act(s, a, "discard", { game });
  assert.equal(plan.offer, undefined);
  await act(s, a, "train", { game, prompt: "play defense" });
  await act(s, a, "apply", { game });
  assert.equal(plan.history.length, 2);
  await act(s, a, "restore", { game, index: 0 });
  assert.deepEqual(plan.history[2], plan.history[0]);
});
