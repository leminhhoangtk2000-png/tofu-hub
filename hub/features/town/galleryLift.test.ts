import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";

const pos = (node: T.Object3D) => node.getWorldPosition(new T.Vector3());
for (const compact of [true, false])
  test(
    "The print leaves its easel or hook while the lamp stays behind, compact=" +
      compact,
    () => {
      const ids = Array.from({ length: 6 }, (_, i) => String(i));
      const room = interior(
        2,
        compact,
        "Original",
        ids,
        [],
        new Map(
          ids.map((id) => [
            id,
            { width: 700, height: 400 } as HTMLImageElement,
          ]),
        ),
      );
      try {
        for (const mount of [
          room.places[0],
          room.frames[0].mount,
          room.frames[1].mount,
        ]) {
          const light = room.pictureLights.get(mount)!,
            print = room.prints.get(mount)!;
          light.update(false, 0, false);
          const base = pos(print),
            lamp = pos(light.pivot),
            size = print.scale.clone();
          light.touch(print.localToWorld(new T.Vector3(0.3, -0.3, 0)), 0.1);
          light.update(false, 0.13, false);
          assert.ok(
            light.gleam.visible &&
              light.gleam.position.x > 0 &&
              light.gleam.position.y < print.position.y,
          );
          light.update(true, 0.16, false);
          light.update(true, 0.44, false);
          assert.ok(pos(print).distanceTo(base) < 1e-6);
          light.update(true, 0.74, false);
          assert.ok(light.cradle.rotation.x < -0.05 && pos(print).z > base.z);
          assert.ok(pos(light.pivot).distanceTo(lamp) < 1e-6);
          const halfway = pos(print);
          light.update(false, 0.75, false);
          assert.ok(pos(print).distanceTo(halfway) < 1e-6);
          light.update(false, 1.5, false);
          assert.ok(pos(print).distanceTo(base) < 1e-6);
          light.update(true, 2, true);
          assert.ok(!light.gleam.visible && pos(print).z > base.z + 0.45);
          assert.ok(pos(light.pivot).distanceTo(lamp) < 1e-6);
          assert.deepEqual(print.scale, size);
          assert.equal(
            light.panel.scale.y < 1,
            print.geometry.parameters.height * (1 - size.y) > 0.39,
          );
          const world = print.getWorldScale(new T.Vector3());
          const { width, height } = print.geometry.parameters;
          assert.ok(
            Math.abs((world.x * width) / (world.y * height) - 1.75) < 1e-6,
          );
          light.update(false, 3, true);
          assert.ok(pos(print).distanceTo(base) < 1e-6);
        }
      } finally {
        room.dispose();
      }
    },
  );
test("The two visitors step away in sequence and resume their places on Back", () => {
  const r = interior(2, false, "Original");
  try {
    const f = r.friends!,
      [m, y] = f.actors;
    f.update(0, 1, false, true);
    const x = m.position.x,
      u = y.position.x;
    f.update(0, 1, false, true, 0.14);
    assert.ok(m.position.x < x && y.position.x === u);
    f.update(0, 1, false, true, 0.75);
    assert.ok(m.position.x < x - 1 && y.position.x > u + 1);
    f.update(0, 1, true, true, 0);
    assert.equal(m.position.x, x);
    assert.equal(y.position.x, u);
  } finally {
    r.dispose();
  }
});
