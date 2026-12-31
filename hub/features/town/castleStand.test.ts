import test from "node:test";
import assert from "node:assert/strict";
import { arenaNotice } from "./arenaNotice";
import { castleStand } from "./castleStand";
import { rehearsal } from "../arena/bracket";
const sample = rehearsal("Chess");
const cup = { ...sample, id: "garden", round: "Published", gold: 1 };
const duel = {
  id: "final",
  live: true,
  mode: "garden",
  at: 20,
  game: "Chess",
  pair: cup.seats.slice(0, 2),
};
test("The pennant follows a started public broadcast and never previews a future or practice match", () => {
  const earlier = { ...duel, id: "earlier" };
  assert.equal(arenaNotice(false, 20, [duel], [cup]), undefined);
  assert.equal(
    arenaNotice(true, 20, [earlier, duel], [cup], "final")?.path,
    "final",
  );
  assert.equal(arenaNotice(true, 19, [duel], [cup])?.kind, "gold");
  assert.equal(
    arenaNotice(true, 20, [{ ...duel, mode: "practice" }], [])?.kind,
    "ranks",
  );
  assert.equal(
    arenaNotice(true, 20, [{ ...duel, live: false }], [])?.path,
    "podium",
  );
});
test("An organizer's private result, exhibition, or unknown seat cannot receive a crown", () => {
  const privateCup = { ...cup, round: "Under review", champion: "Hidden" };
  assert.equal(
    arenaNotice(
      true,
      25,
      [],
      [
        privateCup,
        { ...sample, round: "Published", gold: 1 },
        { ...cup, gold: 80 },
      ],
    )?.kind,
    "ranks",
  );
  const publicNotice = arenaNotice(true, 25, [], [privateCup, cup]);
  assert.equal(publicNotice?.caption, cup.seats[1].name);
  assert.equal(publicNotice?.path, "cups/garden/award");
});
test("Fox and bee echo each other's wave. Reduced motion keeps them on the battlement", () => {
  const stand = castleStand();
  try {
    stand.set(arenaNotice(true, 20, [duel], [cup]));
    stand.step(0, 700, false);
    assert.ok(stand.broadcast.visible && !stand.prize.visible);
    const [a, b] = stand.hosts;
    stand.wave(0);
    stand.step(0.2, 200, false);
    assert.ok(a.stage.position.y > b.stage.position.y);
    assert.ok(a.sparks[0].visible && !b.sparks[0].visible);
    stand.step(0.88, 680, false);
    assert.ok(a.stage.position.y < b.stage.position.y);
    stand.set(arenaNotice(true, 25, [], [cup]));
    assert.ok(!stand.broadcast.visible && stand.prize.visible);
    stand.wave(1);
    stand.step(1, 200, true);
    assert.equal(b.stage.position.y, a.stage.position.y);
    assert.ok(b.sparks[0].visible);
    stand.step(3, 2000, true);
    assert.ok(!b.sparks[0].visible);
    stand.set(undefined);
    assert.ok(!stand.root.visible);
  } finally {
    stand.dispose();
  }
});
