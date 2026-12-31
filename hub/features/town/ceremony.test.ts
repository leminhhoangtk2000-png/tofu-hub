import test from "node:test";
import assert from "node:assert/strict";
import { interior } from "./interiors";
import type { Podium, Paper } from "./feed";
test("The podium keeps the winning shell and equal elevations, picks a reel, then releases the model", () => {
  const room = interior(4, false, "Original");
  const d: Podium = {
    kind: "podium",
    lineup: ["Ember", "Bubble", "Volt"].map((shell, i) => ({
      shell,
      rank: i === 2 ? 3 : 1,
      count: 3,
      name: "Test",
      replay: "match",
    })),
    key: "week",
    pick: 1,
  };
  try {
    room.showPodium(d, 1, true);
    const { root, seats } = room.podium;
    assert.equal(seats[0].h, seats[1].h);
    assert.equal(seats[1].pet.actor.userData.shell, "Bubble");
    assert.ok(seats[1].reel.visible && !seats[0].reel.visible);
    room.showPodium(null, 2, true);
    assert.equal(root.parent, null);
  } finally {
    room.dispose();
  }
});
test("Yuki flips the sheet and stamps only on receipt, both motion modes", () => {
  for (const still of [false, true]) {
    const room = interior(1, true, "Original");
    try {
      const y = room.yuki;
      const paper: Paper = {
        kind: "paper",
        id: "desk",
        cover: "",
        status: "read",
      };
      y.update(paper, 0, still);
      y.update({ ...paper, status: "rules" }, 1, still);
      assert.ok(y.sheet.rotation.y > 0);
      for (const status of [
        "prepare",
        "sending",
        "prepare",
        "sending",
      ] as const) {
        y.update({ ...paper, status }, 2, still);
        assert.equal(y.seal.visible, false);
      }
      y.update({ ...paper, status: "received" }, 3, still);
      assert.equal(y.seal.visible, still);
      y.update({ ...paper, status: "received" }, 4, still);
      assert.ok(y.seal.visible);
      y.update(null, 5, still);
      assert.ok(!y.desk.visible);
    } finally {
      room.dispose();
    }
  }
});

import { pageBounds } from "./journal";
import { technique, effects } from "./moves";
import { SKILLS } from "../arena/rules";
import { workshop } from "./workshop";
test("Journal stays inside portrait and landscape including binding and ribbon", () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1024, 768],
    [1440, 900],
  ]) {
    const b = pageBounds(w, h);
    assert.ok(b.left - 0.055 * b.width >= 0 && b.left + b.width * 1.035 <= w);
    assert.ok(b.top - b.height * 0.06 >= 0 && b.top + b.height * 1.09 <= h);
  }
});
test("All skill effects handle structured and legacy moves and leave no active effect on switching games", () => {
  const k = workshop();
  const move = effects(k, k.root, "Lunar");
  k.finish();
  try {
    for (const skill of SKILLS) {
      const old = { actor: 0, action: skill + " · 14 damage" };
      assert.equal(technique(old), skill);
      assert.equal(technique({ ...old, action: "translated", skill }), skill);
      for (const t of [0, 0.25, 0.5, 0.77, 1]) {
        const m = move(
          { ...old, skill },
          { actor: 1, action: "Counter" },
          0,
          t,
        );
        assert.ok(Object.values(m).every(Number.isFinite));
      }
    }
    move(undefined, undefined, 0, 1);
    assert.equal(k.root.children[0].visible, false);
  } finally {
    k.dispose();
  }
});
test("Only the chosen frame slides over the photo and clears on exit", () => {
  const room = interior(1, true, "Original");
  try {
    const y = room.yuki;
    const paper: Paper = {
      kind: "paper",
      id: "a",
      status: "prepare",
      mat: "#427767",
      cover: "photo",
      reveal: 0.5,
    };
    y.update(paper, 0, true);
    assert.deepEqual(
      y.frames.map((x) => x.visible),
      [false, true, false, false],
    );
    assert.equal(y.frames[1].position.x, 0.825);
    y.update({ ...paper, reveal: 0 }, 1, true);
    assert.ok(y.frames.every((x) => !x.visible));
    y.update(null, 2, true);
    assert.equal(y.desk.visible, false);
  } finally {
    room.dispose();
  }
});
import * as T from "three";
test("The inspection lamp tracks the selected leaf and releases a receipt only on confirmation", () => {
  const room = interior(1, true, "Original");
  try {
    const y = room.yuki;
    const d: Paper = {
      kind: "paper",
      id: "quest",
      cover: "",
      status: "prepare",
      leaf: 0,
      checked: [true, false, true, false],
      revision: true,
    };
    y.update(d, 1, true);
    const { rail } = y;
    assert.ok(y.clip.visible && rail.root.visible);
    assert.deepEqual(
      rail.clips.map((c) => c.tick.visible),
      d.checked,
    );
    const x = rail.lamp.position.x;
    y.update({ ...d, leaf: 3 }, 1.04, false);
    assert.ok(
      rail.lamp.position.x > x &&
        rail.lamp.position.x < rail.clips[3].tab.position.x,
    );
    y.update({ ...d, leaf: 3 }, 2, true);
    assert.equal(rail.lamp.position.x, rail.clips[3].tab.position.x);
    rail.root.updateWorldMatrix(true, true);
    for (const [i, { tab }] of rail.clips.entries()) {
      const p = tab.getWorldPosition(new T.Vector3());
      const v = new T.Vector3(0, 0, -1).transformDirection(
        tab.parent.matrixWorld,
      );
      assert.equal(
        rail.target(new T.Raycaster(p.addScaledVector(v, -3), v)),
        i,
      );
    }
    y.update({ ...d, status: "sending" }, 3, true);
    assert.ok(!rail.root.visible && !y.stub.visible && !y.seal.visible);
    y.update(d, 4, true);
    assert.ok(!y.stub.visible);
    y.update({ ...d, status: "received" }, 5, true);
    assert.ok(y.stub.visible && y.seal.visible);
  } finally {
    room.dispose();
  }
});
test("Ballot stays in the slot while pending, then drops or returns on server confirmation", () => {
  const room = interior(1, true, "Frost");
  try {
    const y = room.yuki;
    const d: Paper = {
      kind: "paper",
      id: "vote",
      cover: "",
      status: "prepare",
      ballot: "cast",
    };
    y.update(d, 0, true);
    const { root, paper, flag, gears } = y.ballot;
    assert.ok(root.visible && !y.rail.root.visible);
    const top = paper.position.y;
    y.update({ ...d, placed: true, status: "sending" }, 1, true);
    assert.ok(
      !y.seal.visible && paper.position.y < top && paper.position.y > 1,
    );
    y.update({ ...d, placed: true, status: "received" }, 2, true);
    assert.ok(
      gears[0].rotation.z < 0 &&
        gears[1].rotation.z > 0 &&
        y.seal.visible &&
        paper.position.y < 0.7 &&
        flag.rotation.z === 0,
    );
    y.update({ ...d, ballot: "withdraw", status: "received" }, 3, true);
    assert.equal(paper.position.y, top);
    y.update(null, 4, true);
    assert.ok(!root.visible);
  } finally {
    room.dispose();
  }
});
