import test from "node:test";
import assert from "node:assert/strict";
import { passage } from "./passage";

test("Town entry waits for full cover even after a slow exterior frame", () => {
  for (let i = 0; i < 5; i++) {
    const door = passage(-1, i, 100, false)!;
    assert.equal(door.frame(100).mask, 0);
    assert.ok(door.waiting);
    const end = door.frame(1340);
    assert.equal(end.mask, 1);
    assert.equal(end.step, i ? 1 : 0);
    assert.ok(door.waiting);
    const first = door.frame(1700);
    assert.ok(first.swap);
    assert.equal(first.mask, 1);
    assert.ok(!door.waiting);
    assert.equal(door.frame(1890).mask, 0.5);
    assert.ok(door.frame(2080).done);
    assert.ok(!door.frame(2090).swap);
  }
});
test("Town return covers the cached interior then reverses through its own door", () => {
  for (let i = 0; i < 5; i++) {
    const door = passage(i, -1, 0, false)!;
    assert.equal(door.place, i);
    assert.ok(door.frame(0).hold);
    assert.equal(door.frame(210).mask, 1);
    const start = door.frame(225);
    assert.equal(start.step, i ? 1 : 0);
    assert.ok(!start.hold && !start.swap);
    assert.equal(door.frame(452.5).step, i ? 0.5 : 0);
    const end = door.frame(680);
    assert.ok(end.done && !end.mask && !end.step);
  }
});
test("instant movement, cancelled entry and direct room changes skip passage", () => {
  assert.equal(passage(-1, 3, 0, true), undefined);
  assert.equal(passage(2, -1, 0, true), undefined);
  assert.equal(passage(1, 3, 0, false), undefined);
  assert.equal(passage(-1, -1, 0, false), undefined);
});

test("a second render at the same timestamp never remounts the room", () => {
  const door = passage(-1, 1, 0, false)!;
  door.frame(800);
  assert.equal(door.frame(816).swap, true);
  assert.equal(door.frame(816).swap, false);
  assert.equal(door.waiting, false);
});
