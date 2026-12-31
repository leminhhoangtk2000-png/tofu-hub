import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { photoProps, photoSize } from "./portrait";
import { cast } from "./cast";
test("Camera housing keeps the square negative visible on portrait and landscape screens", () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1280, 720],
    [1366, 1024],
  ]) {
    const size = photoSize(w, h);
    assert.ok(size <= w && size <= h);
    assert.ok((h - size) / 2 >= 85);
  }
});
test("Every shell has an isolated studio pose, clickable controls outside the print and a clean retake", () => {
  for (const [n, c] of cast.entries()) {
    const set = photoProps(c.shell, {
      pose: n % 4,
      sky: n % 3,
      border: n % 3,
      count: 0,
    });
    try {
      set.update(1, 0.75);
      assert.equal(set.pet.actor.userData.shell, c.shell);
      assert.equal(set.pet.actor.rotation.y, 0.75);
      assert.equal(
        set.pet.actor.userData.mood,
        ["happy", "curious", "sleep", "dance"][n % 4],
      );
      set.root.updateMatrixWorld(true);
      for (const [idx, knob] of set.knobs.entries()) {
        const ray = new Raycaster(
          new Vector3(idx ? 2.65 : -2.65, -0.96, 25),
          new Vector3(0, 0, -1),
        );
        assert.ok(ray.intersectObject(knob, true).length);
        assert.equal(ray.intersectObject(set.print, true).length, 0);
      }
      set.update(1, 0.75, true);
      assert.ok(!set.print.visible);
      set.update(1, 0.75, false);
      assert.ok(set.print.visible);
    } finally {
      set.dispose();
    }
  }
});
