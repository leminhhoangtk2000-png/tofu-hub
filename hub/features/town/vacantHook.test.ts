import { test } from "node:test";
import assert from "node:assert/strict";
import { interior } from "./interiors";
test("The ribbon settles, stays still in reduced motion and leaves the stage after selection", () => {
  const r = interior(2, true, "Original");
  try {
    const hook = r.vacant!;
    assert.ok(!hook.root.visible);
    hook.pose(true, 1, false);
    assert.ok(hook.root.visible && hook.tag.rotation.z > 0.5);
    hook.pose(true, 4, false);
    assert.ok(Math.abs(hook.tag.rotation.z) < 0.06);
    hook.pose(true, 5, true);
    assert.equal(hook.tag.rotation.z, 0);
    hook.pose(false, 6, false);
    assert.ok(!hook.root.visible);
  } finally {
    r.dispose();
  }
});
