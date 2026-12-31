import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { townLights, meadowTile } from "./evening";
import { village } from "./model";

test("Mown ground tiles repeat at the same physical scale in both axes", () => {
  const tex = meadowTile();
  assert.equal(tex.wrapS, T.RepeatWrapping);
  assert.equal(tex.wrapT, T.RepeatWrapping);
  assert.ok(Math.abs(46 / tex.repeat.x - 85 / tex.repeat.y) < 1e-6);
  assert.ok(tex.generateMipmaps);
  tex.dispose();
});
for (const compact of [false, true]) {
  test(
    "Moving an entrance takes both porch lights with it, compact=" + compact,
    () => {
      const w = village(compact, "Original");
      try {
        const { lamps, locate } = townLights();
        locate(w.places);
        const first = lamps.map((p) => p.clone());
        const g = w.places[2];
        g.position.x += 0.88;
        g.position.y = -4.6;
        locate(w.places);
        lamps.forEach((p, i) => {
          if (i === 2 || i === 3) {
            assert.ok(p.y < 0);
            assert.ok(
              p.distanceTo(
                g.localToWorld(
                  new T.Vector3(i === 2 ? -1.42 : 1.42, 1.24, 1.31),
                ),
              ) < 1e-6,
            );
          } else assert.deepEqual(p, first[i]);
        });
        assert.equal(lamps[8].z, -w.places[2].position.z * 1.65 - 0.53);
      } finally {
        w.dispose();
      }
    },
  );
  test(
    "River lights follow ripples and boats, freeze in reduced motion and clear in rain, compact=" +
      compact,
    () => {
      const w = village(compact, "Frost");
      try {
        const swarm = w.root.getObjectByName(
          "river-fireflies",
        ) as T.InstancedMesh;
        const frame = (t: number) => w.moves.forEach((f) => f(t));
        w.sunlight(true);
        frame(1);
        assert.ok(!swarm.visible);
        w.sunlight(false);
        frame(2);
        assert.ok(swarm.visible);
        for (const side of [-1, 1]) {
          const z = side * w.brook.focus;
          w.brook.skiff.launch(side, 2);
          assert.ok(w.brook.touch(0, z, 2, true));
          frame(2);
          const before = swarm.instanceMatrix.array.slice();
          frame(2);
          assert.deepEqual(swarm.instanceMatrix.array, before);
          const m = new T.Matrix4(),
            v = new T.Vector3();
          let near = 0;
          for (let i = 0; i < swarm.count; i++) {
            swarm.getMatrixAt(i, m);
            v.setFromMatrixPosition(m);
            if (Math.hypot(v.x, v.z - z) < 0.64) near++;
            assert.ok(v.y > 0);
          }
          assert.ok(near >= swarm.count / 2);
        }
        w.season(4);
        frame(3);
        assert.ok(!swarm.visible);
        w.season(0);
        frame(4);
        assert.ok(swarm.visible);
        w.sunlight(true);
        frame(5);
        assert.ok(!swarm.visible);
      } finally {
        w.dispose();
      }
      assert.equal(w.root.getObjectByName("river-fireflies"), undefined);
    },
  );
}
