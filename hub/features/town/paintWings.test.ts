import { test } from "node:test";
import assert from "node:assert/strict";
import { workshop } from "./workshop";
import { paintWings } from "./paintWings";

function sample(compact: boolean) {
  const k = workshop(),
    cart = k.group(k.root, -3, 0, 5);
  const wings = paintWings(k, cart, compact);
  const places = [-1, 0, 1].map((x) => k.group(k.root, x * 3, 0, 0));
  k.finish();
  return { wings, places, dispose: k.dispose };
}
test("a second paint dab takes flight from the current position, then follows the artwork ID", () => {
  const { wings, places, dispose } = sample(false);
  try {
    const ids = ["a", "b", "c", "wall"];
    wings.update(0, false, true, ids, places);
    wings.launch(ids, 1);
    wings.update(1.71, false, true, ids, places);
    assert.equal(wings.ready, -1);
    const before = wings.moth.position.clone();
    wings.launch(ids, 1.71);
    wings.update(1.71, false, true, ids, places);
    assert.ok(before.distanceTo(wings.moth.position) < 0.05);
    wings.update(4, false, true, ids, places);
    assert.equal(wings.ready, 1);
    wings.update(5, false, true, ["b", "a"], places);
    assert.equal(wings.ready, 0);
    assert.ok(wings.moth.position.x < -3);
    wings.update(6, false, true, ["a"], places);
    assert.equal(wings.ready, -1);
    assert.equal(wings.selected, "");
  } finally {
    dispose();
  }
});
test("reduced motion lands immediately, skips wall works, and hides for inspection", () => {
  const { wings, places, dispose } = sample(true);
  try {
    const ids = ["a", "b", "c", "wall"];
    wings.update(1, true, true, ids, places);
    for (const id of ["a", "b", "c", "a"]) {
      wings.launch(ids, 1);
      wings.update(1, true, true, ids, places);
      assert.equal(wings.selected, id);
      assert.equal(wings.ready, ids.indexOf(id));
    }
    wings.update(1, true, false, ids, places);
    assert.equal(wings.moth.visible, false);
    assert.equal(wings.ready, -1);
    wings.update(1, true, true, [], places);
    assert.equal(wings.moth.visible, false);
  } finally {
    dispose();
  }
});
