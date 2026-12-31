import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { workshop } from "./workshop";
import { cast } from "./cast";
import { mirrorPose } from "./mirrorPose";
import { closetGesture } from "./shellPat";
test("Wardrobe gestures reserve taps and background swipes", () => {
  assert.equal(closetGesture(true, 3, -4), undefined);
  assert.equal(closetGesture(false, 0, -60), undefined);
  assert.equal(closetGesture(true, 15, 11), "spin");
  assert.equal(closetGesture(false, -25, 0), "spin");
  assert.equal(closetGesture(true, -9, -18), "pat");
  assert.equal(closetGesture(true, 1, 10), "pat");
});
for (const c of cast)
  test(
    c.shell + " responds to strokes, holds a still frame and releases cleanly",
    () => {
      const k = workshop();
      try {
        const pet = k.companion(k.root, c.color, 1.55, 2, c.shell);
        const pose = mirrorPose(k, pet);
        k.finish();
        const frame = (t: number, side = 1) => {
          k.moves.forEach((m) => m(0.4));
          pet.actor.rotation.y = 0.24;
          pose.apply(-1);
          pose.pat.apply(t, side);
          k.root.updateMatrixWorld(true);
          const a: number[] = [];
          pet.actor.traverseVisible((o) => a.push(...o.matrixWorld.elements));
          assert.ok(a.every(Number.isFinite));
          assert.equal(pet.actor.rotation.y, 0.24);
          return a;
        };
        const idle = frame(-1);
        assert.ok(
          pose.hit(
            new T.Raycaster(new T.Vector3(0, 1, 4), new T.Vector3(0, 0, -1)),
          ),
        );
        const held = frame(0.91);
        assert.ok(
          pose.pat.love.visible &&
            pose.pat.notes.visible &&
            !pet.pupils.visible,
        );
        assert.notDeepEqual(held, frame(0.91, -1));
        assert.deepEqual(held, frame(0.91));
        for (let i = 0; i < 37; i++) frame(i / 20);
        assert.deepEqual(frame(1.86), idle);
        assert.equal(pose.pat.notes.visible, false);
        frame(0.5);
        assert.deepEqual(frame(-1), idle);
      } finally {
        k.dispose();
      }
    },
  );
