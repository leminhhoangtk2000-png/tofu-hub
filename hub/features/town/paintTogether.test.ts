import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { village } from "./model";
import { stroke } from "./postcard";
test("Outdoor painting appears in the garden routine, yields to greetings, pauses off camera and stays separate from Gallery", () => {
  const town = village(false, "Original"),
    play = town.outing.play,
    card = play.paint;
  const at = (t: number) => town.moves.forEach((fn) => fn(t));
  try {
    at(37);
    assert.ok(card.root.visible);
    assert.deepEqual(
      town.residents.slice(0, 2).map((p) => p.userData.action),
      ["paint", "pass brush"],
    );
    assert.equal(town.outing.exhibit.site.visible, false);
    const cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 90);
    cam.position.set(60, 1, 6);
    cam.updateMatrixWorld();
    play.frame(cam);
    at(37.2);
    assert.equal(card.root.visible, false);
    cam.position.set(-3, 1, 6);
    cam.updateMatrixWorld();
    play.frame(cam);
    at(37.3);
    assert.equal(card.root.visible, true);
    town.greet(1, 37.4);
    at(37.5);
    assert.equal(card.root.visible, false);
    at(48);
    assert.equal(card.root.visible, false);
  } finally {
    town.dispose();
  }
});
test("Physical paint wells accept a single choice per layer and preserve the lifted postcard across orientation changes", () => {
  const town = village(false, "Original"),
    mobile = village(true, "Original");
  const at = (t: number) => town.moves.forEach((fn) => fn(t));
  try {
    at(1);
    assert.ok(!town.outing.begin("paint", "Ember", 1, false));
    assert.ok(town.outing.begin("paint", "Frost", 1, false));
    const card = town.outing.play.paint;
    at(2);
    for (let i = 0; i < 3; i++) {
      const t = 2 + 3 * i;
      card.root.updateMatrixWorld(true);
      const well = card.pots[i].well;
      const point = well.getWorldPosition(new T.Vector3());
      const ray = new T.Raycaster(
        point.add(new T.Vector3(0, 5, 0)),
        new T.Vector3(0, -1, 0),
      );
      assert.equal(card.hit(ray), i);
      assert.ok(card.pick(i, t));
      assert.ok(!card.pick(i, t + 0.01));
      assert.ok(!card.inspect(t + 0.1));
      at(t + 0.26);
      const loc = card.pen.position.clone();
      at(t + 1);
      assert.ok(loc.distanceTo(card.pen.position) > 0.5);
      at(t + 2.3);
    }
    assert.equal(card.path, "012");
    assert.ok(!card.pick(0, 11));
    assert.equal(town.residents[0].userData.action, "admire postcard");
    assert.ok(card.inspect(11));
    at(11.6);
    assert.ok(card.card.scale.x > 1.6);
    mobile.outing.resumePainting(town.outing.savePainting(), 1, true);
    mobile.moves.forEach((fn) => fn(1));
    const again = mobile.outing.play.paint;
    assert.equal(again.path, "012");
    assert.ok(again.close && again.card.scale.x > 2);
    again.inspect(1);
    mobile.moves.forEach((fn) => fn(1));
    assert.equal(again.card.scale.x, 1);
    mobile.outing.reset();
    assert.ok(!again.root.visible);
  } finally {
    mobile.dispose();
    town.dispose();
  }
});
test("All 27 color paths work without a timed gesture and the brush covers all three bands", () => {
  const town = village(true, "Original"),
    card = town.outing.play.paint;
  try {
    for (let n = 0; n < 27; n++) {
      town.outing.begin("paint", "Sprout", 1, true);
      const path = n.toString(3).padStart(3, "0");
      for (const key of path) {
        assert.ok(card.pick(+key, 1));
        town.moves.forEach((fn) => fn(1));
      }
      assert.equal(card.path, path);
      assert.equal(card.busy, false);
      assert.equal(card.pen.visible, false);
    }
    for (let l = 0; l < 3; l++) {
      assert.deepEqual(
        [0, 1 / 3, 2 / 3, 1].map((t) => Math.round(stroke(l, t).x)),
        [0, 720, 0, 720],
      );
      assert.ok(stroke(l, 1).y > stroke(l, 0).y);
    }
  } finally {
    town.dispose();
  }
});
