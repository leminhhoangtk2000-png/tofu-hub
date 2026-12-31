import test from "node:test";
import assert from "node:assert/strict";
import { OrthographicCamera, Vector3, Raycaster, Matrix4, Color } from "three";
import { village } from "./model";

for (const compact of [true, false])
  test(
    "The moving camera keeps orchard layers together, compact=" + compact,
    () => {
      const world = village(compact, "Original");
      try {
        const { grove } = world;
        const camera = new OrthographicCamera(-3, 3, 3, -3, 0.1, 60);
        const total = grove.batches.reduce((n, b) => n + b.rows.length, 0);
        for (const [season, visible] of [
          [1, 1],
          [2, 2],
          [3, 3],
          [4, 0],
          [0, 3],
        ]) {
          world.season(season);
          for (const x of [-8, 8]) {
            camera.position.set(x, 24, 2);
            camera.lookAt(x, 0, 0);
            camera.updateMatrixWorld();
            grove.update(1, true, camera);
            const count = grove.batches.reduce(
              (n, b) => n + b.layers[0].count,
              0,
            );
            assert.ok(count > 0 && count < total);
            for (const { layers } of grove.batches) {
              assert.equal(
                layers.filter((m) => m.visible).length,
                visible ? 2 : 1,
              );
              const m = layers[0];
              assert.equal(m.count, layers[visible].count);
              for (let i = 0; i < m.count; i++) {
                const pose = new Matrix4(),
                  other = new Matrix4();
                m.getMatrixAt(i, pose);
                layers[visible].getMatrixAt(i, other);
                assert.deepEqual(pose, other);
                assert.equal(Math.sign(pose.elements[12]), Math.sign(x));
                const dye = new Color();
                m.getColorAt(i, dye);
                assert.ok(dye.g > 0);
              }
            }
          }
        }
      } finally {
        world.dispose();
      }
    },
  );
test("A crown responds to a direct ray, settles after shaking, and resets on weather change", () => {
  const world = village(true, "Original");
  try {
    const grove = world.grove;
    const tree = grove.batches
      .flatMap((b) => b.rows)
      .find((t) => t.seed === 662)!;
    const ray = new Raycaster(
      new Vector3(tree.x, 10, tree.z),
      new Vector3(0, -1, 0),
    );
    assert.equal(grove.pick(ray), tree);
    ray.ray.origin.x = 0;
    assert.equal(grove.pick(ray), undefined);
    grove.shake(tree, 1);
    grove.update(1.58, false);
    assert.ok(grove.scatter.visible);
    grove.update(4, false);
    assert.ok(!grove.scatter.visible);
    grove.shake(tree, 1, true);
    grove.update(1, true);
    const before = grove.scatter.instanceMatrix.version;
    grove.update(1, true);
    assert.equal(grove.scatter.instanceMatrix.version, before);
    world.season(2);
    assert.ok(!grove.scatter.visible);
  } finally {
    world.dispose();
  }
});
