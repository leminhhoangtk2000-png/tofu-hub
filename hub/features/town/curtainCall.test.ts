import test from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { table } from "./table";
import type { Duel } from "./feed";
import { cast } from "./cast";
const match: Duel = {
  kind: "duel",
  key: "test",
  game: "Shell Battle",
  index: 12,
  duration: 1,
  frame: { actor: 0, action: "Knockout", hp: [32, 0] },
  shells: ["Ember", "Bubble"],
  winner: 0,
};

test("Seven shell performances settle, reset on seek, and leave the result unchanged", () => {
  const signatures = new Set<string>();
  for (const { shell } of cast) {
    const scene = table(new Group(), [shell, shell]);
    try {
      const { pet } = scene.players[0];
      scene.update(match, 0, false);
      scene.update(match, 0.45, false);
      signatures.add(
        JSON.stringify([
          pet.actor.position.y,
          pet.feet[0].position.y,
          pet.body.rotation.x,
          pet.hinges[0]?.scale.x,
          pet.actor.rotation.z,
          pet.feet[0].position.z,
        ]),
      );
      scene.update(
        { ...match, index: 2, winner: undefined, paused: true },
        0.5,
        false,
      );
      assert.equal(pet.actor.position.y, 0.061);
      assert.equal(pet.actor.scale.y, 0.68);
      assert.ok(pet.hinges.every((h) => h.scale.x === 1));
      scene.update(match, 1, false);
      scene.update(match, 1.45, true);
      assert.equal(pet.actor.position.y, 0.061);
      scene.update(match, 4, false);
      assert.equal(pet.body.rotation.x, 0);
      assert.equal(scene.players[1].pet.actor.scale.y, 0.68);
      assert.deepEqual(match.frame?.hp, [32, 0]);
    } finally {
      scene.dispose();
    }
  }
  assert.equal(signatures.size, 7);
});

test("Confirmed cheers propagate seat by seat without replaying existing counts or leaking across games", () => {
  const scene = table(new Group(), match.shells);
  try {
    const d = { ...match, seat: true, winner: undefined, cheers: 12 };
    const heights = () => scene.fans.map(({ fan }) => fan.actor.position.y);
    scene.update(d, 0, false);
    scene.update(d, 0.4, false);
    const rest = heights();
    assert.equal(new Set(rest).size, 1);
    d.cheers++;
    scene.update(d, 0.5, false);
    scene.update(d, 0.8, false);
    assert.ok(heights()[0] > rest[0]);
    assert.equal(heights()[4], rest[4]);
    scene.update(d, 1.34, false);
    assert.ok(heights()[4] > rest[4]);
    assert.equal(heights()[0], rest[0]);
    scene.update({ ...d, game: "Chess" }, 1.38, false);
    assert.deepEqual(heights(), rest);
    scene.update({ ...d, cheers: 14 }, 1.42, true);
    assert.deepEqual(heights(), rest);
  } finally {
    scene.dispose();
  }
});
