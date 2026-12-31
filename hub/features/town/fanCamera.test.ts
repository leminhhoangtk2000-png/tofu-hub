import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { table } from "./table";
import { fanLens } from "./fanCamera";
import type { Duel } from "./feed";
import { seats } from "./cast";

for (const still of [false, true]) {
  test(
    "Fan camera · personalised hello, nearby response and no public cheer, still=" +
      still,
    () => {
      const room = new Group(),
        game = table(room, ["Ember", "Bubble"]);
      const d: Duel = {
        kind: "duel",
        key: "local",
        game: "Chess",
        seat: true,
        fanCam: true,
        index: 4,
        paused: true,
        cheers: 2,
        duration: 1,
        shells: ["Ember", "Bubble"],
        frame: { actor: 0, action: "e4" },
      };
      const { souvenir: s, fans } = game;
      try {
        for (const [i, shell] of seats.entries()) {
          const frame = { ...d, spectator: i, greetings: i },
            t = i * 4;
          game.update(frame, t, still);
          game.update(frame, t + 1, still);
          room.updateMatrixWorld(true);
          assert.deepEqual(
            s.tokens.map((g) => g.visible),
            seats.map((_, n) => i === n),
          );
          assert.equal(fans[i].fan.actor.userData.shell, shell);
          const ray = new Raycaster(
            s.plate.getWorldPosition(new Vector3()).add(new Vector3(0, 0, 1)),
            new Vector3(0, 0, -1),
          );
          assert.ok(s.hit(ray));
          const wave = { ...frame, greetings: i + 1 };
          game.update(wave, t + 1.1, still);
          game.update(wave, t + 1.7, still);
          assert.equal(
            fans[i].fan.actor.userData.mood,
            ["happy", "dance", "sing", "sing", "happy"][i],
          );
          assert.equal(fans[i ? i - 1 : 1].fan.actor.userData.mood, "happy");
          assert.equal(wave.cheers, 2);
          assert.equal(wave.index, 4);
          assert.ok(fans.every((f) => !f.jewel.visible));
          game.update(
            { ...wave, greetings: still ? i + 2 : i + 1 },
            t + 3,
            still,
          );
          assert.equal(fans[i].fan.actor.userData.mood, "idle");
          game.update({ ...wave, fanCam: false }, t + 3.2, still);
          assert.ok(!s.root.visible && !s.hit(ray));
        }
      } finally {
        game.dispose();
      }
    },
  );
}
test("Fan camera follows stand depth and mirrors the end benches", () => {
  for (const ratio of [0.46, 1.44, 2.1]) {
    const l = fanLens(0, true, ratio),
      r = fanLens(4, true, ratio);
    assert.equal(l.x, -r.x);
    assert.equal(l.angle, -r.angle);
    assert.ok(l.width >= 2.28 && l.width / ratio >= 3.189);
    assert.ok(fanLens(2, false, ratio).z > l.z);
  }
});
