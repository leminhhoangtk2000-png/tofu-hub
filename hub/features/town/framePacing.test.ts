import test from "node:test";
import assert from "node:assert/strict";
import { framePacing } from "./framePacing";
test("Frame deadlines support 60 fps desktop and 30 fps handheld across display refresh rates", () => {
  for (const hz of [60, 90, 120, 144]) {
    for (const [background, slow, target] of [
      [false, false, 60],
      [false, true, 30],
      [true, false, 20],
    ] as const) {
      const due = framePacing();
      let count = 0;
      for (let i = 0; i < hz * 5; i++)
        if (due((i * 1000) / hz, background, slow)) count++;
      assert.equal(count, 5 * target);
    }
  }
});
test("Frame scheduling recovers from tab suspension without catch-up frames", () => {
  const due = framePacing();
  assert.ok(due(0, false, false));
  assert.ok(due(5000, false, false));
  assert.ok(!due(5001, false, false));
  assert.ok(due(5017, false, false));
});
