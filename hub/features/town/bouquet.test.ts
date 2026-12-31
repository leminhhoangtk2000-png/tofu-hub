import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { village } from "./model";

for (const still of [false, true]) {
  test(
    "Butterfly garden · return a bouquet and interrupt it with a heart, still=" +
      still,
    () => {
      const w = village(still, "Original"),
        { play } = w.outing;
      const at = (t: number) => w.moves.forEach((fn) => fn(t));
      try {
        at(6);
        assert.equal(play.giveFlowers(6), false);
        w.outing.begin("play", "Sprout", 7, still);
        at(8);
        assert.ok(play.giveFlowers(8));
        at(10.55);
        assert.equal(w.residents[0].userData.action, "pick-flowers");
        const { bunch, root } = play.gift;
        assert.ok(root.visible && bunch.position.x > 0);
        const center = bunch.localToWorld(new Vector3(0, 0.23, 0));
        const ray = new Raycaster(
          center.add(new Vector3(0, 0, 2)),
          new Vector3(0, 0, -1),
        );
        assert.equal(play.gift.pick(ray), 1);
        const saved = w.outing.savePlay()!;
        w.outing.reset();
        assert.ok(!root.visible);
        w.outing.resumePlay(saved);
        at(10.55);
        assert.ok(root.visible && bunch.position.x > 0);
        assert.ok(play.giveFlowers(10.55, play.gift.pick(ray)));
        at(13.1);
        assert.equal(w.residents[1].userData.action, "pick-flowers");
        assert.ok(bunch.position.x < 0);
        assert.ok(play.sendHeart(13.1));
        at(13.2);
        assert.ok(!root.visible);
      } finally {
        w.dispose();
      }
    },
  );
}
test("Garden · a greeting takes priority over an ambient gift", () => {
  const w = village(false, "Original");
  try {
    w.moves.forEach((fn) => fn(54.5));
    assert.ok(w.outing.play.gift.root.visible);
    w.greet(0, 54.5);
    w.moves.forEach((fn) => fn(54.6));
    assert.ok(!w.outing.play.gift.root.visible);
  } finally {
    w.dispose();
  }
});
