import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { interior } from "./interiors";
import { village } from "./model";

for (const compact of [true, false])
  test(`All five Town destinations are independently pickable in ${compact ? "portrait" : "landscape"}`, () => {
    const model = village(compact, "Original");
    try {
      assert.equal(model.places.length, 5);
      for (const day of [true, false]) {
        model.sunlight(day);
        model.moves.forEach((move) => move(day ? 0 : 3.5));
        model.root.updateMatrixWorld(true);
        for (const place of model.places) {
          const ray = new Raycaster(
            place.position.clone().add(new Vector3(0, 10, 0)),
            new Vector3(0, -1, 0),
          );
          const hit = ray.intersectObjects(model.places, true)[0];
          assert.ok(hit);
          assert.ok(place.getObjectById(hit.object.id));
        }
      }
    } finally {
      model.dispose();
    }
  });

for (const compact of [true, false]) {
  test("All six residents travel between stops, compact=" + compact, () => {
    const town = village(compact, "Original");
    try {
      assert.equal(town.residents.length, 6);
      // The three pairs start in different phases. Measure ground travel
      // across a whole 16s cycle, excluding vertical hops and idle motion.
      const tracks = town.residents.map(() => ({
        minX: Infinity,
        maxX: -Infinity,
        minZ: Infinity,
        maxZ: -Infinity,
        actions: new Set<string>(),
      }));
      for (let frame = 0; frame < 16 * 20; frame++) {
        town.moves.forEach((f) => f(frame / 20));
        town.residents.forEach((p, i) => {
          assert.ok(p.position.length() < 10);
          const track = tracks[i];
          track.minX = Math.min(track.minX, p.position.x);
          track.maxX = Math.max(track.maxX, p.position.x);
          track.minZ = Math.min(track.minZ, p.position.z);
          track.maxZ = Math.max(track.maxZ, p.position.z);
          track.actions.add(p.userData.action);
        });
      }
      tracks.forEach(({ minX, maxX, minZ, maxZ, actions }, i) => {
        assert.ok(
          Math.max(maxX - minX, maxZ - minZ) > 0.48,
          "Resident " + i + " did not travel",
        );
        assert.ok(actions.has("walk"));
        assert.ok(actions.has(["flowers", "duet", "catch"][Math.floor(i / 2)]));
      });
      assert.equal(town.doors.filter(Boolean).length, 4);
    } finally {
      town.dispose();
    }
  });
  for (let index = 0; index < 5; index++)
    test(
      "Room " + index + " has three pickable stations, compact=" + compact,
      () => {
        const room = interior(index, compact, "#ff7812");
        try {
          assert.equal(room.places.length, 3);
          room.moves.forEach((f) => f(2));
          room.root.updateMatrixWorld(true);
          for (const station of room.places) {
            const ray = new Raycaster(
              station.position.clone().add(new Vector3(0, 1, 10)),
              new Vector3(0, 0, -1),
            );
            const hit = ray.intersectObjects(room.places, true)[0];
            assert.ok(hit);
            assert.ok(station.getObjectById(hit.object.id));
          }
        } finally {
          room.dispose();
        }
      },
    );
}

import { shells } from "../shared";
import { cast } from "./cast";
test("The plaza wears the selected shell and every other costume has a resident", () => {
  assert.deepEqual(
    cast.map((c) => c.shell),
    shells,
  );
  for (const shell of shells) {
    const town = village(false, shell);
    try {
      assert.ok(
        town.places[0].children.some((c) => c.userData.shell === shell),
      );
      assert.deepEqual(
        town.residents.map((r) => r.userData.shell).sort(),
        shells.slice(1).sort(),
      );
    } finally {
      town.dispose();
    }
  }
});
test("Paired activities, Lumi's daytime nap and a greeting that ends even on a frozen clock", () => {
  const town = village(true, "Original");
  function actions(t: number) {
    town.moves.forEach((update) => update(t));
    return town.residents.map((a) => a.userData.action);
  }
  try {
    assert.deepEqual(actions(1).slice(2, 4), ["duet", "duet"]);
    assert.deepEqual(actions(6).slice(0, 2), ["flowers", "flowers"]);
    assert.equal(actions(10)[3], "nap");
    town.late(true);
    assert.equal(actions(10)[3], "rest");
    assert.deepEqual(actions(44).slice(4), ["catch", "catch"]);
    town.greet(4, 44);
    assert.deepEqual(actions(44.3).slice(4), ["hello", "reply"]);
    assert.deepEqual(actions(46.5).slice(4), ["catch", "catch"]);
    town.greet(1, 1);
    assert.deepEqual(actions(1).slice(0, 2), ["reply", "hello"]);
    town.endGreeting();
    assert.deepEqual(actions(1).slice(0, 2), ["walk", "walk"]);
  } finally {
    town.dispose();
  }
});

import { collection } from "./inventory";
import { surfaceSize } from "./props";
test("Wardrobe shows the default, permanent grants and unexpired trials only", () => {
  const grants = [
    { shell: "Frost", expires: 100, source: "used" },
    { shell: "Ember", expires: 0, source: "code" },
    { shell: "Ember", expires: 90, source: "old" },
    { shell: "Volt", expires: 101, source: "now" },
  ];
  const looks = collection(
    grants,
    [
      { id: "used", shell: "Frost", until: 201 },
      { id: "past", shell: "Lunar", until: 90 },
      { id: "fresh", shell: "Sprout", until: 200 },
    ],
    100,
  );
  const owned = looks.filter((l) => l.owned).map((l) => l.shell);
  assert.deepEqual(owned, ["Original", "Ember", "Volt"]);
  assert.deepEqual(
    looks.filter((l) => l.trial).map((l) => l.shell),
    ["Sprout"],
  );
  const room = interior(0, false, "Volt", [], owned);
  try {
    assert.equal(room.model.userData.shell, "Volt");
    assert.deepEqual(
      room.places[0].children
        .filter((o) => o.userData.shell)
        .map((o) => o.userData.shell),
      owned,
    );
  } finally {
    room.dispose();
  }
});
test("Quest board is part of the pickable central station and fits the viewport", () => {
  for (const [w, h] of [
    [360, 740],
    [1440, 900],
    [844, 390],
  ]) {
    const room = interior(1, w < h, "Original");
    try {
      const { width, height, offset } = surfaceSize(w, h);
      assert.ok(width * 1.09 <= w && height * 1.12 + 2 * offset <= h);
      assert.equal(room.board.parent, room.places[1]);
      room.root.updateMatrixWorld(true);
      const center = room.board.getWorldPosition(new Vector3());
      const pick = new Raycaster(
        center.add(new Vector3(0, 0, 8)),
        new Vector3(0, 0, -1),
      );
      const first = pick.intersectObjects(room.places, true)[0];
      assert.ok(room.board.getObjectById(first.object.id));
    } finally {
      room.dispose();
    }
  }
});
