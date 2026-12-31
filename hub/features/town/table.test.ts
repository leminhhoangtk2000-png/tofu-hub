import test from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { Chess } from "chess.js";
import { movement, squares, table } from "./table";
import type { Duel } from "./feed";

test("Identify both castling moves and en passant on a board indexed from a8", () => {
  for (const [seq, expected] of [
    [
      "e4 e5 Nf3 Nc6 Bc4 Nf6 O-O",
      [
        [62, 60],
        [61, 63],
      ],
    ],
    ["e4 a6 e5 d5 exd6", [[19, 28]]],
  ] as const) {
    const chess = new Chess();
    let before = "";
    for (const san of seq.split(" ")) {
      before = chess.fen();
      chess.move(san);
    }
    const origins = movement(before, chess.fen());
    for (const [target, from] of expected) assert.equal(origins[target], from);
    assert.equal(
      squares(chess.fen()).filter((p) => p !== " ").length,
      expected.length === 1 ? 31 : 32,
    );
  }
});
const match: Duel = {
  kind: "duel",
  game: "Chess",
  key: "demo",
  index: -1,
  duration: 1,
  shells: ["Ember", "Bubble"],
};
test("Preparing, replay captures, underpromotion and reset render the right models", () => {
  const parent = new Group(),
    game = table(parent, match.shells);
  try {
    game.update(match, 1, true);
    assert.equal(game.pieces.length, 32);
    const chess = new Chess();
    for (const [index, action] of ["e4", "d5", "exd5"].entries()) {
      chess.move(action);
      game.update(
        {
          ...match,
          index,
          frame: { fen: chess.fen(), action, actor: index % 2 },
        },
        2,
        true,
      );
      assert.equal(game.pieces.length, index === 2 ? 31 : 32);
    }
    game.update(
      {
        ...match,
        index: 4,
        previous: { fen: "4k3/P7/8/8/8/8/8/1N2K1N1", actor: 1, action: "" },
        frame: { fen: "N3k3/8/8/8/8/8/8/1N2K1N1", actor: 0, action: "a8=N" },
      },
      3,
      true,
      true,
    );
    assert.equal(
      game.pieces.filter((p) => p.g.userData.piece === "N").length,
      3,
    );
    assert.equal(game.pieces.find((p) => p.to === 0)?.from, 8);
    game.update(match, 4, true);
    assert.equal(game.pieces.length, 32);
  } finally {
    game.dispose();
  }
  assert.equal(parent.children.length, 0);
});
test("Shell Battle lunges and recoils, reduced motion settles instantly", () => {
  const game = table(new Group(), match.shells);
  try {
    const attack: Duel = {
      ...match,
      game: "Shell Battle",
      frame: { actor: 0, action: "Bonk", skill: "Bonk", hp:[100,88] },
    };
    game.update(attack, 1, false);
    game.update(attack, 1.56, false);
    assert.equal(game.chess.visible, false);
    assert.ok(game.field.visible);
    assert.ok(game.players[0].pet.actor.position.x > 0.5);
    assert.ok(game.players[1].pet.actor.position.x > 0);
    game.update(attack, 1.57, true);
    assert.ok(Math.abs(game.players[0].pet.actor.position.x) < 0.001);
  } finally {
    game.dispose();
  }
});

import { review } from "../arena/review";
test("trace shows both castling pieces, promotion and the pawn's actual capture square", () => {
  const chess = new Chess();
  for (const move of "e4 a6 e5 d5".split(" ")) chess.move(move);
  const before = chess.fen();
  chess.move("exd6");
  const after = chess.fen();
  assert.equal(review(before, after).caption, "e5 → d6 · pawn taken on d5");
  assert.equal(
    review("4k3/P7/8/8/8/8/8/4K3", "N3k3/8/8/8/8/8/8/4K3").caption,
    "a7 → a8 · knight",
  );
  assert.equal(
    review("4k3/8/8/8/8/8/8/4K2R", "4k3/8/8/8/8/8/8/5RK1").caption,
    "e1 → g1 · h1 → f1",
  );
  const model = table(new Group(), match.shells);
  const d = {
    ...match,
    index: 4,
    previous: { fen: before, action: "d5", actor: 1 },
    frame: { fen: after, action: "exd6", actor: 0 },
  };
  model.update({ ...d, paused: true, inspect: true }, 1, true);
  assert.ok(model.tray.visible && model.lostMark.visible);
  assert.ok(model.echoes.get("Psource0").visible);
  model.update(d, 2, false);
  assert.ok(
    !model.tray.visible &&
      !model.lostMark.visible &&
      !model.echoes.get("Psource0").visible,
  );
  model.dispose();
});
