import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { ceremony } from "./ceremony";
import { inscription } from "./laurels";
import type { Podium } from "./feed";
function build(ranks: number[]) {
  const data: Podium = {
    kind: "podium",
    key: "sample",
    pick: -1,
    lineup: ranks.map((rank, i) => ({
      name: "Tofu " + i,
      count: 1,
      rank,
      shell: "Ember",
      replay: i === 1 ? "r" : undefined,
    })),
  };
  return ceremony(new T.Group(), data, 0);
}
test("Inscribed results distinguish weekly points from win counts", () => {
  const row = { name: "Hà", rank: 2, count: 1, shell: "Original" };
  assert.deepEqual(inscription(row, false), ["Hà", "#2  ·  1 win"]);
  assert.equal(inscription({ ...row, count: 4 }, false)[1], "#2  ·  4 wins");
  assert.equal(inscription(row, true)[1], "#2  ·  1 pt");
});
test("A tied first place awards two cups, with no plaques or pets for missing players", () => {
  const c = build([1, 1]);
  try {
    c.update(1, 0, true);
    assert.deepEqual(
      c.seats.map((s) => !!s.cup),
      [true, true, false],
    );
    assert.equal(c.seats[2].sign, undefined);
    assert.equal(c.seats[2].pet, undefined);
    assert.equal(c.seats[0].reel.visible, false);
    c.update(2, 1, true);
    assert.ok(c.seats[1].reel.visible);
    assert.ok(c.seats[1].sign!.g.position.y > c.seats[0].sign!.g.position.y);
  } finally {
    c.dispose();
  }
});
test("The winner raises a trophy, runner-up waves and bronze bows. Reduced motion freezes pennants and gestures", () => {
  const c = build([1, 2, 3]);
  try {
    const [a, b, d] = c.seats;
    const cloth = c.flags[0].flag.children[0] as T.Mesh;
    const z = () => cloth.geometry.getAttribute("position").getZ(16);
    c.update(0.98, -1, false);
    const h = a.cup!.position.y,
      start = z();
    c.update(1.4, -1, false);
    assert.ok(a.cup!.position.y > h);
    assert.ok(b.pet!.paws.rotation.z < -0.3);
    assert.ok(d.pet!.body.rotation.x > 0.6);
    assert.notEqual(start, z());
    c.update(2, -1, true);
    const pose = () => [
      a.cup!.rotation.z,
      b.pet!.paws.rotation.z,
      d.pet!.body.rotation.x,
      z(),
    ];
    const frozen = pose();
    c.update(3, -1, true);
    assert.deepEqual(pose(), frozen);
  } finally {
    c.dispose();
  }
});
test("Returning spectators get the selected reel immediately without repeating the entrance", () => {
  const data: Podium = {
    kind: "podium",
    key: "return",
    pick: 0,
    lineup: [
      { name: "Yuki", rank: 1, count: 1, shell: "Frost", replay: "replay" },
    ],
  };
  const c = ceremony(new T.Group(), data, 6, true);
  try {
    c.update(10, 0, false);
    const winner = c.seats[0];
    assert.equal(winner.seat.position.y, 0.28);
    assert.ok(
      winner.reel.visible &&
        winner.reel.scale.x > 0.7 &&
        winner.cup!.scale.x >= 1,
    );
    assert.ok(Math.abs(winner.pet!.actor.position.y - winner.h - 0.08) < 0.001);
  } finally {
    c.dispose();
  }
});
