import test from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { chargesBefore, technique } from "../arena/cues";
import { basic, type Frame } from "../arena/rules";
import { fight } from "../arena/engine";
import { table } from "./table";
import type { Duel } from "./feed";

test("A seek reconstructs both charges through support turns without using future moves", () => {
  const frames: Frame[] = [
    "Focus",
    "Overdrive",
    "Recharge",
    "Shield",
    "Pierce",
    "Dash",
  ].map((action, i) => ({ actor: i % 2, action }));
  assert.deepEqual(chargesBefore(frames, 4), ["Focus", "Overdrive"]);
  assert.deepEqual(chargesBefore(frames, 6), [undefined, undefined]);
  assert.deepEqual(chargesBefore(frames, 1), ["Focus", undefined]);
});
test("Closing lines never cast another skill, including old logs", () => {
  const result = fight(
    "Shell Battle",
    ["A", "B"].map((id) => ({
      id,
      name: id,
      shell: "Ember",
      version: 1,
      plan: basic,
    })),
    () => 0.48,
  );
  assert.ok(result.winner >= 0);
  for (const frame of result.frames.slice(-2)) {
    assert.equal(frame.skill, undefined);
    assert.equal(technique({ ...frame, skill: "Burst" }), undefined);
  }
});
test("Crush lands at contact, HP triggers recoil independent of text and gems follow paused seeks", () => {
  const duel: Duel = {
    kind: "duel",
    game: "Shell Battle",
    index: 0,
    key: "battle",
    duration: 1,
    shells: ["Ember", "Bubble"],
    frame: {
      actor: 0,
      action: "Frappe",
      skill: "Crush",
      hp: [100, 77],
      energy: [1, 0],
    },
  };
  const scene = table(new Group(), duel.shells);
  try {
    scene.update(duel, 0, false);
    scene.update(duel, 0.35, false);
    assert.ok(scene.players[0].pet.actor.position.y > 0.5);
    scene.update(duel, 0.56, false);
    assert.ok(scene.players[0].pet.actor.position.y < 0.07);
    assert.ok(scene.players[1].pet.actor.position.x > 0);
    scene.update(
      {
        ...duel,
        paused: true,
        index: 1,
        frame: { actor: 1, action: "Pulse", energy: [0, 2] },
      },
      1,
      false,
    );
    assert.deepEqual(
      scene.lights.map((row) => row.filter((g) => g.visible).length),
      [0, 2],
    );
    scene.update(duel, 2, true);
    assert.deepEqual(
      scene.lights.map((row) => row.filter((g) => g.visible).length),
      [1, 0],
    );
  } finally {
    scene.dispose();
  }
});

import { SKILLS, type Skill } from "../arena/rules";
function performance(skill: Skill, hp: [number, number] = [100, 100]): Duel {
  return {
    kind: "duel",
    game: "Shell Battle",
    index: 0,
    key: skill,
    duration: 1,
    shells: ["Frost", "Bubble"],
    frame: { actor: 0, action: skill, skill, hp },
  };
}
test("All twelve techniques have distinct joint motion without particles or colors", () => {
  const scene = table(new Group(), ["Frost", "Bubble"]);
  try {
    const signatures = new Set<string>();
    const p = scene.players[0].pet;
    for (const skill of SKILLS) {
      const d = performance(skill);
      const samples = [];
      for (const t of [0, 0.2, 0.36, 0.54, 0.73]) {
        scene.update(d, t, false);
        samples.push(
          [
            p.face.rotation.x,
            p.body.rotation.y,
            ...p.paws.children[0].position.toArray(),
            p.feet[0].position.z,
          ].map((v) => v.toFixed(2)),
        );
      }
      signatures.add(JSON.stringify(samples));
    }
    assert.equal(signatures.size, 12);
  } finally {
    scene.dispose();
  }
});
test("A counter can stagger both pets and repeated samples never drift", () => {
  const scene = table(new Group(), ["Frost", "Bubble"]);
  try {
    const d = performance("Dash", [86, 94]);
    scene.update(d, 0, false);
    scene.update(d, 0.7, false);
    const sample = () =>
      scene.players.map(({ pet }) => [
        pet.feet[1].position.y,
        pet.hinges[0].rotation.x,
        pet.paws.children[0].position.y,
      ]);
    const initial = sample();
    assert.ok(initial.every(([y]) => y > 0.11));
    scene.update(d, 0.7, false);
    assert.deepEqual(sample(), initial);
    scene.update({ ...d, frame: { ...d.frame!, hp: [100, 100] } }, 0.7, false);
    assert.equal(sample()[1][0], 0.11);
  } finally {
    scene.dispose();
  }
});
test("Seeking, motion reduction and a return to Chess release both hands", () => {
  const scene = table(new Group(), ["Frost", "Bubble"]);
  try {
    const d = performance("Pierce");
    scene.update(d, 0, false);
    const hands = scene.players[0].pet.paws.children;
    for (const next of [
      { ...d, paused: true },
      d,
      { ...d, game: "Chess" as const },
    ]) {
      scene.update(d, 0.54, false);
      assert.ok(hands.every((h) => h.position.z > 0.65));
      scene.update(next, 0.54, next === d);
      assert.ok(hands.every((h) => h.position.length() === 0));
    }
  } finally {
    scene.dispose();
  }
});
