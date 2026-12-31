import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { rehearsalStage } from "./rehearsal";
const done = [4, 4, 4];
test("each lamp illuminates its own footprint, replay clears the duet", () => {
  const parent = new T.Group(),
    stage = rehearsalStage(parent);
  const { beams, gem } = stage.duet;
  stage.update([4, 3, 2], 0, false, 1);
  assert.deepEqual(
    beams.map((b) => b.beam.visible),
    [true, false, false],
  );
  assert.equal(beams[0].pool.visible, true);
  assert.equal(gem.visible, false);
  stage.update(done, 1, false, 1);
  stage.update(done, 3, false, 1);
  assert.equal(gem.visible, false);
  stage.update(done, 4.91, false, 1);
  assert.equal(gem.visible, true);
  assert.ok(gem.position.x > 1.85);
  assert.ok(stage.boba.actor.position.y > 0.9);
  assert.ok(stage.lumi.actor.rotation.y > 0.7);
  assert.ok(stage.duet.tail.every((g) => g.visible));
  stage.update(done, 6.4, false, 1);
  assert.equal(gem.visible, false);
  assert.equal(stage.lumi.actor.rotation.y, 0);
  stage.update(done, 7, false, 2);
  stage.update(done, 7.72, false, 2);
  assert.ok(gem.position.y > 2.95);
  stage.update([1, 3, 2], 8, false);
  assert.ok(beams.every((b) => !b.pool.visible && !b.beam.visible));
  assert.equal(gem.visible, false);
  assert.equal(stage.lumi.actor.visible, false);
  let disposed = 0;
  beams.forEach((b) =>
    b.beam.material.addEventListener("dispose", () => disposed++),
  );
  stage.dispose();
  assert.equal(disposed, 3);
  assert.equal(parent.children.length, 0);
});
test("reduced motion holds a shared pose under the lights without a moving trail", () => {
  const stage = rehearsalStage(new T.Group());
  stage.update(done, 0, true, 1);
  const p = stage.duet.gem.position.clone();
  stage.update(done, 9, true, 1);
  assert.ok(stage.duet.gem.visible && p.equals(stage.duet.gem.position));
  assert.ok(stage.duet.tail.every((g) => !g.visible));
  assert.ok(stage.lumi.actor.rotation.y > 0 && stage.boba.actor.rotation.y < 0);
  stage.dispose();
});
