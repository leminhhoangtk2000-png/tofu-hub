import test from "node:test";
import assert from "node:assert/strict";
import { cast } from "./cast";
import { workshop } from "./workshop";
import { figurines } from "./figurines";
import { foxBrush } from "./couture";
import { mirrorPose } from "./mirrorPose";

test("Ember tail sweep has finite endpoints, smooth normals and matching colour seams", () => {
  const [ginger, tip] = foxBrush();
  try {
    for (const geo of [ginger, tip]) {
      for (const key of ["position", "normal", "uv"])
        assert.ok(geo.attributes[key].array.every(Number.isFinite));
      assert.ok(geo.index.count > 0);
    }
    const a = new Set(ginger.index.array),
      b = new Set(tip.index.array);
    const seam = Array.from(a).filter((i) => b.has(i));
    assert.equal(seam.length, 24);
    for (const i of seam)
      for (const key of ["normal", "position"]) {
        const read = (geo: typeof tip) =>
          geo.attributes[key].array.slice(i * 3, i * 3 + 3);
        assert.deepEqual(read(ginger), read(tip));
      }
  } finally {
    ginger.dispose();
    tip.dispose();
  }
});
test("The shelf builds only requested looks, one coloured mesh per costume, and releases them", () => {
  for (const names of [
    ["Original"],
    ["Lunar", "Sprout"],
    cast.map((x) => x.shell),
  ]) {
    const rail = figurines(names);
    assert.deepEqual(
      rail.toys.map((t) => t.name),
      names,
    );
    let released = 0;
    for (const toy of rail.toys) {
      const geo = toy.geometry;
      assert.equal(geo.attributes.color.count, geo.attributes.position.count);
      assert.ok(geo.attributes.position.array.every(Number.isFinite));
      assert.ok(geo.index.count > 100);
      assert.ok(geo.boundingBox.max.y <= 1.001);
      assert.ok(Math.abs(geo.boundingBox.min.y) < 0.001);
      geo.addEventListener("dispose", () => released++);
    }
    rail.dispose();
    assert.equal(released, names.length);
    assert.equal(rail.root.children.length, 0);
  }
});
for (const c of cast)
  test(
    c.shell +
      " mirror performance settles to the same idle pose and preserves drag angle",
    () => {
      const k = workshop();
      const pet = k.companion(k.root, c.color, 1.55, 2, c.shell);
      const pose = mirrorPose(k, pet);
      k.finish();
      const at = (age: number) => {
        k.moves.forEach((fn) => fn(1.3));
        pet.actor.rotation.y = 0.31;
        pose.apply(age, true);
        k.root.updateMatrixWorld(true);
        const values: number[] = [];
        pet.actor.traverseVisible((o) =>
          values.push(...o.matrixWorld.elements),
        );
        assert.ok(values.every(Number.isFinite));
        return values;
      };
      try {
        const idle = at(-1),
          posed = at(0.91);
        assert.notDeepEqual(idle, posed);
        for (let i = 0; i < 60; i++) at(i / 25);
        assert.deepEqual(at(0.91), posed);
        assert.deepEqual(at(2.39), idle);
        assert.equal(pose.prop.visible, false);
        at(0.675);
        assert.deepEqual(at(-1), idle);
        assert.equal(pet.actor.rotation.y, 0.31);
      } finally {
        k.dispose();
      }
    },
  );
