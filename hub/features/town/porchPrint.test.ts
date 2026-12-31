import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { workshop } from "./workshop";
import { porchPrint } from "./porchPrint";
function fixture() {
  const k = workshop(),
    pending: Array<(t: T.Texture) => void> = [];
  const loader = new T.TextureLoader();
  loader.load = (_url, resolve) => {
    pending.push(resolve!);
    return new T.Texture();
  };
  const stand = porchPrint(k, k.root, loader);
  k.finish();
  return {
    stand,
    resolve(index: number, width = 90, height = 150) {
      const texture = new T.Texture();
      texture.image = { width, height };
      let released = false;
      texture.addEventListener("dispose", () => {
        released = true;
      });
      pending[index](texture);
      return () => released;
    },
  };
}
test("An older load cannot replace a newly selected print, including a reused URL", () => {
  const { stand, resolve } = fixture();
  stand.show("first", "a");
  stand.show("second", "b");
  stand.show("third", "a");
  const released = resolve(2);
  assert.ok(resolve(1)());
  assert.ok(resolve(0)());
  assert.equal(stand.id, "third");
  assert.ok(stand.ready);
  assert.equal(released(), false);
  stand.show("", "");
  assert.ok(released());
  assert.equal(stand.image.material.map, null);
  assert.equal(stand.panel.visible, false);
  stand.dispose();
});
test("Fold, reduced pose, handle visibility and image aspect ratios", () => {
  const { stand, resolve } = fixture();
  stand.show("first", "a");
  resolve(0);
  assert.equal(stand.pose(0, false, true, 2), false);
  assert.equal(stand.pose(0.7, false, true, 2), true);
  assert.ok(stand.handle.visible);
  assert.equal(stand.image.scale.x / stand.image.scale.y, 0.6);
  stand.show("second", "b");
  resolve(1, 900, 100);
  assert.equal(stand.pose(0.71, true, true, 1), true);
  assert.equal(stand.handle.visible, false);
  assert.equal(stand.image.scale.x / stand.image.scale.y, 9);
  stand.dispose();
});
test("Invalid images leave the crank available and disposal rejects late callbacks", () => {
  const { stand, resolve } = fixture();
  stand.show("first", "a");
  assert.ok(resolve(0, 100, 0)());
  assert.equal(stand.pose(4, true, true, 2), false);
  assert.ok(
    stand.handle.visible && stand.panel.visible && !stand.image.visible,
  );
  stand.show("second", "b");
  stand.dispose();
  assert.ok(resolve(1)());
  assert.equal(stand.ready, false);
});
