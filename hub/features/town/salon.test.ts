import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { interior } from "./interiors";
import { lensReady } from "./loupe";
const ids = Array.from({ length: 10 }, (_, i) => "print" + i);
function salon(count: number, compact = false) {
  const labels = ids.slice(0, count);
  return interior(
    2,
    compact,
    "Original",
    labels,
    [],
    new Map(
      labels.map((url, i) => [
        url,
        { width: [1280, 720, 210][i % 3], height: 720 } as HTMLImageElement,
      ]),
    ),
  );
}
test("A relief replaces each empty hook and responds to winding without changing the exhibits", () => {
  const room = salon(7);
  try {
    assert.equal(room.reliefs.length, 3);
    assert.equal(room.prints.size, 7);
    for (const item of room.reliefs) {
      room.moves.forEach((move) => move(1));
      assert.ok(!room.prints.has(item.mount));
      const state = () => [item.toy.position.x, item.toy.rotation.z];
      const start = state();
      item.wind(1, true);
      assert.notDeepEqual(state(), start);
      item.wind(1, true);
      assert.ok(state().every((v, i) => Math.abs(v - start[i]) < 1e-6));
      item.wind(2, false);
      room.moves.forEach((move) => move(2.43));
      const after = state();
      item.wind(2.43, false);
      assert.ok(
        state().every(
          (v, i) => Math.abs(Math.cos(v) - Math.cos(after[i])) < 1e-6,
        ),
      );
    }
  } finally {
    room.dispose();
  }
});
test("Album clasp stays beyond landscape, square and portrait paper even on a lifted hook", () => {
  for (const compact of [true, false]) {
    const room = salon(10, compact);
    try {
      assert.equal(room.reliefs.length, 0);
      for (const [mount, mesh] of room.prints) {
        const lamp = room.pictureLights.get(mount)!;
        lamp.update(true, 1, true);
        const clip = room.bookmark!;
        for (const saved of [false, true]) {
          clip.update(mesh, saved, 1, true, lamp.panel);
          const p = mesh.parent!.worldToLocal(
            clip.clip.getWorldPosition(new Vector3()),
          );
          assert.ok(
            p.x - (mesh.geometry.parameters.width * mesh.scale.x) / 2 > 0.113,
          );
        }
        clip.update(undefined, false, 1, true);
        assert.equal(clip.clip.visible, false);
      }
    } finally {
      room.dispose();
    }
  }
});
test("A tiny or missing print never enables the optical tool", () => {
  assert.ok(!lensReady(null));
  assert.ok(!lensReady({ width: 255, height: 1800 }));
  assert.ok(!lensReady({ width: 1800, height: 255 }));
  assert.ok(lensReady({ width: 256, height: 256 }));
});
