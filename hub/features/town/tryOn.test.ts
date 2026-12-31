import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { cast } from "./cast";
import { fittingStage } from "./fittingStage";
import { railSpring } from "./figurines";

test("Each shell lands once, reacts, then releases its props without moving the user's angle", () => {
  const root = new T.Group(),
    stage = fittingStage(root, "Frost");
  try {
    for (const c of cast) {
      stage.choose(c.shell, 0.21, 0, false);
      const tick = (ms: number) => {
        stage.sample(ms, false);
        stage.move(ms / 1000);
        root.updateMatrixWorld(true);
      };
      tick(323);
      assert.ok(!stage.revealing);
      tick(620);
      assert.ok(stage.revealing);
      assert.equal(stage.model.userData.shell, c.shell);
      tick(1090);
      assert.ok(stage.revealing);
      assert.equal(stage.angle, 0);
      root.traverseVisible((n) =>
        assert.ok(n.matrixWorld.elements.every(Number.isFinite)),
      );
      tick(1650);
      assert.ok(!stage.revealing);
    }
  } finally {
    stage.dispose();
  }
});
test("Rapid swaps, a manual gesture and switching to reduced motion dismiss the burst", () => {
  const root = new T.Group(),
    stage = fittingStage(root, "Original");
  try {
    stage.choose("Volt", 0, 0, false);
    stage.sample(701, false);
    stage.move(0.701);
    assert.ok(stage.revealing);
    stage.choose("Ember", 0, 710, false);
    assert.ok(!stage.revealing);
    stage.sample(1610, false);
    stage.move(1.61);
    assert.ok(stage.revealing);
    stage.cancelReveal();
    stage.sample(1690, false);
    stage.move(1.69);
    assert.ok(!stage.revealing);
    stage.choose("Lunar", 0, 1700, false);
    stage.sample(2620, true);
    stage.move(1);
    assert.ok(!stage.revealing);
    assert.equal(stage.model.userData.shell, "Lunar");
  } finally {
    stage.dispose();
  }
});
test("Rail depresses before the lift and has stable inactive and reduced poses", () => {
  assert.ok(railSpring(0.08, true, false).press < -3);
  assert.ok(railSpring(0.223, true, false).jump > 5);
  assert.deepEqual(railSpring(0.22, true, true), railSpring(1, true, false));
  assert.deepEqual(railSpring(0.22, false, false), {
    rise: 0,
    jump: 0,
    press: 0,
  });
});
