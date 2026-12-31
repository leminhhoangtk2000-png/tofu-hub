import * as T from "three";
import { test } from "node:test";
import assert from "node:assert/strict";
import { interior } from "./interiors";
import type { Podium } from "./feed";

const ranking: Podium = {
  kind: "podium",
  key: "medals",
  pick: -1,
  lineup: [1, 2, 3].map((rank) => ({
    rank,
    shell: "Frost",
    count: 4 - rank,
    name: "Tofu " + rank,
  })),
};
for (const compact of [true, false]) {
  test(
    "Pip guides a single curved approach from the medal, then the seats rise in reverse rank order " +
      (compact ? "portrait" : "wide"),
    () => {
      const room = interior(4, compact, "Original");
      try {
        const { procession: walk, host, badge } = room;
        assert.equal(host.userData.shell, "Ember");
        walk.frame(10, false, false, false, true);
        const x = host.position.x;
        assert.equal(host.userData.mood, "curious");
        room.moves.forEach((move) => move(10));
        room.root.updateMatrixWorld(true);
        for (const point of [
          new T.Vector3(x, 0.6, 8),
          new T.Vector3(0, 1, 8),
        ]) {
          const ray = new T.Raycaster(point, new T.Vector3(0, 0, -1));
          assert.ok(walk.hit(ray));
        }
        walk.frame(10.3, false, false, false, true, true);
        assert.equal(host.userData.mood, "happy");
        assert.ok(badge.position.y > 0.85);
        walk.frame(11, true, true, false, true);
        room.showPodium(ranking, 11, false);
        walk.frame(11.18, true, true, false, true);
        assert.ok(host.rotation.y > 0.9 && badge.rotation.y > 0);
        assert.equal(walk.state.clear, 0);
        const middle = walk.frame(11.47, true, true, false, false);
        assert.ok(middle.arc > 0.95 && middle.rise > 0 && middle.rise < 1);
        assert.ok(
          walk.gates.every(({ gate, side }) => gate.position.x * side > 1.7),
        );
        assert.ok(host.position.x < x - 1);
        room.showPodium(ranking, 11.55, false);
        assert.deepEqual(
          room.podium.seats.map((s) => s.seat.visible),
          [false, false, true],
        );
        walk.frame(12, true, true, false, false);
        assert.equal(walk.state.travel, 1);
        assert.ok(
          !badge.visible && walk.gates.every(({ gate }) => !gate.visible),
        );
        room.showPodium(ranking, 12.4, false);
        assert.ok(room.podium.seats.every((s) => s.seat.visible));
        walk.frame(13, true, false, false, false);
        assert.ok(!walk.frame(14, true, true, false, true).moving);
        walk.frame(15, false, false, false, true);
        assert.equal(host.position.x, x);
        assert.equal(host.scale.x, 0.83);
        assert.ok(
          badge.visible && walk.gates.every(({ gate }) => gate.visible),
        );
      } finally {
        room.dispose();
      }
    },
  );
}
test("No travel for a linked podium or reduced motion, and Back cancels mid-flight", () => {
  const room = interior(4, false, "Original");
  try {
    const { frame } = room.procession;
    assert.equal(frame(1, true, true, false, true).moving, false);
    frame(2, false, false, false, true);
    assert.equal(frame(3, true, true, true, true).rise, 1);
    frame(4, false, false, false, true);
    frame(5, true, true, false, true);
    assert.ok(frame(5.29, true, true, false, true).moving);
    assert.equal(frame(5.31, false, false, false, true).travel, 0);
    assert.equal(room.badge.rotation.y, 0);
    assert.equal(room.host.userData.mood, "curious");
  } finally {
    room.dispose();
  }
});

test("An empty active leaderboard summons only an exhibition, with all three bases staying on the floor", () => {
  const room = interior(4, true, "Original");
  const blank: Podium = {
    kind: "podium",
    pick: -1,
    key: "empty",
    lineup: [],
    previewBell: true,
  };
  const preview: Podium = {
    ...ranking,
    lineup: ranking.lineup.map((row) => ({
      ...row,
      credit: { sample: true, date: "Exhibition", opponent: "Boba" },
    })),
  };
  try {
    const { bell } = room;
    room.showPodium(blank, 1, false);
    room.root.updateMatrixWorld(true);
    const ray = new T.Raycaster(
      new T.Vector3(0, 2.1, 8),
      new T.Vector3(0, 0, -1),
    );
    assert.ok(bell.hit(ray));
    room.showPodium(preview, 2, false, true);
    assert.equal(bell.hit(ray), false);
    room.showPodium(preview, 2.25, false, true);
    assert.ok(bell.mount.visible && Math.abs(bell.bell.rotation.z) > 0.1);
    const seats = room.podium.seats;
    assert.deepEqual(
      seats.map((s) => s.pet.actor.visible),
      [false, false, true],
    );
    for (const { trim, seat } of seats) {
      assert.ok(seat.visible);
      assert.ok(Math.abs(seat.position.y + trim.position.y - 0.28) < 0.0001);
    }
    room.showPodium(preview, 3, false, true);
    assert.ok(!bell.mount.visible && seats.every((s) => s.pet.actor.visible));
    room.showPodium({ ...blank, previewBell: false }, 4, false);
    assert.ok(!bell.mount.visible && !bell.hit(ray));
    room.showPodium(blank, 5, true);
    assert.ok(bell.mount.visible);
    room.showPodium(preview, 6, true);
    assert.ok(!bell.mount.visible);
    assert.ok(room.podium.seats.every((s) => s.pet.actor.scale.x === 1));
  } finally {
    room.dispose();
  }
});
