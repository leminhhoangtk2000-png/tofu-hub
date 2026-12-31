import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { interior } from "./interiors";
import { table } from "./table";
import { pickSeat, seatView } from "./grandstand";
import { seats } from "./cast";
import type { Duel } from "./feed";

const match: Duel = {
  kind: "duel",
  game: "Chess",
  key: "test",
  index: 8,
  duration: 1,
  shells: ["Ember", "Bubble"],
  seat: true,
  cheers: 9,
  frame: { actor: 0, action: "Nxe5" },
};

test("Five spectator cameras fan out symmetrically with bounded orbit and a higher middle seat", () => {
  for (const aspect of [0.46, 1.51, 2.25]) {
    const views = seats.map((_, i) => seatView(i, 0, aspect));
    assert.equal(new Set(views.map((v) => v.angle)).size, 5);
    assert.equal(views[0].angle, -views[4].angle);
    assert.ok(views[2].pitch > views[4].pitch);
    assert.ok(
      views.every((v) => v.width >= 6.18 && v.width / aspect >= 7.5299),
    );
    assert.ok(Math.abs(seatView(4, 1.36, aspect).angle) <= 0.69);
  }
});

test("Selecting each physical seat greets without raising flags or changing cheers", () => {
  const scene = table(new Group(), match.shells);
  try {
    for (const [i, { bench, fan, seal }] of scene.fans.entries()) {
      const d = { ...match, spectator: i, paused: true };
      scene.update(d, i, false);
      scene.update(d, i + 0.34, false);
      bench.updateWorldMatrix(true, true);
      const origin = bench.localToWorld(new Vector3(0, 0.29, 2));
      assert.equal(
        pickSeat(scene.fans, new Raycaster(origin, new Vector3(0, 0, -1))),
        i,
      );
      assert.equal(fan.actor.userData.shell, seats[i]);
      assert.equal(fan.actor.userData.mood, "happy");
      assert.ok(
        seal.visible && scene.fans.filter((f) => f.halo.visible).length === 1,
      );
      assert.ok(scene.fans.every((f) => !f.jewel.visible));
      assert.equal(d.cheers, 9);
      scene.update(d, i + 0.48, true);
      assert.equal(seal.scale.x, 1);
      assert.equal(fan.actor.userData.mood, "idle");
    }
    scene.update({ ...match, seat: false }, 6, false);
    assert.equal(scene.crowd.visible, false);
  } finally {
    scene.dispose();
  }
});
for (const compact of [true, false]) {
  test(
    "Balcony pairs react to captures, shields and confirmed waves, compact=" +
      compact,
    () => {
      const room = interior(4, compact, "Original");
      try {
        const { audience, update } = room.balcony;
        assert.equal(audience.length, compact ? 8 : 20);
        const [a, b] = audience.map((x) => x.fan.actor);
        update(match, 0, false);
        update(match, 0.575, false);
        assert.ok(a.rotation.y > 0 && b.rotation.y < 0);
        const guard: Duel = {
          ...match,
          game: "Shell Battle",
          frame: { action: "Shield", skill: "Shield", actor: 1 },
        };
        update(guard, 1, false);
        update(guard, 1.72, false);
        assert.equal(a.userData.mood, "curious");
        assert.ok(a.rotation.x > 0);
        const cheer = { ...guard, cheers: 10 };
        update(cheer, 2, false);
        update(cheer, 2.35, false);
        assert.ok(a.position.y > 0.245);
        assert.equal(
          audience.find((x) => x.side === 1)!.fan.actor.position.y,
          0.245,
        );
        update(cheer, 2.68, false);
        assert.ok(
          audience.some((x) => x.side === 1 && x.fan.actor.position.y > 0.245),
        );
        update({ ...cheer, key: "next" }, 2.7, false);
        assert.ok(audience.every((x) => x.fan.actor.position.y === 0.245));
        update({ ...cheer, cheers: 11 }, 2.9, true);
        update({ ...cheer, cheers: 11 }, 3.5, true);
        assert.ok(
          audience.every(
            (x) =>
              x.fan.actor.position.y === 0.245 &&
              x.fan.actor.userData.mood === "idle",
          ),
        );
      } finally {
        room.dispose();
      }
    },
  );
}
