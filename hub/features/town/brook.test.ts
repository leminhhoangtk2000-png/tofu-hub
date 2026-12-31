import test from "node:test";
import assert from "node:assert/strict";
import { workshop } from "./workshop";
import { brook } from "./brook";

for (const bridge of [3.35 * 1.65, 5.3 * 1.65])
  test(
    "Koi stay below water and respond only in their pool at bridge " + bridge,
    () => {
      const k = workshop(),
        b = brook(k, bridge);
      k.finish();
      try {
        const frame = (t: number) => k.moves.forEach((f) => f(t));
        frame(0);
        assert.equal(b.touch(0, 0, 0), false);
        assert.equal(b.touch(0, bridge, 0), false);
        assert.equal(b.touch(1.3, b.focus, 0), false);
        assert.ok(b.touch(0.15, b.focus, 0));
        const start = b.fish[1].body.position.clone();
        for (let i = 1; i <= 360; i++) {
          frame(i / 60);
          for (const { body, side } of b.fish) {
            assert.ok(Math.abs(body.position.x) < 0.76);
            assert.ok(body.position.y < -0.09 && body.position.y > -0.16);
            assert.ok(
              body.position.z * side > 1.84 &&
                body.position.z * side < bridge - 0.66,
            );
          }
          if (i === 1) {
            assert.ok(b.ripple.visible);
            assert.ok(start.distanceTo(b.fish[1].body.position) < 0.04);
          }
          if (i === 139) {
            assert.ok(!b.ripple.visible);
            for (const f of b.fish.slice(0, 3))
              assert.ok(Math.abs(f.body.position.z - b.focus) < 0.46);
          }
        }
        assert.equal(b.pulse.w, 0);
      } finally {
        k.dispose();
      }
    },
  );
test("Still water gives an immediate, stable response in the northern pool", () => {
  const k = workshop(),
    b = brook(k, 5.53);
  k.finish();
  try {
    const frame = () => k.moves.forEach((f) => f(1));
    frame();
    const south = b.fish[0].body.position.clone();
    assert.ok(b.touch(0, -3, 1, true));
    frame();
    const north = b.fish[3].body.position.clone();
    assert.equal(north.z, -3);
    assert.ok(b.ripple.visible);
    frame();
    assert.deepEqual(b.fish[3].body.position, north);
    assert.deepEqual(b.fish[0].body.position, south);
  } finally {
    k.dispose();
  }
});
