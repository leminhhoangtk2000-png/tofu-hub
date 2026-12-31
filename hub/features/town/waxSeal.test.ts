import test from "node:test";
import assert from "node:assert/strict";
import { rabbitSeal, stampDrag } from "./waxSeal";
import { workshop } from "./workshop";

test("the original pointer can tap, miss or stamp once, even if a second finger joins", () => {
  const drag = stampDrag();
  drag.target.set(325, 210);
  assert.ok(drag.begin(3, 145, 650));
  assert.equal(drag.end(3, 147, 652), "tap");
  assert.ok(drag.begin(3, 145, 650));
  drag.move(3, 305, 200);
  assert.equal(drag.begin(4, 325, 210), false);
  assert.equal(drag.end(4, 325, 210), "ignore");
  assert.ok(drag.active);
  assert.equal(drag.end(3, 305, 200), "seal");
  assert.equal(drag.end(3, 305, 200), "ignore");
  drag.begin(1, 145, 650);
  drag.move(1, 150, 225);
  assert.equal(drag.end(1, 145, 650), "miss");
  drag.begin(1, 145, 650);
  drag.move(1, 325, 210);
  drag.cancel();
  assert.equal(drag.end(1, 325, 210), "ignore");
});

test("the seal settles with a clean imprint and no particles for reduced motion", () => {
  const k = workshop(),
    base = k.group(k.root),
    stamp = rabbitSeal(k, base);
  k.finish();
  try {
    stamp.update(0, 0, false);
    assert.ok(!stamp.wax.visible);
    stamp.update(0.56, 0.25, false);
    assert.ok(base.children.filter((g) => g.visible).length > 1);
    stamp.update(1, 0.25, true);
    assert.deepEqual(
      base.children.filter((g) => g.visible),
      [stamp.wax],
    );
    assert.ok(Math.abs(stamp.wax.scale.x - 1) < 0.001);
  } finally {
    k.dispose();
  }
});
