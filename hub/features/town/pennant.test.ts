import { nearestFlag } from "./pennant";
import test from "node:test";
import assert from "node:assert/strict";
import { Group, OrthographicCamera } from "three";
import { table } from "./table";
import { fanPose } from "./fanPose";
import type { Duel } from "./feed";
const d: Duel = {
  kind: "duel",
  key: "arena",
  shells: ["Frost", "Ember"],
  game: "Shell Battle",
  index: 0,
  duration: 1,
  seat: true,
  cheers: 2,
};

test("An exhibition wave radiates from the touched seat only after a count change", () => {
  const arena = table(new Group(), d.shells);
  try {
    const lit = () => arena.fans.map((f) => f.jewel.visible);
    arena.update(d, 0, false);
    arena.beginWave(2);
    arena.update(d, 0.1, false);
    assert.ok(!lit().some(Boolean));
    const cheer = { ...d, cheers: 3 };
    arena.update(cheer, 0.2, false);
    arena.update(cheer, 0.29, false);
    assert.deepEqual(lit(), [false, false, true, false, false]);
    arena.update(cheer, 0.38, false);
    assert.deepEqual(lit(), [false, true, true, true, false]);
    arena.update({ ...cheer, key: "next" }, 0.41, false);
    assert.ok(!lit().some(Boolean));
  } finally {
    arena.dispose();
  }
});
test("The hoist stays pinned, the tail flutters, and reduced motion freezes the cloth", () => {
  const arena = table(new Group(), d.shells);
  try {
    const pos = arena.fans[1].cloth.mesh.geometry.getAttribute("position");
    const coords = () => Array.from(pos.array);
    arena.update(d, 0.2, false);
    const before = coords();
    arena.update(d, 0.47, false);
    assert.equal(Math.abs(pos.getZ(0)), 0);
    assert.notDeepEqual(coords(), before);
    arena.update(d, 0.5, true);
    const fixed = coords();
    arena.update({ ...d, cheers: 3 }, 0.8, true);
    assert.deepEqual(coords(), fixed);
    assert.ok(arena.fans.every((f) => !f.jewel.visible));
  } finally {
    arena.dispose();
  }
});
test("Moves evoke different responses and a seek never triggers a reaction", () => {
  const shield = {
    ...d,
    frame: { action: "Shield", skill: "Shield" as const, actor: 0 },
  };
  assert.equal(fanPose(shield, 2, 0.68, false, false).mood, "curious");
  const hit = {
    ...d,
    frame: { action: "Crush", skill: "Crush" as const, actor: 0 },
  };
  assert.equal(fanPose(hit, 1, 0.68, true, false).mood, "dance");
  assert.equal(fanPose(hit, 3, 0.68, true, false).mood, "sing");
  const chess: Duel = {
    ...d,
    game: "Chess",
    frame: { actor: 0, action: "Qxe4+" },
  };
  assert.ok(fanPose(chess, 0, 0.74, false, false).gaze > 0);
  assert.ok(fanPose(chess, 4, 0.74, false, false).gaze < 0);
  assert.equal(
    fanPose({ ...chess, paused: true }, 0, 0.74, false, false).stimulus,
    0,
  );
  assert.equal(fanPose(hit, 1, 0.68, true, true).stimulus, 0);
});

test("Small screens reach the nearest flag tip without stealing distant drags", () => {
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 20);
  camera.position.z = 5;
  camera.updateMatrixWorld();
  const fans = [0, 0.36].map((x) => {
    const flag = new Group();
    flag.position.set(x - 0.155, -0.51, 0);
    return { flag };
  });
  assert.equal(nearestFlag(fans, camera, 220, 200, 400, 400), 1);
  assert.equal(nearestFlag(fans, camera, 200, 221, 400, 400), 0);
  assert.equal(nearestFlag(fans, camera, 200, 225, 400, 400), -1);
});
