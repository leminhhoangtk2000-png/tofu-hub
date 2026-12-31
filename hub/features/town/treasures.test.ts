import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { treasures, type TrailFeed } from "./treasures";
import { trail } from "../events/trail";
for (const step of [0, 1, 2, 3])
  test("Hunt · ray hits, response, ticket and reduced motion " + step, () => {
    const world = treasures(step);
    let picked = -2;
    const f: TrailFeed = {
      kind: "hunt",
      step,
      done: false,
      flip: false,
      n: 0,
      miss: -1,
      pick: (i) => {
        picked = i;
      },
    };
    try {
      world.update(f, 0, false);
      world.root.updateMatrixWorld(true);
      if (step === 3) {
        world.hit(
          new Raycaster(new Vector3(0, 2, 12), new Vector3(0, 0, -1)),
          f,
        );
        assert.equal(picked, -1);
        f.flip = true;
        world.update(f, 0.12, false);
        assert.ok(
          world.paper.rotation.y > 0 && world.paper.rotation.y < Math.PI,
        );
        world.update(f, 0.5, true);
        assert.equal(world.paper.rotation.y, Math.PI);
        return;
      }
      for (let i = 0; i < 3; i++) {
        const p = world.stands[i].getWorldPosition(new Vector3());
        world.hit(
          new Raycaster(
            new Vector3(p.x, p.y + 0.12, 12),
            new Vector3(0, 0, -1),
          ),
          f,
        );
        assert.equal(picked, i);
      }
      assert.equal(world.seals.filter((x) => x.visible).length, step);
      f.n = 1;
      f.miss = (trail[step].answer + 1) % 3;
      world.update(f, 1, false);
      world.update(f, 1.05, false);
      assert.notEqual(world.toys[f.miss].rotation.z, 0);
      f.done = true;
      world.update(f, 2, false);
      world.update(f, 2.43, false);
      assert.ok(world.toys[trail[step].answer].position.y > 0.58);
      world.update(f, 3, true);
      assert.equal(world.seals.filter((x) => x.visible).length, step + 1);
      assert.equal(world.seals[step].scale.x, 1);
    } finally {
      world.dispose();
    }
  });
for (const step of [0, 1, 2])
  test("Hunt · partial drag, cancel, hint and discovery " + step, () => {
    const world = treasures(step),
      picks: number[] = [];
    const f: TrailFeed = {
      kind: "hunt",
      step,
      done: false,
      flip: false,
      miss: -1,
      n: 0,
      opened: 0,
      hint: true,
      pick: (i) => picks.push(i),
    };
    try {
      world.update(f, 1, false);
      world.root.updateMatrixWorld(true);
      assert.ok(world.toys.every((g) => !g.visible));
      assert.deepEqual(
        world.secrets.map((s) => s.shine.visible),
        [0, 1, 2].map((i) => i === trail[step].answer),
      );
      const ray = new Raycaster(new Vector3(0, 2, 12), new Vector3(0, 0, -1));
      world.begin(ray, f);
      world.move(ray, step === 0 ? 40 : 0, step === 0 ? 0 : 40, 100, f);
      world.update(f, 1.1, false);
      assert.equal(world.fraction[1], 0.4);
      world.cancel();
      world.release(ray, f, false);
      assert.deepEqual(picks, []);
      world.begin(ray, f);
      world.move(ray, step === 0 ? 90 : 0, step === 0 ? 0 : 90, 100, f);
      world.release(ray, f, false);
      assert.deepEqual(picks, [1]);
      f.opened = 2;
      world.update(f, 1.2, true);
      assert.deepEqual(
        world.toys.map((g) => g.visible),
        [false, true, false],
      );
      world.begin(ray, f);
      world.move(ray, 100, 100, 100, f);
      world.release(ray, f, false);
      assert.deepEqual(picks, [1]);
    } finally {
      world.dispose();
    }
  });
test("Postcard · village unfolds, swipe rotates the card and reveals the paw trail", () => {
  const world = treasures(3);
  const f: TrailFeed = {
    kind: "hunt",
    step: 3,
    done: false,
    flip: false,
    miss: -1,
    n: 0,
    pick: () => {
      f.flip = !f.flip;
    },
  };
  try {
    world.update(f, 1, false);
    assert.ok(world.folds[0].rotation.x > 1);
    world.update(f, 3, false);
    assert.equal(world.folds[0].rotation.x, 0);
    world.root.updateMatrixWorld(true);
    const ray = new Raycaster(new Vector3(0, 2, 12), new Vector3(0, 0, -1));
    world.begin(ray, f);
    world.move(ray, 100, 0, 100, f);
    world.update(f, 3.1, false);
    assert.equal(world.paper.rotation.y, Math.PI / 2);
    world.release(ray, f, false);
    world.update(f, 4, true);
    assert.equal(f.flip, true);
    assert.ok(world.tracks.every((g) => g.visible));
  } finally {
    world.dispose();
  }
});
