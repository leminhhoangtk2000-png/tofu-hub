import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { village } from "./model";
import { pairs } from "./cast";

for (const [i, pair] of pairs.entries())
  test(
    pair.title + " frames its prop, accepts edge taps, then releases the pair",
    () => {
      const world = village(true, "Original");
      try {
        const play = world.outing.play;
        const frame = () => {
          world.moves.forEach((move) => move(1));
          world.root.updateMatrixWorld(true);
        };
        frame();
        world.outing.begin("play", pair.shells[0], 1, true);
        const arch = play.affection.show.getObjectByName("friendship-arch")!;
        for (let n = 1; n <= 3; n++) {
          assert.ok(play.sendHeart(1));
          frame();
          assert.equal(arch.visible, n === 3);
        }
        const active = arch.children.filter(
          (c) => c instanceof T.Group && c.visible,
        );
        assert.deepEqual(
          active.map((c) => c.name),
          [["blossoms", "moon-bubbles", "kite-bows"][i]],
        );
        const target = play.props[i];
        assert.ok(Math.abs(target.position.x) < 0.11);
        if (i === 0) assert.ok(target.position.x < 0);
        const ray = (x: number) =>
          new T.Raycaster(
            arch.localToWorld(new T.Vector3(x, 0, 3)),
            new T.Vector3(0, 0, -1).transformDirection(arch.matrixWorld),
          );
        const edge = ray(1);
        assert.ok(play.affection.archHit(edge));
        assert.equal(play.affection.archHit(ray(0)), false);
        const still = arch.matrixWorld.clone();
        frame();
        assert.deepEqual(arch.matrixWorld, still);
        assert.ok(play.encore(1));
        frame();
        assert.equal(play.affection.archHit(edge), false);
        assert.equal(play.affection.gather(1), 0);
        assert.equal(play.toy.lit, 3);
        world.outing.reset();
        frame();
        assert.equal(play.toy.lit, 0);
      } finally {
        world.dispose();
      }
    },
  );
