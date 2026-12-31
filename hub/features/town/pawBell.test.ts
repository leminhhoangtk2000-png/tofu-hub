import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, InstancedMesh } from "three";
import { village } from "./model";

for (const compact of [false, true]) {
  test(
    "all three pairs meet at the bell cue and reset their paws, compact=" +
      compact,
    () => {
      const town = village(compact, "Original"),
        { residents, visit } = town;
      const frame = (t: number) => town.moves.forEach((m) => m(t));
      const hands = residents.map(
        (pet, i) => pet.children[0].children[1].children[1 - (i % 2)],
      );
      const fibres: InstancedMesh[] = [];
      for (const pet of residents)
        pet.traverse((o) => {
          if (o instanceof InstancedMesh && o.geometry.name === "Hood pile")
            fibres.push(o);
        });
      try {
        frame(0);
        assert.equal(fibres.length, 6);
        assert.equal(new Set(fibres.map((o) => o.geometry)).size, 1);
        assert.ok(fibres.every((o) => !o.parent!.visible && !o.castShadow));
        for (let n = 0; n < 6; n++) {
          const t = n * 6 + 3,
            first = n & ~1;
          visit.begin(n, t - 2, false);
          frame(t - 0.1);
          assert.equal(fibres.filter((o) => o.parent!.visible).length, 2);
          visit.highFive(t);
          frame(t + 0.81);
          assert.ok(visit.bell.cloud.visible);
          assert.ok(visit.bell.cloud.children[n >> 1].visible);
          const [left, right] = [0, 1].map((j) =>
            hands[first + j].localToWorld(
              new Vector3(j ? -0.573 : 0.573, -0.038, 0),
            ),
          );
          const span = left.distanceTo(right) / residents[first].scale.x;
          assert.ok(span > 0.27 && span < 0.31);
          assert.ok(left.lerp(right, 0.5).distanceTo(visit.bell.pivot) < 1e-5);
          frame(t + 2.5);
          assert.ok(!visit.bell.cloud.visible);
          assert.ok(hands.every((h) => h.position.length() < 1e-6));
        }
        visit.end(40);
        frame(40);
        assert.ok(fibres.every((o) => !o.parent!.visible));
      } finally {
        town.dispose();
      }
    },
  );
}
test("reduced motion holds the shared pose until the next gesture and releases the catch hands", () => {
  const town = village(false, "Original"),
    { visit } = town;
  const frame = () => town.moves.forEach((m) => m(1));
  try {
    visit.begin(5, 1, true);
    visit.highFive(1);
    frame();
    const hand = town.residents[4].children[0].children[1].children[1];
    assert.ok(visit.bell.cloud.visible);
    const held = hand.position.clone();
    frame();
    assert.ok(hand.position.distanceTo(held) < 1e-5);
    visit.stroke(1, 0);
    frame();
    assert.ok(!visit.bell.cloud.visible && visit.gift.site.visible);
    assert.equal(hand.position.length(), 0);
    visit.highFive(1);
    frame();
    visit.end(1);
    assert.equal(hand.position.length(), 0);
  } finally {
    town.dispose();
  }
});
