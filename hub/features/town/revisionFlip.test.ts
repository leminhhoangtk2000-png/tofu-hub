import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { workshop } from "./workshop";
import { revisionFlip } from "./revisionFlip";
test("Revision · edge-on flip, interrupt, original aspect and cleanup", () => {
  const k = workshop(),
    holder = k.group(k.root),
    geo = new T.PlaneGeometry();
  let disposed = 0;
  const flip = revisionFlip(k, holder, geo, () => {
    const texture = new T.Texture({
      width: 800,
      height: 400,
    } as HTMLImageElement);
    texture.addEventListener("dispose", () => disposed++);
    return texture;
  });
  k.finish();
  const pair = {
    source: "blob:prior",
    before: false,
    flip() {},
    failed() {
      assert.fail();
    },
  };
  function at(t: number, still = false) {
    holder.position.set(0, 0, 0);
    holder.rotation.set(0, 0, 0);
    return flip.sample(pair, t, still);
  }
  try {
    assert.equal(at(1), false);
    assert.ok(flip.tab.visible);
    pair.before = true;
    at(2);
    assert.equal(at(2.23), false);
    assert.ok(holder.position.z > 1);
    const angle = holder.rotation.y;
    pair.before = false;
    at(2.23);
    assert.equal(holder.rotation.y, angle);
    assert.equal(at(3), false);
    pair.before = true;
    at(4);
    assert.equal(at(4.44), true);
    assert.ok(Math.abs(holder.rotation.y) < Math.PI / 2);
    assert.equal(at(5), true);
    flip.fit(2, 1);
    assert.equal(flip.original.scale.x, 2);
    assert.equal(holder.rotation.y, 0);
    pair.before = false;
    assert.equal(at(5, true), false);
    assert.equal(holder.position.z, 0);
    flip.reset();
    assert.equal(disposed, 1);
    assert.equal(flip.original.material.map, null);
    assert.ok(!flip.tab.visible);
  } finally {
    flip.dispose();
    geo.dispose();
    k.dispose();
  }
});
