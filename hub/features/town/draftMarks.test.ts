import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";
import type { Paper } from "./feed";

const paper: Paper = {
  id: "demo",
  cover: "",
  kind: "paper",
  status: "prepare",
  leaf: 0,
  draft: { title: "" },
  checked: [false, false, true, false],
};
const entry = {
  ...paper,
  draft: { title: "Nắng sớm" },
  checked: [true, false, true, false],
};

for (const compact of [true, false]) {
  test(
    "Yuki checks just the new step in two strokes and clears an invalidated step, compact=" +
      compact,
    () => {
      const room = interior(1, compact, "Original");
      try {
        const y = room.yuki!,
          { draft } = y;
        y.update(paper, 0, false);
        const rest = draft.pen.position.clone();
        const [short, long] = draft.marks[0].strokes;
        assert.ok(!short.visible && draft.marks[2].strokes[0].visible);
        y.update(entry, 1, false);
        assert.equal(draft.text, "Nắng sớm");
        y.update(entry, 1.4, false);
        assert.ok(
          short.scale.x > 0.1 && short.scale.x < 0.9 && long.scale.x < 0.01,
        );
        assert.ok(draft.pen.position.x < 0);
        y.update(entry, 1.58, false);
        assert.equal(short.scale.x, 1);
        assert.ok(long.scale.x > 0.1 && long.scale.x < 0.9);
        y.update(entry, 1.82, false);
        assert.equal(y.pet.actor.userData.mood, "happy");
        assert.ok(!y.seal.visible && !y.stub.visible);
        y.update(entry, 2.2, false);
        assert.deepEqual(draft.pen.position, rest);
        y.update(paper, 2.3, false);
        assert.ok(!short.visible && !long.visible);
        y.update(entry, 2.4, true);
        assert.ok(short.visible && long.visible && long.scale.x === 1);
        assert.deepEqual(draft.pen.position, rest);
        y.update({ ...entry, status: "sending" }, 3, false);
        assert.ok(!draft.root.visible && !y.seal.visible);
        assert.equal(draft.text, "");
        y.update(entry, 4, false);
        assert.deepEqual(draft.pen.position, rest);
        y.update(null, 5, false);
        assert.equal(draft.text, "");
      } finally {
        room.dispose();
      }
    },
  );
}
test("The empty photo tray and guide are distinct targets, with no hidden tray hits after attaching a photo", () => {
  const room = interior(1, true, "Original");
  try {
    const y = room.yuki!,
      { draft } = y;
    y.update(paper, 1, true);
    room.root.updateMatrixWorld(true);
    function aim(g: T.Group) {
      const to = g.getWorldPosition(new T.Vector3());
      const n = new T.Vector3(0, 0, 1).transformDirection(g.matrixWorld);
      return new T.Raycaster(to.addScaledVector(n, 2), n.negate());
    }
    const photo = aim(draft.tray),
      slip = aim(draft.root);
    assert.equal(draft.hit(photo), "photo");
    assert.equal(draft.hit(slip), "guide");
    y.update({ ...paper, cover: "local-photo" }, 2, true);
    assert.equal(draft.hit(photo), undefined);
    assert.equal(draft.hit(slip), "guide");
    y.update({ ...paper, status: "received" }, 3, true);
    assert.equal(draft.hit(slip), undefined);
    assert.ok(y.stub.visible && y.seal.visible);
  } finally {
    room.dispose();
  }
});
