import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { fittingStage } from "./fittingStage";
import { interior } from "./interiors";
import { quilt } from "./quilt";
import { workshop } from "./workshop";
import { cast } from "./cast";

test("Clothing changes at the back seam and the landing returns to the user's view", () => {
  const center = new T.Group();
  const stage = fittingStage(center, "Original");
  try {
    for (const [i, c] of cast.slice(1).entries()) {
      const angle = [0, 0.55, Math.PI, 4.3, -2.31, 10.37][i];
      const before = stage.model;
      stage.choose(c.shell, angle, 0, false);
      stage.sample(110, false);
      stage.move(0.5);
      assert.equal(stage.pressure, 1);
      assert.ok(stage.model.position.y < 1.28);
      stage.sample(394, false);
      assert.equal(stage.model, before);
      stage.sample(395, false);
      stage.move(0.7);
      assert.equal(stage.model.userData.shell, c.shell);
      assert.ok(Math.cos(stage.angle + angle) < -0.99999);
      assert.ok(stage.model.position.y > 1.46);
      assert.equal(center.children.length, 1);
      stage.sample(685, false);
      assert.ok(stage.pressure > 0.75);
      stage.sample(880, false);
      stage.move(1.6);
      assert.equal(stage.model.position.y, 1.28);
      assert.equal(stage.angle, 0);
      assert.equal(stage.pressure, 0);
    }
  } finally {
    stage.dispose();
  }
  assert.equal(center.children.length, 0);
});

test("Only the last preview lands, even when interrupted by a new input or reduced motion", () => {
  const stage = fittingStage(new T.Group(), "Original");
  try {
    stage.choose("Ember", 0.3, 0, false);
    stage.sample(270, false);
    const angle = stage.angle;
    stage.choose("Volt", 0.3, 270, false);
    stage.sample(270, false);
    assert.equal(stage.angle, angle);
    stage.sample(619, false);
    assert.equal(stage.model.userData.shell, "Original");
    stage.choose("Frost", 0.3, 620, false);
    stage.sample(625, true);
    assert.equal(stage.model.userData.shell, "Frost");
    assert.equal(stage.angle, 0);
    stage.choose("Lunar", 0.3, 700, true);
    assert.equal(stage.model.userData.shell, "Lunar");
    stage.choose("Sprout", 0.3, 740, false);
    stage.finish();
    assert.equal(stage.model.userData.shell, "Sprout");
  } finally {
    stage.dispose();
  }
});

test("Duvet is stitched face up, yields in the middle and releases its textures", () => {
  const k = workshop();
  const bed = quilt(k, k.root);
  k.finish();
  const { geometry: g, material: m } = bed.surface;
  let count = 0;
  for (const res of [g, m, m.map, m.bumpMap])
    res.addEventListener("dispose", () => count++);
  try {
    for (const attr of Object.values(g.attributes))
      assert.ok(attr.array.every(Number.isFinite));
    const where = new T.Vector3();
    let most = 0;
    for (let i = 0; i < g.attributes.position.count; i++) {
      where.fromBufferAttribute(g.attributes.position, i);
      const dy = g.morphAttributes.position[0].getY(i);
      assert.ok(dy <= 0);
      most = Math.min(most, dy);
      if (Math.abs(where.x) > 1.5) assert.ok(dy > -0.001);
      if (Math.abs(where.x) < 1 && where.z < 1)
        assert.ok(g.attributes.normal.getY(i) > 0.5);
    }
    assert.ok(most < -0.06);
    bed.press(0.7, 0);
    assert.equal(bed.surface.morphTargetInfluences[0], 0.7);
    bed.press(0, 1);
    assert.equal(bed.surface.morphTargetInfluences[0], 0);
  } finally {
    bed.dispose();
    k.dispose();
  }
  assert.equal(count, 4);
});

test("Trying on a shell preserves furniture, mounted collection, and home identity", () => {
  const room = interior(0, true, "Original", [], ["Original", "Ember"]);
  try {
    const shelves = room.places[0].children.slice();
    const bed = room.places[1].children.find(
      (o) => o instanceof T.Mesh && o.morphTargetInfluences?.length,
    );
    assert.ok(bed);
    room.fitting.choose("Bubble", 0, 0, false);
    room.fitting.sample(685, false);
    room.moves.forEach((f) => f(0.685));
    assert.ok(room.places[1].children.includes(bed));
    assert.equal(room.homeShell, "Original");
    assert.equal(room.model.userData.shell, "Bubble");
    assert.deepEqual(room.places[0].children, shelves);
  } finally {
    room.dispose();
  }
});

test("pinned mannequin shares angle and scale, swaps on two arcs and releases on solo", () => {
  const center = new T.Group(),
    stage = fittingStage(center, "Lunar");
  try {
    const frame = (ms: number, pin: string, still = false) => {
      stage.sample(ms, still);
      stage.move(ms / 1000);
      stage.model.rotation.y = 1.03;
      stage.compare(pin, 1.03, 3.59, ms, ms / 1000, still, -1);
      center.updateMatrixWorld(true);
    };
    frame(0, "Original");
    frame(500, "Original");
    const a = stage.pinned!,
      b = stage.model;
    assert.equal(a.userData.shell, "Original");
    assert.equal(a.rotation.y, b.rotation.y);
    assert.ok(a.parent!.scale.equals(b.parent!.scale));
    assert.ok(a.parent!.position.x < 0 && b.parent!.position.x > 0);
    const point = a.localToWorld(new T.Vector3(0, 0.69, 0));
    assert.ok(
      stage.hitPinned(
        new T.Raycaster(
          point.add(new T.Vector3(0, 0, 4)),
          new T.Vector3(0, 0, -1),
        ),
      ),
    );
    stage.choose("Original", 1.03, 500, false);
    frame(810, "Lunar");
    assert.equal(stage.model, a);
    assert.equal(stage.pinned, b);
    assert.ok(a.parent!.position.z - b.parent!.position.z > 1.2);
    frame(1200, "Lunar");
    assert.ok(a.parent!.position.x > 0 && b.parent!.position.x < 0);
    frame(1220, "");
    assert.equal(stage.pinned, undefined);
    assert.equal(center.children.length, 1);
    assert.equal(a.parent!.scale.x, 1);
    assert.equal(a.parent!.position.length(), 0);
  } finally {
    stage.dispose();
  }
  assert.equal(center.children.length, 0);
});
test("instant swaps and rapid reselect never hide the only remaining shell", () => {
  const center = new T.Group(),
    stage = fittingStage(center, "Frost");
  try {
    stage.compare("Volt", 0, 5, 0, 0, false, -1);
    stage.choose("Volt", 0, 1, true);
    stage.compare("Volt", 0, 5, 1, 0, true, -1);
    assert.ok(stage.model.parent!.visible);
    assert.equal(stage.pinned, undefined);
    stage.compare("Frost", 0, 5, 2, 0, true, -1);
    stage.choose("Frost", 0, 3, true);
    stage.compare("Volt", 0, 5, 3, 0, true, -1);
    assert.ok(stage.model.parent!.position.x > 0);
    assert.equal(Math.abs(stage.pinned!.parent!.position.z), 0);
  } finally {
    stage.dispose();
  }
});
