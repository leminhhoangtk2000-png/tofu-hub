import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { parasolPanel } from "./rainDuet";
import { village } from "./model";

test("Parasol has upward-facing stitched panels with matching ribs and a scalloped hem", () => {
  const g = parasolPanel();
  try {
    const { position: p, normal: n } = g.attributes;
    for (let i = 0; i < p.count; i++) assert.ok(n.getY(i) > 0.1);
    for (let i = 0; i < p.count; i += 11) {
      const left = new T.Vector3()
        .fromBufferAttribute(p, i)
        .applyAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 5);
      const right = new T.Vector3().fromBufferAttribute(p, i + 10);
      assert.ok(left.distanceTo(right) < 0.00001);
    }
    assert.ok(p.getY(p.count - 1) - p.getY(p.count - 6) > 0.11);
  } finally {
    g.dispose();
  }
});

function shelter(compact = false, still = false) {
  const town = village(compact, "Original");
  const o = town.outing;
  const tick = (t: number) => {
    town.moves.forEach((f) => f(t));
    town.root.updateMatrixWorld(true);
  };
  town.season(4);
  tick(0);
  assert.ok(o.begin("rain", "Bubble", 0, still));
  tick(0.2);
  return { town, tick, o, d: o.duet };
}

test("A splash during approach waits until both friends are sheltered, then each lands separately", () => {
  const { town, tick, d, o } = shelter();
  try {
    d.splash(1, 0.25, false);
    tick(1.56);
    assert.equal(town.residents[2].userData.action, "shake");
    tick(2.22);
    assert.equal(town.residents[3].userData.action, "splash");
    assert.equal(town.residents[2].userData.action, "share");
    tick(2.78);
    assert.equal(town.residents[2].userData.action, "reply");
    assert.ok(d.sideFX[1].hit.visible && !d.sideFX[0].hit.visible);
    tick(3.26);
    assert.ok(!d.sideFX[1].hit.visible && d.sideFX[0].hit.visible);
    tick(4);
    assert.ok(d.sideFX.every((f) => !f.hit.visible));
    assert.ok(
      town.residents.slice(2, 4).every((r) => r.userData.action === "share"),
    );
    d.spin(4, false);
    tick(4.48);
    assert.ok(d.mist.visible && d.top.rotation.y > 0);
    tick(5.4);
    assert.ok(!d.mist.visible);
    assert.equal(o.mode, "rain");
    town.season(0);
    tick(6);
    assert.equal(o.mode, "visit");
    assert.equal(o.saveRain(), null);
    assert.ok(!d.puddle.visible && !d.shade.visible && !d.stand.visible);
  } finally {
    town.dispose();
  }
});

for (const compact of [true, false])
  test(
    "Children of canopy, both friends and duck accept distinct hits, compact=" +
      compact,
    () => {
      const { town, tick, d } = shelter(compact);
      try {
        tick(3);
        const from = new T.Vector3(0, 20, 22).normalize();
        function aim(point: T.Vector3) {
          return d.pick(
            new T.Raycaster(
              point.clone().addScaledVector(from, 6),
              from.clone().negate(),
            ),
          );
        }
        assert.equal(aim(new T.Vector3(d.x + 0.37, 1.88, -0.57)), 2);
        for (let i = 0; i < 2; i++)
          assert.equal(
            aim(
              town.residents[2 + i].position
                .clone()
                .add(new T.Vector3(0, 0.44, 0.15)),
            ),
            i,
          );
        const duck = d.duck.getWorldPosition(new T.Vector3());
        assert.equal(aim(duck), 1);
        d.splash(1, 3, false);
        assert.equal(aim(duck), 0);
        assert.equal(aim(new T.Vector3(30, 0, 0)), -1);
      } finally {
        town.dispose();
      }
    },
  );

test("Still weather mode keeps the chosen pose without particles through a change of viewport", () => {
  const before = shelter(true, true),
    after = shelter(false, true);
  try {
    before.d.splash(0, 1, true);
    before.d.spin(1, true);
    before.tick(1);
    const saved = before.o.saveRain();
    assert.equal(saved.first, 0);
    assert.ok(saved.rotation > 0.55);
    after.o.resumeRain(saved, 1, true);
    after.tick(1);
    assert.equal(after.d.top.rotation.y, saved.rotation);
    assert.equal(after.d.duck.rotation.y, before.d.duck.rotation.y);
    assert.equal(after.o.mode, "rain");
    assert.ok(
      !after.d.mist.visible && after.d.sideFX.every((s) => !s.hit.visible),
    );
    assert.equal(after.d.shade.position.x, after.d.x);
    assert.ok(
      after.town.residents
        .slice(2, 4)
        .every((p) => p.userData.action === "share"),
    );
  } finally {
    before.town.dispose();
    after.town.dispose();
  }
});
