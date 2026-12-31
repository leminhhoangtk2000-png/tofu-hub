import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { village } from "./model";
import { pairs } from "./cast";

for (const [index, pair] of pairs.entries())
  test(
    pair.title +
      " fills the toy through play, replays from its base and clears on departure",
    () => {
      const w = village(true, "Original"),
        game = w.outing.play,
        toy = game.toy;
      const frame = (t: number) => {
        w.moves.forEach((f) => f(t));
        toy.root.updateWorldMatrix(true, true);
      };
      try {
        frame(1);
        w.outing.begin("play", pair.shells[0], 1, false);
        frame(2);
        assert.equal(toy.lit, 0);
        assert.ok(!game.encore(2));
        for (const time of [2, 4, 6]) {
          assert.ok(game.sendHeart(time));
          assert.ok(!game.sendHeart(time + 0.1));
          frame(time + 1.09);
          assert.equal(toy.lamps.filter((l) => l.visible).length, time / 2);
          if (time === 4) assert.ok(game.tap(5.12));
        }
        frame(8);
        assert.ok(toy.stand.visible);
        assert.deepEqual(
          toy.toys.map((t) => t.visible),
          pairs.map((_, i) => i === index),
        );
        assert.equal(w.residents[index * 2].userData.action, "celebrate");
        const origin = toy.root
          .getWorldPosition(new T.Vector3())
          .add(new T.Vector3(0, 3, 0));
        const ray = new T.Raycaster(origin, new T.Vector3(0, -1, 0));
        assert.ok(toy.hit(ray));
        assert.ok(game.encore(9));
        frame(10.4);
        assert.ok(
          w.residents
            .slice(index * 2, index * 2 + 2)
            .every((a) => a.userData.action === "encore"),
        );
        assert.ok(game.tap(10.5));
        frame(10.6);
        assert.equal(toy.lit, 3);
        assert.equal(toy.stand.scale.x, 1);
        assert.equal(w.residents[index * 2].rotation.z, 0);
        w.outing.reset();
        assert.equal(toy.hit(ray), false);
        assert.equal(toy.lit, 0);
      } finally {
        w.dispose();
      }
    },
  );
test("a still encore can be toggled and transferred to another viewport without playing a motion sequence", () => {
  const a = village(true, "Original"),
    b = village(false, "Original");
  try {
    const play = a.outing.play;
    a.outing.begin("play", "Bubble", 1, true);
    for (let i = 0; i < 3; i++) assert.ok(play.sendHeart(1));
    assert.ok(play.encore(1));
    b.outing.resumePlay(a.outing.savePlay()!);
    const restored = b.outing.play;
    const sample = () => {
      b.moves.forEach((f) => f(1));
      const state: number[] = [];
      restored.toy.root.updateWorldMatrix(true, true);
      restored.toy.root.traverseVisible((o) =>
        state.push(...o.matrixWorld.elements),
      );
      return state;
    };
    const frozen = sample();
    assert.ok(frozen.every(Number.isFinite));
    assert.deepEqual(sample(), frozen);
    assert.equal(restored.toy.lit, 3);
    assert.equal(b.residents[3].userData.action, "encore");
    assert.ok(restored.encore(1));
    assert.notDeepEqual(sample(), frozen);
    assert.equal(restored.toy.lit, 3);
  } finally {
    a.dispose();
    b.dispose();
  }
});
