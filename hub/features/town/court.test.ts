import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { lessonClock } from "./court";

test("eight opening lines play legal moves, rewind and wrap with no cross-board animation", () => {
  const clock = lessonClock();
  const keys = new Set();
  for (let i = 0; i < 8; i++) {
    const chess = new Chess();
    const start = clock.update(0, true, true)!;
    keys.add(start.key);
    assert.equal(start.frame.fen, chess.fen());
    for (let j = 1; j <= 6; j++) {
      const before = chess.fen();
      clock.press(1);
      const next = clock.update(j, true, true)!;
      assert.equal(next.previous?.fen, before);
      chess.move(next.frame.action);
      assert.equal(next.frame.fen, chess.fen());
      assert.equal(next.index, j);
    }
    clock.press(1);
  }
  assert.equal(keys.size, 8);
  assert.equal(clock.update(70, true, true)?.key, "opening-0");
  clock.press(-1);
  const back = clock.update(71, true, true)!;
  assert.equal(back.index, 6);
  assert.equal(back.frame, back.previous);
  clock.press(-1);
  assert.equal(clock.update(72, true, true)?.previous, back.frame);
});
test("exhibition freezes for reduced motion, leaving the lobby and manual inspection across a resize", () => {
  const clock = lessonClock();
  clock.update(1, true, false);
  assert.equal(clock.update(3, true, false)?.index, 1);
  assert.equal(clock.update(4, false, false), undefined);
  assert.equal(clock.update(200, true, false)?.index, 1);
  assert.equal(clock.update(300, true, true)?.index, 1);
  clock.press(1);
  const after = lessonClock();
  after.restore(clock.snapshot());
  assert.equal(after.update(400, true, false)?.running, false);
  assert.equal(after.update(410, true, false)?.index, 2);
  after.press(0);
  assert.equal(after.update(411, true, false)?.running, true);
  assert.equal(after.update(413, true, false)?.index, 3);
  after.press(0);
  assert.equal(after.update(420, true, false)?.running, false);
});
