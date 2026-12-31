import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { arenaSeats, cast, seats } from "./cast";
import type { Duel } from "./feed";
import { table } from "./table";

test("Every pair leaves five distinct spectators and preserves unoccupied seats", () => {
  for (const left of cast)
    for (const right of cast) {
      const row = arenaSeats("Shell Battle", [left.color, right.shell]);
      assert.equal(new Set(row).size, 5);
      assert.ok(row.every((s) => s && s !== left.shell && s !== right.shell));
      seats.forEach((s, i) => {
        if (s !== left.shell && s !== right.shell) assert.equal(row[i], s);
      });
      assert.deepEqual(arenaSeats("Chess", [left.shell, right.shell]), seats);
    }
});
test("The same four toys can be picked on either side and return to all five benches", () => {
  const d: Duel = {
    kind: "duel",
    game: "Shell Battle",
    index: 0,
    key: "test",
    shells: ["Ember", "Bubble"],
    duration: 1,
    frame: { actor: 0, action: "Crush", hp: [100, 81] },
  };
  const parent = new Group();
  const audience = arenaSeats(d.game, d.shells);
  const scene = table(parent, d.shells, audience);
  try {
    for (const narrow of [false, true, false]) {
      scene.update(d, 0, false, narrow);
      scene.update(d, 0.72, false, narrow);
      parent.updateMatrixWorld(true);
      assert.ok(scene.wings.root.visible && !scene.crowd.visible);
      for (const b of scene.wings.boxes) {
        if (!b) continue;
        const pos = b.stage.localToWorld(new Vector3(0, 0.4, 0));
        const dir = new Vector3(0, -Math.sin(0.54), -Math.cos(0.54));
        const ray = new Raycaster(pos.addScaledVector(dir, -10), dir);
        assert.equal(scene.wings.hit(ray), b.i);
        assert.equal(scene.fans[b.i].fan.actor.userData.shell, audience[b.i]);
        assert.notEqual(scene.fans[b.i].fan.actor.userData.mood, "idle");
      }
      scene.update(
        { ...d, seat: true, spectator: 1, fanCam: true },
        1,
        false,
        narrow,
      );
      assert.ok(!scene.wings.root.visible && scene.crowd.visible);
      scene.fans.forEach(({ seat, flag }, i) => {
        assert.equal(seat.parent, scene.crowd);
        assert.equal(seat.position.x, (i - 2) * 0.79);
        assert.equal(flag.rotation.y, 0);
      });
      scene.update({ ...d, game: "Chess" }, 2, true, narrow);
      assert.equal(scene.wings.root.visible, false);
    }
  } finally {
    scene.dispose();
  }
});

test("A pennant launches a local wave across the aisle without modifying playback or cheers", () => {
  const d: Duel = {
    kind: "duel",
    game: "Shell Battle",
    index: 2,
    key: "sample",
    shells: ["Ember", "Bubble"],
    duration: 1,
    paused: true,
    cheers: 5,
  };
  const scene = table(new Group(), d.shells, arenaSeats(d.game, d.shells));
  try {
    const lit = () => scene.fans.map(({ halo }) => halo.visible);
    scene.update(d, 0, false);
    scene.wings.raise(0);
    scene.update(d, 0, false);
    scene.update(d, 0.13, false);
    assert.deepEqual(lit(), [true, false, false, false, false]);
    scene.update(d, 0.55, false);
    assert.deepEqual(lit(), [true, true, false, true, true]);
    scene.update(d, 1.3, false);
    assert.ok(lit().every((v) => !v));
    scene.wings.raise(4);
    scene.update(d, 1, true);
    assert.deepEqual(lit(), [false, false, false, false, true]);
    assert.equal(scene.fans[4].fan.actor.position.y, 0.106);
    scene.update({ ...d, key: "next" }, 1, true);
    assert.ok(lit().every((v) => !v));
    assert.deepEqual([d.cheers, d.index, d.paused], [5, 2, true]);
  } finally {
    scene.dispose();
  }
});
