import test from "node:test";
import assert from "node:assert/strict";
import { keepsake, type KeepsakeFeed } from "./keepsake";

test("Memory box clears revoked content and folds after the photograph clears the lid", () => {
  const box = keepsake();
  const d: KeepsakeFeed = {
    kind: "keepsake",
    step: 0,
    image: "/a.webp",
    quote: "A memory",
    advance() {},
  };
  try {
    box.update(d, 0, true);
    assert.ok(Math.abs(box.lid.rotation.x) < 0.001);
    d.step = 1;
    box.update(d, 1, true);
    assert.ok(box.lid.rotation.x < -1.5);
    d.step = 2;
    box.update(d, 1.1, false);
    box.update(d, 1.57, false);
    assert.ok(box.card.position.y > 2 && box.lid.rotation.x < -1.5);
    box.update(d, 2.1, false);
    assert.ok(Math.abs(box.lid.rotation.x) < 0.001);
    d.step = 3;
    box.update(d, 3, true);
    assert.equal(box.card.rotation.y, Math.PI);
    box.update({ ...d, step: 0, image: "", quote: "" }, 4, false);
    assert.ok(!box.card.visible && !box.photo.visible && !box.note.visible);
  } finally {
    box.dispose();
  }
});
