import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { wallWalk, liftSpan } from "./wallWalk";
import { recoverStop, wallStep, wallStops } from "./wallStops";
import { interior } from "./interiors";

const ids = Array.from({ length: 12 }, (_, i) => "print-" + i);
test("Wall order skips easels and decorations, including on a sparse or reordered wall", () => {
  assert.deepEqual(wallStops(ids), [4, 5, 6, 3, 7, 8, 9]);
  assert.equal(
    recoverStop(
      ids,
      ids.filter((x) => x !== ids[6]),
      ids[6],
    ),
    ids[3],
  );
  assert.equal(recoverStop(ids, ids.slice(0, 3), ids[5]), "");
  assert.deepEqual(wallStops(ids.slice(0, 5)), [4, 3]);
  assert.equal(wallStep(ids, ids[9], 1), ids[4]);
  assert.equal(wallStep(ids, ids[4], -1), ids[9]);
  const swapped = [...ids];
  [swapped[5], swapped[6]] = [ids[6], ids[5]];
  assert.equal(wallStep(swapped, ids[5], 1), ids[3]);
  assert.equal(wallStep(ids.slice(0, 3), ids[8], 1), "");
  assert.equal(wallStep(ids.slice(0, 4), ids[3], 1), ids[3]);
});

for (const compact of [true, false]) {
  test(
    "The camera stays on the hook and both the caption and artwork fit, compact=" +
      compact,
    () => {
      const r = interior(2, compact, "Original", ids);
      try {
        const walk = wallWalk();
        const sizes = compact
          ? [
              [390, 844],
              [320, 568],
              [768, 1024],
            ]
          : [
              [960, 660],
              [844, 390],
              [1440, 900],
            ];
        for (const frame of r.frames) {
          const { mount, width, height, y } = frame;
          const scale = mount.userData.restScale;
          const lamp = r.pictureLights.get(mount)!;
          lamp.update(false, 1, true, true);
          assert.ok(lamp.wash.visible);
          assert.equal(lamp.lift, 0);
          for (const [w, h] of sizes) {
            walk.frame(frame, 16, true, w, h);
            const eye = new T.Vector3();
            const view = walk.apply(eye, 0.34, 0.5, 11);
            const centre = mount.localToWorld(new T.Vector3(0, y, 0));
            assert.ok(Math.abs(eye.x - centre.x) < 0.00001);
            assert.ok((width + 0.33) * scale < view.span);
            const top = centre.y + (height / 2 + 0.35) * scale;
            const bottom =
              centre.y - (height / 2 + 0.14 + 0.285 * (width + 0.08)) * scale;
            assert.ok(top < eye.y + (view.span * h) / w / 2);
            assert.ok(bottom > eye.y - (view.span * h) / w / 2);
            const before = view.span;
            lamp.update(true, 2, true);
            assert.ok(!lamp.wash.visible);
            walk.frame(frame, 16, true, w, h);
            const lifted = new T.Vector3();
            assert.equal(walk.apply(lifted, 0, 0, 10).span, before);
            assert.ok(eye.distanceTo(lifted) < 0.00001);
            lamp.update(false, 3, true);
          }
        }
      } finally {
        r.dispose();
      }
    },
  );
}
test("A miniature cannot shrink away before the frame lifts, or spring back on return", () => {
  const rest = 0.91,
    full = 2.05,
    scale = 0.38;
  let previous = Infinity;
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const span = liftSpan(rest, full, scale, u);
    const relative = span / T.MathUtils.lerp(scale, 1, u);
    assert.ok(relative <= previous && relative >= full - 0.000001);
    previous = relative;
  }
});
test("The paper guide yields to flower and proof, a withdrawn caption releases the hit target", () => {
  const r = interior(2, true, "Original", ids);
  try {
    const f = r.friends!,
      guide = f.guide;
    f.update(1, -1, false, true, 0, true);
    r.root.updateMatrixWorld(true);
    const centre = guide.guide.getWorldPosition(new T.Vector3());
    const ray = new T.Raycaster(
      centre.add(new T.Vector3(0, 0, 2)),
      new T.Vector3(0, 0, -1),
    );
    assert.ok(guide.hit(ray));
    guide.hover(true);
    f.update(1.5, -1, false, true, 0, true);
    assert.ok(guide.guide.position.y > 0.7);
    assert.ok(f.actors.every((a) => a.userData.mood === "happy"));
    assert.ok(f.give(2, false));
    f.update(2.12, -1, false, true, 0, true);
    assert.ok(!guide.hit(ray));
    f.update(5, -1, true, true, 0, false);
    assert.ok(!guide.guide.visible);
    f.proof.remember(ids[4], ids[4]);
    f.proof.validate(ids, ids);
    const photo = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map: new T.Texture({ width: 64, height: 64 } as HTMLImageElement),
      }),
    );
    f.proof.display(photo, 5);
    f.update(6, -1, true, true, 0, true);
    assert.ok(f.proof.card.visible && !guide.guide.visible);
    f.proof.clear();
    photo.material.map.dispose();
    photo.material.dispose();
    photo.geometry.dispose();
    const frame = r.frames[1],
      tag = r.caption!;
    tag.display(
      frame.mount,
      frame.y,
      frame.height,
      frame.width,
      ids[4],
      { name: "Ren", title: "Forest" },
      2,
      true,
      1,
    );
    assert.ok(tag.hook.visible && tag.hook.rotation.x === 0);
    tag.display(
      frame.mount,
      frame.y,
      frame.height,
      frame.width,
      "",
      undefined,
      3,
      true,
      1,
    );
    assert.ok(!tag.hook.visible);
  } finally {
    r.dispose();
  }
});
test("Swipe eases to the next hook and closing the walk restores the full camera", () => {
  const walk = wallWalk(),
    room = interior(2, true, "Original", ids);
  try {
    const frame = room.frames[2];
    walk.frame(frame, 16, false, 390, 844);
    assert.ok(walk.amount > 0 && walk.amount < 1);
    walk.frame(frame, 1000, false, 390, 844);
    walk.drag(0.12);
    const a = new T.Vector3(),
      b = new T.Vector3();
    walk.apply(a, 0, 0, 10);
    walk.frame(frame, 100, false, 390, 844);
    walk.apply(b, 0, 0, 10);
    assert.ok(b.x < a.x);
    walk.frame(undefined, 1000, false, 390, 844);
    assert.equal(walk.amount, 0);
    assert.deepEqual(walk.apply(b, 0.12, 0.2, 11), {
      span: 11,
      pitch: 0.2,
      angle: 0.12,
    });
  } finally {
    room.dispose();
  }
});
