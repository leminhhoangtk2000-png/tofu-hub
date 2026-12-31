import test from "node:test";
import assert from "node:assert/strict";
import { entrances } from "./entrances";
import { workshop } from "./workshop";
import { Box3 } from "three";
function build() {
  const k = workshop();
  const places = Array.from({ length: 5 }, () => k.group(k.root));
  const portals = entrances(k, places);
  k.finish();
  return { ...k, ...portals, places };
}
test("The lodge swings, the studio opens both leaves, the tent gathers and the keep raises its gate", () => {
  const { openDoors, doors, places, dispose } = build();
  try {
    const [, lodge, atelier, tent, keep] = doors;
    openDoors(1, -1, -1, 1);
    assert.ok(lodge.rotation.y < -1.4);
    assert.equal(tent.scale.x, 1);
    openDoors(2, -1, -1, 1);
    assert.equal(Math.abs(lodge.rotation.y), 0);
    assert.ok(atelier.rotation.y < -1.3);
    assert.ok(
      places[2].children.some(
        (leaf) => leaf.rotation.y === -atelier.rotation.y,
      ),
    );
    openDoors(3, -1, -1, 1);
    assert.ok(tent.scale.x < 0.2);
    const before = new Box3().setFromObject(keep);
    openDoors(4, -1, -1, 1);
    assert.equal(tent.scale.x, 1);
    const after = new Box3().setFromObject(keep);
    assert.ok(after.min.y > before.min.y + 0.7);
    assert.ok(after.max.y < 1.4);
  } finally {
    dispose();
  }
});
test("Hover, guide and arrival open in stages and reset without drift", () => {
  const { openDoors, doors, dispose } = build();
  try {
    for (let i = 1; i <= 4; i++) {
      const door = doors[i];
      function delta() {
        if (i === 3) return 1 - door.scale.x;
        if (i === 4) return 1 - door.scale.y;
        return Math.abs(door.rotation.y);
      }
      openDoors(-1, -1, i, 1);
      const peek = delta();
      openDoors(-1, i, -1, 1);
      const welcome = delta();
      openDoors(i, -1, -1, 1);
      assert.ok(peek > 0 && peek < welcome && welcome < delta());
      for (let j = 0; j < 90; j++) openDoors(-1, -1, -1, 0.25);
      assert.ok(delta() < 1e-8);
    }
  } finally {
    dispose();
  }
});
