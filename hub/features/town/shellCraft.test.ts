import test from "node:test";
import assert from "node:assert/strict";
import { cast } from "./cast";
import { workshop } from "./workshop";
import { mirrorPose } from "./mirrorPose";
import * as T from "three";

for (const { shell, color } of cast) {
  test(
    shell +
      " accessory reacts separately from the face and settles without touching the outfit",
    () => {
      const k = workshop(),
        pet = k.companion(k.root, color, 1, 0, shell);
      const pose = mirrorPose(k, pet),
        { craft } = pose;
      k.finish();
      try {
        const sample = () => {
          k.moves.forEach((fn) => fn(1));
          k.root.updateMatrixWorld(true);
        };
        sample();
        const center = pet.face.localToWorld(new T.Vector3(0, 0, 2));
        const dir = new T.Vector3(0, 0, -1).transformDirection(
          pet.face.matrixWorld,
        );
        const front = pose.hit(new T.Raycaster(center, dir));
        assert.ok(front);
        assert.equal(craft.joint(front.object), -1);
        for (const [i, hinge] of pet.hinges.entries()) {
          let meshes = 0;
          hinge.traverse((obj) => {
            if (obj instanceof T.Mesh) {
              meshes++;
              assert.equal(craft.joint(obj), i);
            }
          });
          assert.ok(meshes);
          sample();
          const initial = pet.face.rotation.z;
          craft.touch(100, i);
          assert.equal(craft.apply(570, false), true);
          assert.notEqual(pet.face.rotation.z, initial);
          assert.ok(craft.fx.visible);
          sample();
          assert.equal(craft.apply(1800, false), false);
          assert.equal(pet.face.rotation.z, initial);
          assert.equal(craft.fx.visible, false);
        }
        craft.touch(2000);
        const still = (time: number) => {
          sample();
          craft.apply(time, true);
          k.root.updateMatrixWorld(true);
          return craft.fx.children.map((m) => m.matrixWorld.toArray());
        };
        assert.deepEqual(still(2110), still(2820));
        assert.equal(craft.apply(2900, false, false), false);
        assert.equal(craft.apply(2990, false), false);
        assert.equal(pet.actor.userData.shell, shell);
      } finally {
        k.dispose();
      }
    },
  );
}

test("Lunar halo accepts a near miss while bobbing but not the visor", () => {
  const k = workshop(),
    pet = k.companion(k.root, "#8261bc", 1.55, 2, "Lunar");
  const { craft } = mirrorPose(k, pet);
  k.finish();
  try {
    for (const t of [0, 1, 2, 3, 4]) {
      k.moves.forEach((fn) => fn(t));
      k.root.updateMatrixWorld(true);
      const rayAt = (y: number) =>
        new T.Raycaster(
          pet.face.localToWorld(new T.Vector3(0, y, 2)),
          new T.Vector3(0, 0, -1).transformDirection(pet.face.matrixWorld),
        );
      assert.ok(craft.haloHit(rayAt(0.95)));
      assert.equal(craft.haloHit(rayAt(0.05)), false);
    }
  } finally {
    k.dispose();
  }
});
