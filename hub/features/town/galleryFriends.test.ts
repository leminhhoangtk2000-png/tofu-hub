import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { interior } from "./interiors";

for (const compact of [true, false]) {
  test(`Mochi passes a flower to Yuki in one arc, compact=${compact}`, () => {
    const r = interior(2, compact, "Original");
    try {
      const f = r.friends!;
      f.update(0, -1, false, true);
      assert.deepEqual(
        f.actors.map((a) => a.userData.shell),
        ["Sprout", "Frost"],
      );
      r.root.updateMatrixWorld(true);
      for (const a of f.actors) {
        const ray = new Raycaster(
          a.position.clone().add(new Vector3(0, 0.55, 2)),
          new Vector3(0, 0, -1),
        );
        assert.ok(f.hit(ray));
      }
      assert.ok(f.give(1, false));
      f.update(1.55, -1, false, true);
      const b = f.blooms[0];
      assert.ok(b.position.x < 0);
      assert.ok(!f.give(1.7, false));
      f.update(2, -1, false, true);
      assert.ok(b.position.y > 1.6 && Math.abs(b.position.x) < 0.01);
      f.update(2.7, -1, false, true);
      assert.ok(b.position.x > 0 && f.pollen.some((p) => p.visible));
      assert.ok(f.actors.every((a) => a.userData.mood === "happy"));
      f.update(4, -1, false, true);
      assert.ok(!f.exchanging(4) && f.pollen.every((p) => !p.visible));
      f.update(5, -1, false, false);
      assert.ok(!f.give(5, false));
      assert.ok(!f.mat.parent!.visible);
    } finally {
      r.dispose();
    }
  });
}
test("Reduced motion, rebuilding the gallery and rotating gifts keep a single bloom", () => {
  const r = interior(2, true, "Original");
  try {
    const f = r.friends!;
    f.restore(2);
    for (const i of [2, 0, 1, 2]) {
      f.update(1, -1, true, true);
      assert.equal(f.color, i);
      assert.equal(f.blooms.filter((b) => b.visible).length, 1);
      assert.ok(f.blooms[i].position.x > 0);
      assert.ok(!f.exchanging(1));
      f.give(1, true);
    }
  } finally {
    r.dispose();
  }
});

test("Mochi reacts first, Yuki hops on landing, flower exchanges take precedence", () => {
  const r = interior(2, false, "Original");
  try {
    const f = r.friends!,
      wings = r.sketchbook!.wings,
      ids = ["a", "b", "c"];
    function pose(t: number) {
      wings.update(t, false, true, ids, r.places);
      f.update(t, -1, false, true, 0, true, wings);
    }
    pose(0);
    wings.launch(ids, 1);
    pose(1.4);
    const [mochi, yuki] = f.actors;
    assert.ok(mochi.position.y > yuki.position.y);
    assert.equal(mochi.userData.mood, "curious");
    pose(2.78);
    assert.ok(yuki.position.y > mochi.position.y + 0.24);
    assert.equal(yuki.userData.mood, "happy");
    wings.launch(ids, 3);
    pose(3.1);
    assert.ok(f.give(3.1, false));
    pose(4.1);
    assert.ok(f.blooms[0].position.y > 1.6);
    pose(6);
    assert.equal(yuki.userData.mood, "idle");
  } finally {
    r.dispose();
  }
});
