import assert from "node:assert/strict";
import test from "node:test";
import { workshop } from "./workshop";
import { brook, bank } from "./brook";
import { Color } from "three";
import { streamBed, tintShore } from "./shoreline";
test("Both sloping banks cover the river bed without holes, inverted normals or shallow water over koi", () => {
  const bed = streamBed();
  const a = bed.getAttribute("position"),
    n = bed.getAttribute("normal");
  for (let i = 0; i < a.count; i++) {
    assert.ok(n.getY(i) > 0);
    if (Math.abs(a.getX(i) - bank(a.getZ(i))) < 0.6)
      assert.ok(a.getY(i) < -0.222);
  }
  for (let i = 9; i < a.count; i += 10) assert.ok(Math.abs(a.getX(i)) > 1.4);
  bed.dispose();
});
for (const bridge of [3.35 * 1.65, 5.3 * 1.65]) {
  test(
    "Lantern boat turns, slows and stays clear of crossings on both sides, bridge " +
      bridge,
    () => {
      const k = workshop(),
        b = brook(k, bridge),
        s = b.skiff;
      k.finish();
      try {
        for (const side of [-1, 1]) {
          s.launch(side, 0);
          const tick = (t: number) => k.moves.forEach((fn) => fn(t));
          assert.ok(b.touch(0.25, side * 2, 0));
          const original = s.snapshot()!;
          assert.ok(b.touch(0.2, -side * 3, 0.02));
          assert.deepEqual(s.snapshot(), original);
          let maxWake = 0;
          for (let i = 0; i <= 480; i++) {
            if (i === 198) b.touch(-0.33, side * (bridge - 0.8), i / 60);
            const last = s.root.position.clone();
            tick(i / 60);
            const { x, z } = s.root.position;
            assert.ok(s.root.position.distanceTo(last) < 0.045);
            assert.ok(
              z * side >= (bridge > 7 ? 3.319 : 2.319) &&
                z * side < bridge - 1.17,
            );
            assert.ok(Math.abs(x - bank(z)) < 0.38);
            maxWake = Math.max(maxWake, s.wake.w);
          }
          assert.ok(maxWake > 0.6 && s.wake.w < 0.01);
          s.blossom(9);
          assert.equal(s.snapshot()!.bloom, 1);
          const point = s.destination(0.22, -side * 0.48)!;
          assert.ok(b.touch(point.x, point.z, 9, true));
          tick(9);
          assert.ok(Math.abs(s.root.position.z - point.z) < 0.001);
          const snapshot = s.snapshot()!;
          s.restore(null, 10);
          assert.equal(s.wake.w, 0);
          assert.ok(!s.root.visible);
          s.restore(snapshot, 11);
          assert.deepEqual(s.snapshot(), snapshot);
        }
      } finally {
        k.dispose();
      }
    },
  );
}
test("Rotating a device preserves flower, bend-relative position and destination on the longer stream", () => {
  const k = workshop(),
    a = brook(k, 5.53),
    b = brook(k, 8.745);
  k.finish();
  try {
    a.skiff.launch(-1, 1);
    a.skiff.blossom(1);
    a.touch(-0.19, -2.32, 1);
    k.moves.forEach((fn) => fn(1.08));
    b.skiff.restore(a.skiff.snapshot(), 1.1);
    assert.deepEqual(b.skiff.snapshot(), a.skiff.snapshot());
    assert.ok(b.skiff.root.position.z < a.skiff.root.position.z);
  } finally {
    k.dispose();
  }
});

test("Season tints the grassy edge without turning the river bed white", () => {
  const geo = streamBed();
  const attr = geo.getAttribute("color");
  const bottom = attr.getX(0);
  const snow = new Color("#d5e4ed");
  tintShore(geo, snow);
  assert.equal(attr.getX(0), bottom);
  assert.ok(Math.abs(attr.getX(attr.count - 1) - snow.r) < 1e-6);
  geo.dispose();
});
