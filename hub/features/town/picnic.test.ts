import { test } from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import * as T from "three";
import { village } from "./model";
import { opening, lines, squareIndex } from "./openings";
test("All eight picnic paths offer two legal moves at each step, then a legal reply and a named opening", () => {
  for (let i = 0; i < 8; i++) {
    const path = i.toString(2).padStart(3, "0");
    const game = new Chess();
    for (let n = 0; n < 3; n++) {
      const { history, options } = opening(path.slice(0, n));
      assert.deepEqual(history, lines[i].slice(0, n * 2));
      assert.equal(new Set(options).size, 2);
      const choice = options[+path[n]];
      assert.equal(choice, lines[i][2 * n]);
      for (const code of [choice, lines[i][2 * n + 1]]) {
        const m = game.move({ from: code.slice(0, 2), to: code.slice(2) });
        assert.ok(m && !m.captured);
        assert.ok(squareIndex(m.to) >= 0 && squareIndex(m.to) < 64);
      }
    }
    assert.equal(opening(path).title, lines[i][6]);
    assert.deepEqual(opening(path).options, []);
  }
});
test("Picnic alternates the two players, ignores additional moves until the reply and restores the line in portrait", () => {
  const scene = village(false, "Original"),
    at = (t: number) => scene.moves.forEach((f) => f(t));
  const mobile = village(true, "Original");
  try {
    at(1);
    assert.equal(scene.outing.begin("chess", "Frost", 1, false), false);
    assert.ok(scene.outing.begin("chess", "Ember", 1, false));
    at(2);
    const game = scene.outing.chess;
    const target = game.targets[1].getWorldPosition(new T.Vector3());
    assert.equal(
      game.hit(
        new T.Raycaster(
          target.add(new T.Vector3(0, 1, 0)),
          new T.Vector3(0, -1, 0),
        ),
      ),
      1,
    );
    assert.ok(game.choose(1, 2, false));
    assert.equal(game.choose(0, 2.1, false), false);
    at(2.3);
    assert.equal(scene.residents[4].userData.action, "move");
    at(3.2);
    assert.equal(scene.residents[5].userData.action, "move");
    at(4);
    assert.equal(game.busy, false);
    mobile.outing.resumeOpening(scene.outing.saveOpening(), 1, true);
    const desk = mobile.outing.chess;
    assert.deepEqual(desk.turn.history, ["d2d4", "d7d5"]);
    desk.choose(1, 1, true);
    desk.choose(0, 1, true);
    mobile.moves.forEach((f) => f(1));
    assert.equal(desk.turn.title, "London System");
    assert.equal(mobile.residents[5].userData.action, "celebrate");
    assert.ok(desk.targets.every((g) => !g.visible));
    assert.equal(desk.choose(0, 2, true), false);
    mobile.outing.reset();
    assert.equal(desk.root.parent, null);
  } finally {
    scene.dispose();
    mobile.dispose();
  }
});
