import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { interior } from "./interiors";

for (const compact of [true, false]) {
  test(`Yuki can redirect mid-step and settle at each station, compact=${compact}`, () => {
    const room = interior(1, compact, "Original");
    const lodge = room.lodge!;
    room.moves.forEach(move => move(1));
    lodge.point(1, 1);
    lodge.update(1.57, -1, false, true);
    const pos = room.host.position.clone();
    lodge.point(2, 1.57);
    lodge.update(1.57, -1, false, true);
    assert.ok(pos.distanceTo(room.host.position) < 1e-6);
    lodge.update(3.5, -1, false, true);
    assert.ok(room.host.position.x > 0);
    lodge.point(0, 4);
    lodge.update(4, -1, true, true);
    assert.ok(room.host.position.x < 0);
    assert.equal(lodge.selected, 0);
    lodge.update(5, -1, true, false);
    assert.equal(lodge.selected, -1);
    room.dispose();
  });
}
test("Quest compass only responds in the lobby and the envelope tracks the live brief", () => {
  const room = interior(1, false, "Original");
  const lodge = room.lodge!;
  lodge.title("  River hunt ");
  assert.equal(lodge.caption, "River hunt");
  lodge.title("");
  assert.equal(lodge.caption, "Showcase");
  room.root.updateMatrixWorld(true);
  const start = lodge.compass.getWorldPosition(new Vector3());
  start.y += 3;
  const ray = new Raycaster(start, new Vector3(0,-1,0));
  assert.ok(lodge.hit(ray));
  lodge.update(1, -1, false, false);
  assert.ok(!lodge.hit(ray));
  room.dispose();
});
