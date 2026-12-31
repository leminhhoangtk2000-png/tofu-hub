import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";
import type { Paper } from "./feed";
const ready: Paper = {
  kind: "paper",
  id: "draft",
  cover: "",
  status: "prepare",
  leaf: 3,
  post: "ready",
};
const filed: Paper = { ...ready, status: "received", post: "filed" };
function aim(g: T.Group) {
  g.updateWorldMatrix(true, true);
  return new T.Raycaster(
    g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 3, 0)),
    new T.Vector3(0, -1, 0),
  );
}
for (const still of [true, false])
  test(
    "Stamp checks an uncertain attempt without a second send, still=" + still,
    () => {
      const room = interior(1, true, "Original");
      try {
        const { post, update } = room.yuki!;
        update(ready, 0, still);
        assert.equal(post.action(ready, aim(post.stamp)), "[data-send-paper]");
        const sending: Paper = { ...ready, status: "sending" };
        update(sending, 1, still);
        update(sending, 18, still);
        assert.ok(
          post.waiting.visible &&
            !post.seal.visible &&
            !post.stub.visible &&
            post.stamp.position.y > 2,
        );
        assert.equal(post.action(sending, aim(post.stamp)), undefined);
        const verify: Paper = { ...ready, post: "verify" };
        update(verify, 19, still);
        update(verify, 20, still);
        assert.equal(
          post.action(verify, aim(post.stamp)),
          "[data-check-receipt]",
        );
        assert.ok(!post.waiting.visible && !post.stub.visible);
        update({ ...ready, post: "checking" }, 21, still);
        assert.ok(!post.seal.visible && post.waiting.visible);
        update(filed, 22, still);
        assert.equal(post.seal.visible, still);
        update(filed, 22.92, still);
        assert.ok(post.stub.visible && post.seal.visible);
        if (!still) assert.ok(post.stub.position.y > 2);
        update(filed, 24, still);
        assert.equal(post.stub.position.x, post.tray.position.x);
        assert.equal(Math.abs(post.flag.rotation.x), 0);
        assert.equal(post.action(filed, aim(post.stub)), "[data-open-receipt]");
        update(null, 25, still);
        update(filed, 26, still);
        assert.equal(post.stub.position.x, post.tray.position.x);
        assert.ok(post.seal.visible);
      } finally {
        room.dispose();
      }
    },
  );
test("Invalid draft routes the stamp to corrections and never issues a receipt", () => {
  const room = interior(1, false, "Original");
  try {
    const { post, update } = room.yuki!;
    const invalid: Paper = {
      ...ready,
      post: "rest",
      draft: { title: "", guide() {} },
    };
    update(ready, 0, false);
    update({ ...ready, status: "sending" }, 1, false);
    update(invalid, 2, false);
    update(invalid, 3, false);
    assert.equal(post.action(invalid, aim(post.stamp)), "guide");
    assert.ok(
      post.stamp.position.y < 1.4 && !post.stub.visible && !post.seal.visible,
    );
  } finally {
    room.dispose();
  }
});

for (const still of [true, false]) {
  test("Issued receipt can be lifted, reversed and put back, still=" + still, () => {
    const room = interior(1, true, "Original");
    try {
      const { post, update } = room.yuki!;
      const slip = (raised: boolean) => ({
        ...filed, receipt: { code: "b91502af", raised },
      });
      update(slip(false), 1, still);
      assert.equal(post.action(slip(false), aim(post.stub)), "[data-lift-receipt]");
      update(slip(true), 1.1, still);
      const rising = post.stub.scale.x;
      assert.ok(rising > 1);
      update(slip(false), 1.2, still);
      assert.ok(post.stub.scale.x < rising);
      for (let i = 1; i <= 12; i++) update(slip(true), 1.2 + i / 16, still);
      assert.ok(post.stub.scale.x > 3 && post.stub.position.y > 2);
      assert.equal(post.action(slip(true), aim(post.stub)), "[data-lift-receipt]");
      for (let i = 1; i <= 12; i++) update(slip(false), 2 + i / 16, still);
      assert.equal(post.stub.scale.x, 1);
      assert.equal(post.stub.position.x, post.tray.position.x);
      update(ready, 3, still);
      assert.equal(post.stub.visible, false);
    } finally {
      room.dispose();
    }
  });
}
for (const still of [true, false])
  test("Deadline folds the clock ears and blocks the stamp, still=" + still, () => {
    const room = interior(1, true, "Original");
    try {
      const { post, update } = room.yuki!;
      const { timer } = post;
      update(ready, 10, still);
      assert.ok(!timer.root.visible);
      update({ ...ready, secondsLeft: 30 }, 11, still);
      assert.ok(timer.root.visible && !timer.lock.visible);
      assert.ok(Math.abs(timer.hand.rotation.z - Math.PI) < 1e-8);
      const closed: Paper = { ...ready, post: "closed", secondsLeft: 0 };
      update(closed, 12, still);
      update(closed, 13, still);
      assert.ok(timer.lock.visible && Math.abs(timer.ears[0].rotation.z) > 1);
      assert.equal(post.action(closed, aim(post.stamp)), undefined);
      assert.ok(!post.seal.visible && !post.stub.visible);
      update({ ...closed, post: "verify" }, 14, still);
      assert.ok(!timer.root.visible);
      update({ ...closed, post: "checking" }, 14.5, still);
      assert.ok(!timer.root.visible);
      update(filed, 15, still);
      assert.ok(!timer.root.visible);
    } finally {
      room.dispose();
    }
  });
