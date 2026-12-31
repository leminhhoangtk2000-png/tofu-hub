import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";

for (const compact of [true, false]) {
  test(
    "Event spectators relay the wave in distance order and release the floor, compact=" +
      compact,
    () => {
      const r = interior(3, compact, "Original");
      const show = r.concert!;
      const frame = (t: number, enabled = true) => {
        r.moves.forEach((f) => f(t));
        show.update(t, enabled);
        r.root.updateMatrixWorld(true);
      };
      try {
        frame(1);
        assert.equal(
          new Set(show.fans.map((f) => f.pet.actor.userData.shell)).size,
          4,
        );
        const seats = show.fans.map((f) => f.pet.actor.position.y);
        const ray = new T.Raycaster();
        for (const [i, f] of show.fans.entries()) {
          const pos = f.seat.getWorldPosition(new T.Vector3());
          pos.y = 9;
          ray.set(pos, new T.Vector3(0, -1, 0));
          assert.equal(show.pick(ray), i);
        }
        for (const source of [0, 3]) {
          show.cheer(1, false, source);
          frame(1.24);
          assert.ok(show.fans[source].pet.actor.position.y > 1);
          assert.equal(
            show.fans[3 - source].pet.actor.position.y,
            seats[3 - source],
          );
          frame(1.8);
          assert.ok(show.fans[3 - source].pet.actor.position.y > 1);
          frame(4);
          assert.deepEqual(
            show.fans.map((f) => f.pet.actor.position.y),
            seats,
          );
        }
        show.cheer(5, true);
        frame(5);
        const poses = () =>
          show.fans.map((f) => [
            ...f.pet.actor.matrixWorld.toArray(),
            ...f.wand.matrixWorld.toArray(),
          ]);
        const still = poses();
        frame(5);
        assert.deepEqual(poses(), still);
        frame(5, false);
        assert.equal(show.pick(ray), -1);
        frame(5);
        assert.deepEqual(
          show.fans.map((f) => f.pet.actor.position.y),
          seats,
        );
      } finally {
        r.dispose();
      }
    },
  );
}
