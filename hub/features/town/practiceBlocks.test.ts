import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { Chess } from "chess.js";
import { knightLessons, practiceFrames, tile } from "../arena/lesson";
import { table } from "./table";
import type { Duel } from "./feed";
const frames = practiceFrames();
const lessons = knightLessons(frames);
test("All four recorded knight positions yield legal predictions from both knights with exactly one replay answer", () => {
  assert.deepEqual(
    lessons.map((lesson) => frames[lesson.answer].action),
    ["Nf3", "Nc3", "Nxe5", "Nd5#"],
  );
  for (const { before, answer, knights } of lessons) {
    const board = new Chess(frames[before].fen);
    const valid = board.moves({ verbose: true }).filter((m) => m.piece === "n");
    const options = knights.flatMap((k) =>
      k.choices.map((o) => [k.source, o.tile, o.san].join("-")),
    );
    assert.equal(knights.length, 2);
    assert.deepEqual(
      options.sort(),
      valid.map((m) => [tile(m.from), tile(m.to), m.san].join("-")).sort(),
    );
    assert.equal(
      options.filter((o) => o.endsWith("-" + frames[answer].action)).length,
      1,
    );
  }
  const bad = practiceFrames();
  bad[8].fen = bad[7].fen;
  assert.deepEqual(
    knightLessons(bad).map((l) => l.answer),
    [2, 6, 12],
  );
});

function setup(round: number) {
  const room = new T.Group();
  room.rotation.y = 0.4;
  const model = table(room, ["Ember", "Bubble"]);
  const { before, knights } = lessons[round];
  const d: Duel = {
    kind: "duel",
    game: "Chess",
    key: "sample",
    shells: ["Ember", "Bubble"],
    index: before,
    frame: frames[before],
    previous: frames[before - 1],
    duration: 1,
    paused: true,
    lesson: {
      round,
      count: lessons.length,
      source: knights[0].source,
      targets: knights[0].choices.map((o) => o.tile),
    },
  };
  function aim(at: T.Group) {
    room.updateMatrixWorld(true);
    const origin = at.getWorldPosition(new T.Vector3());
    origin.y += 4;
    return new T.Raycaster(origin, new T.Vector3(0, -1, 0));
  }
  return { model, d, aim };
}
test("Each wooden die picks a distinct lesson and the rail cannot also accept a drag", () => {
  const { model, d, aim } = setup(3);
  try {
    model.update(d, 1, true, true);
    const { blocks, targets, curtain } = model;
    assert.equal(targets.filter((t) => t.visible).length, 7);
    blocks.blocks.forEach(({ die, lit }, i) => {
      assert.equal(lit.visible, i === 3);
      assert.equal(blocks.pick(aim(die)), i);
      assert.ok(!curtain.hit(aim(die)));
    });
    d.lesson.guess = d.lesson.targets[0];
    model.update(d, 2, true);
    assert.equal(blocks.pick(aim(blocks.blocks[0].die)), -1);
    assert.ok(curtain.root.visible && !blocks.rack.visible);
    d.lesson.revealed = true;
    model.update(d, 3, true);
    assert.equal(blocks.pick(aim(blocks.next)), 4);
    model.update({ ...d, lesson: undefined }, 4, true);
    assert.ok(
      !blocks.next.visible && !blocks.rack.visible && !curtain.root.visible,
    );
  } finally {
    model.dispose();
  }
});

test("A capture can be chosen on the pawn, then the pawn arcs to its tray, with no residue on retry", () => {
  const { model, d, aim } = setup(2);
  try {
    model.update(d, 1, true);
    const pawn = model.pieces.find((p) => p.to === tile("e5")).g;
    const index = model.select(aim(pawn));
    assert.equal(d.lesson.targets[index], tile("e5"));
    d.lesson.guess = tile("e5");
    model.update(d, 1.1, true);
    assert.ok(pawn.scale.x < 1 && model.ghost.visible);
    const answer = {
      ...d,
      index: 8,
      frame: frames[8],
      previous: frames[7],
      lesson: { ...d.lesson, targets: [], revealed: true, matched: true },
    };
    model.update(answer, 2, false);
    assert.ok(model.tray.visible && !model.ghost.visible);
    const captured = model.echoes.get("ptaken");
    const initial = captured.position.clone();
    model.update(answer, 2.58, false);
    assert.ok(captured.position.y > initial.y + 0.6);
    model.update(answer, 3, false);
    assert.ok(Math.abs(captured.position.z) < 1e-8);
    model.update(answer, 4, true);
    assert.ok(Math.abs(captured.rotation.z) < 1e-8);
    d.lesson.guess = undefined;
    model.update(d, 5, true);
    assert.ok(!model.tray.visible && model.blocks.rack.visible);
    assert.equal(model.pieces.find((p) => p.to === tile("e5")).g.scale.x, 1);
  } finally {
    model.dispose();
  }
});
