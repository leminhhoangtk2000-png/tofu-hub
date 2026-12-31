import assert from "node:assert/strict";
import test from "node:test";
import { workshop } from "./workshop";
import { foldMap, type FoldFeed } from "./foldMap";

test("Fold-out trail opens before the stitches, ferries Yuki, and removes obsolete credit", () => {
  const kit = workshop(),
    atlas = foldMap(kit);
  const d: FoldFeed = {
    kind: "fold",
    id: "one",
    active: 1,
    previous: true,
    credited: true,
    thread: true,
    next: false,
    select() {},
    travel() {},
  };
  kit.finish();
  try {
    atlas.update(d, 1, false);
    assert.ok(atlas.pages[0].hinge.rotation.z < -2);
    assert.equal(atlas.boat.visible, false);
    atlas.update(d, 2, false);
    const stitches = atlas.pages[1].stitches;
    assert.ok(stitches[0].visible && !stitches[9].visible);
    d.active = 2;
    atlas.update(d, 2.1, false);
    atlas.update(d, 2.37, false);
    assert.ok(atlas.boat.position.x > 0 && atlas.boat.position.x < 1.8);
    atlas.update({ ...d, thread: false, previous: false }, 3, false);
    assert.ok(!atlas.pages[1].path.visible && atlas.pages[1].seal.visible);
    atlas.update({ ...d, id: "two", active: 0, credited: false }, 4, true);
    assert.equal(atlas.boat.position.x, -1.8);
    assert.equal(atlas.pages[1].seal.visible, false);
    assert.ok(stitches.every((s) => s.visible));
    atlas.update(null, 5, false);
    assert.equal(atlas.site.visible, false);
  } finally {
    kit.dispose();
  }
});
