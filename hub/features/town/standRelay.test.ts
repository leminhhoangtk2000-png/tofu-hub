import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { SKILLS } from "../arena/rules";
import { table } from "./table";
import type { Duel } from "./feed";

const d: Duel = {
  kind: "duel",
  key: "club",
  game: "Chess",
  index: 9,
  seat: true,
  shells: ["Ember", "Bubble"],
  duration: 1,
  paused: true,
  inspect: true,
  previous: { action: "d5", actor: 1, fen: "4k3/8/8/3pP3/8/8/8/4K3" },
  frame: { action: "exd6", actor: 0, fen: "4k3/8/3P4/8/8/8/8/4K3" },
};
function visible(scene: ReturnType<typeof table>) {
  return scene.relay.mount.children.filter((c) => c.visible);
}
test("En passant places the actual captured pawn on only one cushion and retains Trace", () => {
  const scene = table(new Group(), d.shells);
  try {
    scene.update(d, 0, false);
    assert.ok(
      scene.relay.root.visible && !scene.tray.visible && scene.lostMark.visible,
    );
    assert.deepEqual(
      visible(scene).map((c) => c.userData.piece),
      ["p"],
    );
    assert.equal(scene.pieces.length, 3);
    scene.update({ ...d, seat: false }, 1, false);
    assert.ok(!scene.relay.root.visible && scene.tray.visible);
    scene.update(
      {
        ...d,
        index: 8,
        previous: undefined,
        frame: {
          action: "e4",
          actor: 0,
          fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR",
        },
      },
      2,
      false,
    );
    assert.ok(!scene.relay.root.visible && !scene.tray.visible);
    scene.update(d, 3, false);
    assert.equal(scene.relay.mount.children.length, SKILLS.length + 1);
  } finally {
    scene.dispose();
  }
});
test("All 12 charms use the current skill, including historical action strings, and no closing or future skill", () => {
  const scene = table(new Group(), d.shells);
  try {
    const duel: Duel = { ...d, game: "Shell Battle" };
    SKILLS.forEach((skill, i) => {
      const frame = {
        action: skill + " · hit",
        actor: i % 2,
        skill: i % 2 ? skill : undefined,
      };
      scene.update({ ...duel, frame, index: i }, i, false);
      assert.ok(scene.relay.root.visible);
      assert.deepEqual(
        visible(scene).map((c) => c.name),
        [skill],
      );
    });
    scene.update(
      {
        ...duel,
        index: 14,
        frame: { actor: 1, action: "Knockout", skill: "Burst" },
      },
      14,
      false,
    );
    assert.ok(!scene.relay.root.visible);
    scene.update({ ...d, winner: 0 }, 15, false);
    assert.ok(!scene.relay.root.visible);
    scene.update({ ...d, lesson: { targets: [] } }, 16, false);
    assert.ok(!scene.relay.root.visible);
  } finally {
    scene.dispose();
  }
});
test("A handoff follows the selected seat without a cheer, including mid-flight redirection, reduced motion and hit testing", () => {
  const scene = table(new Group(), d.shells);
  try {
    const { root, hit } = scene.relay;
    scene.update({ ...d, spectator: 4 }, 0, false);
    root.updateWorldMatrix(true, true);
    const ray = new Raycaster(
      root.localToWorld(new Vector3(0, 0, 2)),
      new Vector3(0, 0, -1),
    );
    assert.ok(hit(ray));
    scene.update({ ...d, spectator: 0 }, 1, false);
    scene.update({ ...d, spectator: 0 }, 1.31, false);
    const middle = root.position.clone();
    assert.ok(Math.abs(middle.x) < 0.2 && middle.y > 0.4);
    scene.update({ ...d, spectator: 3 }, 1.31, false);
    assert.ok(root.position.distanceTo(middle) < 0.0001);
    scene.update({ ...d, spectator: 3 }, 2, false);
    assert.equal(root.position.x, 0.79);
    scene.update({ ...d, spectator: 0 }, 2.01, true);
    assert.equal(root.position.x, -1.58);
    assert.ok(scene.fans.every((f) => !f.jewel.visible));
    scene.update({ ...d, seat: false }, 3, false);
    assert.ok(!hit(ray));
  } finally {
    scene.dispose();
  }
});
test("Playing a capture reveals the prop at impact and quick catch-up skips the arc", () => {
  const scene = table(new Group(), d.shells);
  try {
    const playing = { ...d, paused: false };
    scene.update(playing, 0, false);
    assert.ok(!scene.relay.root.visible);
    scene.update(playing, 0.54, false);
    assert.ok(scene.relay.root.visible && scene.relay.root.position.y > 0.4);
    scene.update({ ...playing, index: 10, duration: 0.2 }, 1, false);
    assert.equal(scene.relay.root.position.y, 0.036);
  } finally {
    scene.dispose();
  }
});
