import * as T from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { cast } from "./cast";
import { workshop } from "./workshop";
import { closetIdle } from "./closetIdle";
for (const c of cast)
  test(
    c.shell + " has a distinct wardrobe idle and releases before the next pose",
    () => {
      const k = workshop();
      try {
        const pet = k.companion(
          k.root,
          c.color,
          1.55,
          2,
          c.shell,
          c.shell === "Sprout",
          c.shell === "Original",
        );
        const idle = closetIdle(k, pet);
        k.finish();
        function sample(age: number, enabled = true, dark = false, x = 0) {
          k.moves.forEach((m) => m(0.13));
          idle.apply(age, enabled, x, 0, dark);
          k.root.updateMatrixWorld(true);
          const state: number[] = [];
          pet.actor.traverseVisible((o) =>
            state.push(...o.matrixWorld.elements),
          );
          assert.ok(state.every(Number.isFinite));
          return state;
        }
        const rest = sample(0, false);
        sample(0);
        sample(0.5, true, false, 1);
        assert.ok(pet.face.rotation.y > 0);
        sample(0.75, true, false, -1);
        assert.ok(pet.face.rotation.y < 0);
        sample(1.2);
        switch (c.shell) {
          case "Original":
            assert.ok(pet.lids[0].scale.y < 0.1 && pet.lids[1].scale.y > 0.5);
            break;
          case "Ember":
            assert.ok(pet.hinges[0].rotation.z < -0.3);
            break;
          case "Frost":
            assert.ok(pet.feet.every((f) => f.position.y > 0.24));
            break;
          case "Volt":
            sample(1.45);
            assert.ok(pet.feet[1].position.y > 0.21);
            break;
          case "Sprout":
            sample(1.82);
            assert.equal(idle.props.parent, pet.paws.children[1]);
            for (const yaw of [-0.94, 0, 0.94]) {
              pet.actor.rotation.y = yaw;
              const bud = pet.body.worldToLocal(
                idle.props.getWorldPosition(new T.Vector3()),
              );
              assert.ok(bud.z > 0.64 && bud.x > 0.35);
            }
            pet.actor.rotation.y = 0;
            break;
          case "Bubble":
            sample(1.85);
            assert.equal(idle.bubbles.filter((o) => o.visible).length, 3);
            break;
          case "Lunar":
            sample(2.07);
            assert.ok(pet.mouth.visible && pet.eyes.scale.y < 0.1);
            sample(2.07, true, true);
            assert.equal(pet.mouth.visible, false);
            break;
        }
        assert.deepEqual(sample(2.1, false), rest);
        assert.equal(idle.props.visible, false);
        assert.deepEqual(sample(2.12), rest);
      } finally {
        k.dispose();
      }
    },
  );
