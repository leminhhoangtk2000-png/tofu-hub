import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { table } from "./table";
import type { Duel } from "./feed";

for (const [w, h] of [
  [320, 568],
  [1040, 720],
]) {
  test(
    "Projected score · pause, drag, cancel and live isolation at " + w,
    () => {
      const room = new T.Group(),
        game = table(room, ["Frost", "Bubble"]),
        s = game.score;
      const cam = new T.OrthographicCamera(
        -3,
        3,
        (3 * h) / w,
        (-3 * h) / w,
        0.1,
        100,
      );
      cam.position.set(3, 9, 20);
      cam.lookAt(0, 1, -1);
      cam.updateMatrixWorld();
      let taps = 0,
        step = 0;
      const d: Duel = {
        kind: "duel",
        key: "a",
        game: "Shell Battle",
        index: 5,
        duration: 0.6,
        shells: ["Frost", "Bubble"],
        frame: { actor: 0, hp: [74, 56], energy: [1, 5], action: "Burst" },
        score: {
          names: ["Maple", "Blue"],
          mode: "REPLAY",
          action: "Burst",
          replay: { last: 20, toggle: () => taps++, seek: (n) => (step = n) },
        },
      };
      const ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(0, 1 - (2 * Math.max(96, 0.128 * h)) / h),
        cam,
      );
      try {
        assert.ok(s.present(cam, w, h, d, 1, false));
        assert.ok(s.begin(ray, w / 2, d));
        s.release(d, true);
        assert.equal(taps, 1);
        assert.ok(s.begin(ray, w / 2, d));
        s.move(w * 2, d);
        assert.equal(step, 20);
        s.move(-w, d);
        assert.equal(step, 0);
        s.release(d, true);
        assert.equal(taps, 1);
        assert.ok(s.begin(ray, w / 2, d));
        s.cancel();
        s.release(d, true);
        assert.equal(taps, 1);
        assert.equal(s.sides[1].jewels.filter((g) => g.visible).length, 5);
        assert.equal(s.sides[0].jewels.filter((g) => g.visible).length, 1);
        assert.ok(s.sides[0].turn.visible && !s.sides[1].turn.visible);
        const live = { ...d, score: { ...d.score!, mode: "LIVE" as const } };
        s.present(cam, w, h, live, 2, false);
        assert.ok(!s.track.visible && !s.begin(ray, w / 2, live));
        assert.ok(!s.present(cam, 844, 390, d, 3, false));
        assert.ok(!s.hit(ray));
        assert.ok(!s.present(cam, w, h, null, 4, false));
      } finally {
        game.dispose();
      }
    },
  );
}
test("Arena HP trail only on consecutive unpaused hits", () => {
  const game = table(new T.Group(), ["Frost", "Ember"]),
    cam = new T.OrthographicCamera(),
    s = game.score;
  const d: Duel = {
    kind: "duel",
    game: "Shell Battle",
    key: "a",
    index: 1,
    duration: 1,
    shells: ["Frost", "Ember"],
    score: { names: ["A", "B"], mode: "LIVE", action: "Burst" },
    previous: { actor: 1, hp: [42, 80], action: "Bonk" },
    frame: { actor: 0, hp: [60, 0], energy: [1, 0], action: "Burst" },
  };
  try {
    s.present(cam, 390, 844, d, 1, false);
    assert.ok(!s.sides[1].damage.visible);
    d.index++;
    s.present(cam, 390, 844, d, 2, false);
    assert.ok(!s.sides[0].damage.visible && s.sides[1].damage.visible);
    assert.ok(!s.sides[1].hp.visible);
    s.present(cam, 390, 844, d, 2.5, false);
    assert.ok(!s.sides[1].damage.visible);
    for (const [index, paused, still] of [
      [7, false, false],
      [8, true, false],
      [9, false, true],
    ] as const) {
      s.present(cam, 390, 844, { ...d, index, paused }, index, still);
      assert.ok(!s.sides[1].damage.visible);
    }
  } finally {
    game.dispose();
  }
});
