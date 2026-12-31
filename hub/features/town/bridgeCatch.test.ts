import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { village } from "./model";
import { workshop } from "./workshop";
import { neighbors } from "./residents";

function bridge(compact = false, reduced = false) {
  const town = village(compact, "Original");
  const { outing } = town,
    { rally, toy } = outing;
  const tick = (t: number) => {
    town.moves.forEach((fn) => fn(t));
    town.root.updateMatrixWorld(true);
  };
  tick(0);
  assert.ok(outing.begin("catch", "Ember", 0, reduced));
  tick(1);
  return { town, rally, toy, tick, outing };
}

test("Ball aim waits indefinitely, can be cancelled or sent and never redirects during flight", () => {
  const { town, rally, toy, tick } = bridge();
  try {
    assert.ok(rally.tap(1));
    tick(501);
    assert.equal(rally.aim, 1);
    assert.equal(rally.guide.visible, true);
    assert.equal(rally.count, 0);
    assert.ok(toy.position.x < 0);
    assert.ok(rally.preview(0, 501));
    tick(502);
    assert.equal(rally.guide.visible, false);
    assert.ok(rally.tap(503));
    assert.ok(rally.tap(503));
    assert.equal(rally.tap(503.3), false);
    tick(503.69);
    assert.ok(rally.impact.visible);
    assert.ok(!rally.lights.some((l) => l.visible));
    tick(504.25);
    assert.ok(toy.position.x > 0);
    assert.equal(rally.lights.filter((l) => l.visible).length, 1);
  } finally {
    town.dispose();
  }
});

test("Flight and selected receiver survive a switch between portrait and landscape", () => {
  const a = bridge(),
    b = bridge(true);
  try {
    a.rally.tap(2);
    b.outing.resumeCatch(a.rally.snapshot(), 2, false);
    b.tick(2);
    assert.equal(b.rally.aim, 1);
    assert.ok(b.rally.tap(3));
    b.tick(3.7);
    a.outing.resumeCatch(b.rally.snapshot(), 3.7, false);
    a.tick(3.7);
    assert.equal(a.toy.position.x, b.toy.position.x);
    assert.equal(a.toy.position.y, b.toy.position.y);
    assert.notEqual(a.toy.position.z, b.toy.position.z);
    a.tick(5);
    assert.equal(a.rally.owner, 1);
    assert.ok(a.rally.lights[0].visible);
    a.outing.reset();
    assert.equal(a.rally.snapshot(), null);
    assert.equal(a.rally.stage.visible, false);
    assert.equal(a.rally.tap(20), false);
  } finally {
    a.town.dispose();
    b.town.dispose();
  }
});

test("Only exchanges light stars. Both friends celebrate after three, then the next set begins", () => {
  const { town, rally, tick } = bridge();
  try {
    for (const [i, n] of [4, 5, 4, 5].entries()) {
      const t = 1 + i * 3;
      assert.ok(rally.pass(n, t));
      tick(t + 1.8);
      assert.equal(rally.lights.filter((l) => l.visible).length, i);
      assert.equal(
        rally.sparks.every((l) => l.visible),
        i === 3,
      );
      if (i === 3)
        assert.ok(
          town.residents.slice(4).every((p) => p.userData.action === "cheer"),
        );
    }
    tick(13);
    assert.ok(!rally.sparks.some((l) => l.visible));
    assert.ok(rally.pass(4, 13));
    tick(15);
    assert.equal(rally.lights.filter((l) => l.visible).length, 1);
  } finally {
    town.dispose();
  }
});

test("Reduced motion keeps aiming static, hands the toy over instantly and skips confetti", () => {
  const { town, rally, tick, toy } = bridge(true, true);
  try {
    for (let i = 0; i < 3; i++) {
      assert.ok(rally.tap(1));
      tick(1);
      assert.ok(rally.guide.visible);
      assert.ok(rally.tap(1));
      tick(1);
      assert.equal(Math.sign(toy.position.x), i % 2 ? -1 : 1);
      assert.equal(rally.impact.visible, false);
    }
    assert.ok(!rally.sparks.some((l) => l.visible));
    assert.ok(rally.lights.every((l) => l.visible));
  } finally {
    town.dispose();
  }
});

for (const compact of [true, false])
  test(
    "The ball and its star can be picked separately, compact=" + compact,
    () => {
      const { town, rally, tick, toy } = bridge(compact);
      try {
        const aim = (pos: T.Vector3) => {
          const d = new T.Vector3(0, -20, -22).normalize();
          return rally.pick(
            new T.Raycaster(pos.clone().addScaledVector(d, -12), d),
          );
        };
        assert.equal(aim(toy.position), 2);
        assert.ok(rally.tap(2));
        tick(2);
        assert.equal(aim(new T.Vector3(1.16, 1.93, toy.position.z - 0.084)), 1);
        assert.equal(aim(new T.Vector3(0, 4, toy.position.z)), -1);
      } finally {
        town.dispose();
      }
    },
  );

test("Both paws support the stitched ball at rest and return to their own idle rig on exit", () => {
  const k = workshop();
  const { outing: o, residents } = neighbors(k, 4.65, 3.35, false);
  k.finish();
  try {
    for (const [i, name] of ["Ember", "Volt"].entries()) {
      assert.ok(o.begin("catch", name, 1, false));
      k.moves.forEach((fn) => fn(2));
      k.root.updateMatrixWorld(true);
      const actor = residents[4 + i];
      const paws = actor.children[0].children[1];
      const paw = paws.children[1 - i];
      const center = paw.localToWorld(
        new T.Vector3(i ? -0.573 : 0.573, -0.038, 0),
      );
      assert.ok(center.distanceTo(o.toy.position) < 0.27);
      assert.ok(center.y < o.toy.position.y);
      o.reset();
      assert.equal(paw.position.length(), 0);
    }
  } finally {
    k.dispose();
  }
});
