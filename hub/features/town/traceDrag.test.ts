import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { table } from "./table";
import { traceDrag } from "./traceDrag";
import type { Duel } from "./feed";
const match: Duel = {
  kind: "duel",
  key: "sample",
  game: "Chess",
  index: 4,
  paused: true,
  inspect: true,
  duration: 1,
  shells: ["Ember", "Bubble"],
};
function reviewPosition(before: string, after: string) {
  const model = table(new T.Group(), match.shells);
  const frame = (fraction: number) => {
    const d = {
      ...match,
      previous: { fen: before, action: "", actor: 1 },
      frame: { fen: after, action: "", actor: 0 },
      scrub: { fraction, seek: () => {} },
    };
    model.update(d, 1, true);
    return d;
  };
  return { model, frame };
}
test("castle lifts rook clear of king, then restores the recorded board on playback", () => {
  const { model, frame } = reviewPosition(
    "4k3/8/8/8/8/8/8/4K2R",
    "4k3/8/8/8/8/8/8/5RK1",
  );
  try {
    frame(0);
    const rook = model.pieces.find((p) => p.symbol === "R")!.g,
      king = model.pieces.find((p) => p.symbol === "K")!.g;
    const start = rook.position.x;
    frame(0.5);
    assert.ok(rook.position.y - king.position.y > 0.49);
    assert.ok(model.trace.every((t) => t.bezel.visible));
    const d = frame(1);
    assert.ok(rook.position.x < king.position.x && rook.position.x < start);
    const end = rook.position.clone();
    frame(0);
    model.update({ ...d, paused: false, inspect: false }, 2, true);
    assert.ok(rook.position.equals(end));
    assert.ok(model.trace.every((t) => !t.bezel.visible));
  } finally {
    model.dispose();
  }
});
test("en passant rewinds from tray to d5, separate from d6", () => {
  const { model, frame } = reviewPosition(
    "4k3/8/8/3pP3/8/8/8/4K3",
    "4k3/8/3P4/8/8/8/8/4K3",
  );
  try {
    frame(0);
    const lost = model.echoes.get("ptaken")!;
    assert.ok(
      Math.abs(lost.position.z + model.tray.position.z + 0.1935) < 1e-6,
    );
    assert.ok(Math.abs(lost.position.x + model.tray.position.x - model.lostMark.position.x)<1e-6);
    frame(0.5);
    assert.ok(lost.position.y > 0.89);
    frame(1);
    assert.equal(Math.abs(lost.position.z), 0);
    assert.ok(
      model.pieces.find((p) => p.symbol === "P")!.g.position.z <
        model.lostMark.position.z,
    );
  } finally {
    model.dispose();
  }
});
test("underpromotion restores pawn, swaps at destination, and can rewind repeatedly", () => {
  const { model, frame } = reviewPosition(
    "4k3/P7/8/8/8/8/8/4K3",
    "N3k3/8/8/8/8/8/8/4K3",
  );
  try {
    for (const f of [0, 0.6, 1, 0.4, 1]) {
      frame(f);
      assert.equal(model.echoes.get("Ppromoting")!.visible, f !== 1);
      assert.equal(
        model.pieces.find((p) => p.symbol === "N")!.g.visible,
        f === 1,
      );
    }
  } finally {
    model.dispose();
  }
});
test("drag follows a rotated board and ignores transverse jitter or stale match input", () => {
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 100);
  camera.position.z = 10;
  camera.updateMatrixWorld();
  const board = new T.Group();
  board.rotation.z = Math.PI / 2;
  const changes: number[] = [];
  const d = {
    ...match,
    scrub: { fraction: 1, seek: (f: number) => changes.push(f) },
  };
  const drag = traceDrag(board, [0, 0], [1, 0], camera, 400, 400, d)!;
  assert.equal(drag(30, 2, d), false);
  drag(0, 56, d);
  drag(0, 150, d);
  drag(0, -5, d);
  for (const change of [
    { index: 5 },
    { key: "other" },
    { seat: true },
    { paused: false },
    { inspect: false },
  ]) {
    assert.equal(drag(0, 60, { ...d, ...change }), false);
  }
  assert.deepEqual(changes, [0.44, 0, 1]);
});
