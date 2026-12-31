import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { Chess } from "chess.js";
import { table } from "./table";
import type { Duel } from "./feed";

function setup() {
  const room = new T.Group(),
    chess = new Chess();
  room.rotation.y = 0.35;
  chess.move("e4");
  chess.move("e5");
  const d: Duel = {
    kind: "duel",
    game: "Chess",
    key: "sample",
    index: 1,
    duration: 1,
    paused: true,
    shells: ["Ember", "Bubble"],
    frame: { fen: chess.fen(), action: "e5", actor: 1 },
    lesson: { source: 62, targets: [44, 45, 47], guess: 47 },
  };
  const game = table(room, d.shells);
  const c = game.curtain;
  function ray(x: number) {
    room.updateMatrixWorld(true);
    return new T.Raycaster(
      c.root.localToWorld(new T.Vector3(x, 3, 0)),
      new T.Vector3(0, -1, 0),
    );
  }
  return { game, d, c, ray, chess };
}

test("Practice rail follows a rotated board, springs back on short pull, opens and retries in reverse", () => {
  const { game, d, c, ray } = setup();
  try {
    game.update(d, 0, true, true);
    assert.ok(c.root.visible);
    c.begin(ray(-0.98));
    assert.ok(c.held);
    c.pull(ray(-0.45));
    game.update(d, 0.1, false, true);
    assert.ok(c.grip.position.x > -0.98);
    assert.equal(c.release(ray(-0.45), false), false);
    game.update(d, 0.3, true, true);
    assert.equal(c.grip.position.x, -0.98);
    c.begin(ray(-0.98));
    assert.ok(c.release(ray(0.89), false));
    d.lesson.revealed = true;
    game.update(d, 0.4, true, true);
    assert.ok(c.grip.position.x > 0.8);
    c.begin(ray(0.87));
    assert.ok(c.release(ray(-0.97), false));
    c.begin(ray(0.87));
    assert.ok(c.release(ray(0.87), true));
    c.begin(ray(0.87));
    game.update({ ...d, lesson: undefined }, 0.5, true);
    assert.ok(!c.root.visible && !c.held && !game.ghost.visible);
    assert.equal(c.release(ray(-0.8), true), false);
  } finally {
    game.dispose();
  }
});

test("A guessed knight jumps from its actual square, stays for comparison and yields to a matching move", () => {
  const { game, d, c, chess } = setup();
  try {
    game.update(d, 1, false);
    const ghost = game.ghost;
    const origin = ghost.position.clone();
    game.update(d, 1.18, false);
    assert.ok(ghost.position.y > origin.y + 0.3);
    game.update(d, 1.5, false);
    const target = ghost.position.clone();
    assert.ok(target.x > origin.x && target.z < origin.z);
    chess.move("Nf3");
    d.previous = d.frame;
    d.index = 2;
    d.frame = { fen: chess.fen(), actor: 0, action: "Nf3" };
    d.lesson.revealed = true;
    d.lesson.targets = [];
    game.update(d, 2, false);
    const piece = game.pieces.find((p) => p.from === 62 && p.to === 45);
    assert.ok(piece && ghost.visible && ghost.position.equals(target));
    game.update(d, 2.27, false);
    assert.ok(piece.g.position.y > 0.2);
    game.update(d, 3, false);
    assert.ok(piece.g.position.y < 0.04);
    d.lesson.guess = 45;
    d.lesson.matched = true;
    game.update(d, 4, true);
    assert.ok(!ghost.visible && c.root.visible);
    game.update({ ...d, paused: false, lesson: undefined }, 5, true);
    assert.ok(!c.root.visible);
  } finally {
    game.dispose();
  }
});
