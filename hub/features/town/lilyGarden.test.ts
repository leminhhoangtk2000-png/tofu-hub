import test from "node:test";
import assert from "node:assert/strict";
import { bank, brook } from "./brook";
import { workshop } from "./workshop";
import { bankButterflies } from "./bankButterflies";
import { widthAt } from "./shoreline";

for (const [x, z] of [
  [4.65, 3.35],
  [2.58, 5.3],
]) {
  test(
    "Wave opens local flowers and the dragonfly lands by the nearest bloom, Z=" +
      z,
    () => {
      const k = workshop(),
        pool = brook(k, z * 1.65);
      const { lilies } = pool;
      k.finish();
      try {
        const tick = (t: number) => k.moves.forEach((fn) => fn(t));
        const idle = lilies.petals.instanceMatrix.version;
        tick(0.1);
        assert.equal(lilies.petals.instanceMatrix.version, idle);
        const target = lilies.locations
          .filter((f) => f.z > 0)
          .sort(
            (a, b) => Math.abs(a.z - pool.focus) - Math.abs(b.z - pool.focus),
          )[0];
        assert.ok(pool.touch(target.x, target.z, 1));
        tick(1.38);
        assert.ok(target.open > 0 && target.open < 1);
        assert.ok(lilies.locations.every((f) => f === target || !f.open));
        tick(3);
        assert.equal(target.open, 1);
        assert.ok(lilies.insect.visible);
        assert.ok(Math.abs(lilies.insect.position.x - target.x) < 0.001);
        assert.ok(Math.abs(lilies.insect.position.z - target.z) < 0.001);
        assert.ok(lilies.locations.every((f) => f.z > 0 || f.open === 0));
        pool.touch(target.x, target.z, 3);
        tick(3.01);
        assert.equal(target.open, 1);
        assert.ok(lilies.insect.scale.x > 0.99);
        tick(11);
        assert.ok(
          !lilies.insect.visible && lilies.locations.every((f) => f.open === 0),
        );
        pool.touch(0, -pool.focus, 12, true);
        tick(12);
        assert.ok(lilies.locations.some((f) => f.z < 0 && f.open === 1));
        const still = lilies.insect.position.clone();
        tick(12);
        assert.deepEqual(still, lilies.insect.position);
        lilies.light(1);
        assert.ok(lilies.petals.material.emissive.r > 0);
      } finally {
        lilies.dispose();
        k.dispose();
      }
    },
  );
  test(
    "Butterflies stay clear of the channel and shelter in rain and snow, Z=" +
      z,
    () => {
      const k = workshop(),
        swarm = bankButterflies(k, x, z);
      k.finish();
      try {
        for (let t = 0; t < 19; t += 0.08) {
          k.moves.forEach((fn) => fn(t));
          for (const b of swarm.butterflies) {
            const p = b.position;
            assert.ok(Math.abs(p.x - bank(p.z)) > widthAt(p.z) + 0.4);
          }
        }
        for (const id of [2, 4, 1]) {
          swarm.season(id);
          assert.ok(swarm.butterflies.every((b) => b.visible === (id === 1)));
        }
      } finally {
        k.dispose();
      }
    },
  );
}
