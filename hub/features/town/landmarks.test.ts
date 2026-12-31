import test from "node:test";
import assert from "node:assert/strict";
import { BufferAttribute, InstancedMesh, Raycaster, Vector3 } from "three";
import { landmarks } from "./landmarks";
import { workshop } from "./workshop";

function roofs() {
  const k = workshop();
  const places = Array.from({ length: 5 }, (_, i) => k.group(k.root, i * 5));
  const animate = landmarks(k, places);
  k.finish();
  function pose(time: number, selected: number, reduce = false) {
    animate(time, selected, 1, reduce);
    k.root.updateMatrixWorld(true);
    return places.map((g) => {
      const matrix: number[] = [];
      g.traverse((o) => matrix.push(...o.matrixWorld.elements));
      assert.ok(matrix.every(Number.isFinite));
      return matrix;
    });
  }
  return { k, places, pose };
}
test("Each rooftop responds independently, settles and respects reduced motion", () => {
  const { k, pose } = roofs();
  try {
    const rest = pose(3, -1);
    for (let i = 1; i <= 4; i++) {
      const focused = pose(3, i);
      assert.notDeepEqual(focused[i], rest[i]);
      focused.forEach((p, j) => {
        if (i !== j) assert.deepEqual(p, rest[j]);
      });
    }
    assert.deepEqual(pose(3, -1), rest);
    assert.deepEqual(pose(4, 2, true), pose(29, 4, true));
  } finally {
    k.dispose();
  }
});
test("Each sculpted roof is pickable and keeps its meshes across animations", () => {
  const { k, places, pose } = roofs();
  try {
    const meshes = new Set<InstancedMesh>();
    k.root.traverse((o) => {
      if (o instanceof InstancedMesh) meshes.add(o);
    });
    for (let i = 1; i <= 4; i++) {
      pose(i * 3, i);
      const ray = new Raycaster(
        new Vector3(i * 5, 10, 0),
        new Vector3(0, -1, 0),
      );
      const hit = ray.intersectObjects(places, true)[0];
      assert.ok(hit && places[i].getObjectById(hit.object.id));
      assert.ok(hit.point.y > 2);
    }
    k.root.traverse((o) => {
      if (o instanceof InstancedMesh) assert.ok(meshes.delete(o));
    });
    assert.equal(meshes.size, 0);
  } finally {
    k.dispose();
  }
});

test("Forked tower flags ripple from a fixed hoist and stop uploading in reduced motion", () => {
  const { k, places, pose } = roofs();
  try {
    const flags: InstancedMesh[] = [];
    places[4].traverse((o) => {
      if (o instanceof InstancedMesh && o.geometry.type === "PlaneGeometry")
        flags.push(o);
    });
    assert.equal(flags.length, 2);
    pose(1, -1);
    const before = flags.map((o) =>
      o.geometry.attributes.position.array.slice(),
    );
    pose(2, 4);
    flags.forEach((o, i) => {
      const a = o.geometry.attributes.position;
      assert.notDeepEqual(a.array, before[i]);
      for (let j = 0; j < a.count; j++) {
        if (a.getX(j) === 0) assert.ok(Math.abs(a.getZ(j)) < 1e-6);
        assert.ok(Math.abs(a.getZ(j)) < 0.14);
      }
    });
    pose(3, -1, true);
    const v = flags.map(
      (o) => (o.geometry.attributes.position as BufferAttribute).version,
    );
    pose(7, 4, true);
    assert.deepEqual(
      flags.map(
        (o) => (o.geometry.attributes.position as BufferAttribute).version,
      ),
      v,
    );
  } finally {
    k.dispose();
  }
});
