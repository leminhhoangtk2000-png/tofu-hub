import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { lantern } from "./lantern";

for (const still of [true, false]) {
  test(
    "Mochi marks the local stop independently of the group, reduced=" + still,
    () => {
      const parent = new T.Group();
      const toy = lantern(parent);
      const camera = new T.OrthographicCamera(-4, 4, 4, -4);
      const frame = (t: number, pos: number, following: boolean, count = 5) =>
        toy.update("stop" + pos, following, camera, 390, 844, t, still, {
          pos,
          count,
        });
      try {
        frame(0, 0, true);
        assert.ok(toy.glow.visible && toy.flowers[0].bloom.visible);
        frame(1, 4, false);
        frame(1.31, 4, false);
        assert.equal(toy.glow.visible, false);
        assert.equal(toy.flowers[4].bloom.scale.x > 1, !still);
        assert.equal(toy.flowers.filter((f) => f.bloom.visible).length, 1);
        frame(2, 1, true, 2);
        assert.ok(toy.glow.visible && toy.flowers[1].bloom.visible);
        assert.equal(toy.flowers.filter((f) => f.bud.visible).length, 2);
        assert.equal(
          toy.flowers[0].bud.position.x,
          -toy.flowers[1].bud.position.x,
        );
      } finally {
        toy.dispose();
      }
      assert.equal(parent.children.length, 0);
    },
  );
}

import { sweep, usher } from "./walkTheatre";
test("Gallery velvet opens from the tie, then clears both edges, with no bounce or replay", () => {
  for (let j = 0; j <= 10; j++) {
    let previous = 1;
    for (let step = 0; step <= 120; step++) {
      const current = sweep(step / 100, j / 10, false).width;
      assert.ok(current >= 0.032 && current <= previous + 0.00001);
      previous = current;
    }
    assert.ok(Math.abs(previous - 0.032) < 0.0001);
  }
  assert.ok(sweep(0.4, 0.61, false).width < sweep(0.4, 1, false).width);
  assert.ok(!usher(0.23, false).revealed && usher(1.2, false).revealed);
  assert.equal(usher(0, true).travel, 1);
});

test("The lantern leads the opening and settles on its plinth even when motion is skipped", () => {
  const parent = new T.Group(),
    guide = lantern(parent);
  const camera = new T.OrthographicCamera(-4, 4, 4, -4);
  camera.near = 24.4;
  const show = (age: number, reduced = false) => {
    guide.update(
      "print",
      true,
      camera,
      960,
      660,
      age,
      reduced,
      { pos: 1, count: 5 },
      age,
    );
    return guide.root.position.x;
  };
  try {
    const start = show(0),
      mid = show(0.5),
      end = show(1.2);
    assert.ok(start > mid && mid > end);
    assert.equal(show(0, true), end);
    assert.equal(guide.guide.actor.rotation.y, 0.29);
  } finally {
    guide.dispose();
  }
});
