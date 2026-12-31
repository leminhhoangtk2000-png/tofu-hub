import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { challengeWheel, wheelLens } from "./challengeWheel";
import type { WheelFeed } from "../events/wheel";

function fixture() {
  const room = new T.Group(),
    model = challengeWheel(room);
  const selected: number[] = [];
  const feed: WheelFeed = {
    kind: "wheel",
    id: "local",
    index: 0,
    choose: (i) => selected.push(i),
  };
  model.update(feed, 1, true);
  room.updateMatrixWorld(true);
  const ray = (x: number, y: number) =>
    new T.Raycaster(new T.Vector3(x, 2.46 + y, 5), new T.Vector3(0, 0, -1));
  return { room, model, feed, ray, selected };
}
test("Six raised badges select their own prompt, stay upright and snap under the pointer", () => {
  const { room, model, feed, ray, selected } = fixture();
  try {
    for (let i = 0; i < 6; i++) {
      const { badge } = model.cards[i];
      const world = badge.getWorldPosition(new T.Vector3());
      const hit = ray(world.x, world.y - 2.46);
      model.begin(hit);
      model.release(hit, true, feed);
      assert.equal(selected.at(-1), i);
      feed.index = i;
      model.update(feed, i + 2, true);
      assert.ok(Math.abs(badge.getWorldPosition(new T.Vector3()).x) < 1e-5);
      assert.ok(model.cards[i].lamp.visible);
      for (const c of model.cards)
        assert.ok(
          Math.abs(
            c.petal.rotation.z + c.badge.rotation.z + model.wheel.rotation.z,
          ) < 1e-6,
        );
    }
  } finally {
    model.dispose();
  }
  assert.equal(room.children.length, 0);
});
test("Drag wraps from first to last and a cancelled gesture settles without making a selection", () => {
  const { model, feed, ray, selected } = fixture();
  try {
    model.begin(ray(0, 1));
    model.move(ray(0.866, 0.5));
    assert.ok(model.held);
    model.release(ray(0.866, 0.5), false, feed);
    assert.deepEqual(selected, [5]);
    model.update(feed, 3, true);
    model.begin(ray(0, 1));
    model.move(ray(1, 0));
    model.cancel();
    model.update(feed, 4, true);
    assert.ok(!model.held && model.cards[0].lamp.visible);
    assert.deepEqual(selected, [5]);
  } finally {
    model.dispose();
  }
});
test("Published pick controls the endpoint and locks interaction. Skipping or reduced motion suppresses the celebration", () => {
  const { model, feed, ray, selected } = fixture();
  try {
    feed.decision = { pick: 4, counts: [0, 1, 0, 0, 2, 0], at: 99 };
    model.update(feed, 3, false);
    model.update(feed, 4, false);
    assert.ok(model.wheel.rotation.z > Math.PI * 2);
    model.update(feed, 6, false);
    assert.ok(model.cards[4].lamp.visible && model.sparkles[0].visible);
    model.release(ray(1, 0), true, feed);
    assert.deepEqual(selected, []);
    model.update(feed, 6.1, true);
    assert.ok(model.cards[4].lamp.visible && !model.sparkles[0].visible);
    feed.decision = { pick: null, counts: [0, 0, 0, 0, 0, 0], at: 100 };
    model.update(feed, 7, false);
    model.update(feed, 9, false);
    assert.ok(
      model.cards.every((c) => !c.lamp.visible) && !model.sparkles[0].visible,
    );
  } finally {
    model.dispose();
  }
});
test("Stage fits wide, tall and square cameras", () => {
  for (const [w, h] of [
    [844, 390],
    [960, 660],
    [320, 568],
    [390, 844],
    [600, 600],
  ]) {
    const lens = wheelLens(w, h);
    assert.ok(lens.width / 2 - Math.abs(lens.x) > 3.25);
    assert.ok((lens.width * h) / w >= 5.92 || h < 550);
  }
});
test("A flick carries momentum through multiple turns, while a slow pull only selects", () => {
  const { model, feed, ray, selected } = fixture();
  const launches: number[] = [];
  feed.id = "preview";
  feed.reel = { current: null };
  feed.launch = (i) => {
    launches.push(i);
    feed.decision = { pick: i, counts: [], at: 23 };
  };
  try {
    model.update(feed, 2, true);
    model.begin(ray(0, 1), 10);
    model.move(ray(1, 0), 1010);
    model.release(ray(1, 0), false, feed, 1030);
    assert.equal(launches.length, 0);
    assert.equal(selected.length, 1);
    model.update(feed, 3, true);
    model.begin(ray(0, 1), 1100);
    model.move(ray(1, 0), 1190);
    model.release(ray(1, 0), false, feed, 1195);
    assert.equal(launches.length, 1);
    model.update(feed, 4, false);
    const state = feed.reel.current;
    assert.ok(state.to - state.from < -Math.PI * 4);
    model.update(feed, 4.7, false);
    assert.ok(!model.printer.paper.visible);
    model.update(feed, 9, false);
    assert.ok(
      model.printer.paper.visible && model.cards[launches[0]].lamp.visible,
    );
    assert.ok(model.cards.every((c) => c.emblem.visible && !c.number.visible));
    const next = challengeWheel(new T.Group());
    try {
      next.update(feed, 10, false);
      assert.ok(
        next.printer.paper.visible && next.cards[launches[0]].lamp.visible,
      );
      assert.equal(next.wheel.rotation.z, model.wheel.rotation.z);
    } finally {
      next.dispose();
    }
  } finally {
    model.dispose();
  }
});
test("A host result during a pull takes priority. Skip retracts the paper and disables inspection", () => {
  const { model, feed, ray, selected } = fixture();
  let inspected = 0;
  feed.inspect = () => inspected++;
  try {
    model.begin(ray(0, 1), 0);
    model.move(ray(1, 0), 50);
    feed.decision = { pick: 2, counts: [0, 0, 2, 1, 0, 0], at: 25 };
    model.update(feed, 2, true);
    model.root.updateMatrixWorld(true);
    assert.ok(!model.held && model.cards[2].lamp.visible);
    model.release(ray(0, -1.1), true, feed);
    assert.equal(inspected, 1);
    assert.equal(selected.length, 0);
    feed.decision = { pick: null, counts: [], at: 26 };
    model.update(feed, 3, true);
    model.release(ray(0, -1.1), true, feed);
    assert.equal(inspected, 1);
    assert.ok(!model.printer.paper.visible);
  } finally {
    model.dispose();
  }
});
test("The ticket pin follows a confirmed choice, independently of focus and publication", () => {
  const { model, feed } = fixture();
  try {
    feed.choice = 1;
    feed.index = 3;
    model.update(feed, 2, true);
    assert.deepEqual(
      model.cards.map((c) => c.pin.visible),
      [false, true, false, false, false, false],
    );
    assert.ok(model.cards[3].lamp.visible);
    feed.choice = undefined;
    model.update(feed, 3, true);
    assert.ok(model.cards.every((c) => !c.pin.visible));
    feed.choice = 4;
    feed.decision = { pick: 2, at: 4, counts: [0, 0, 1, 0, 1, 0] };
    model.update(feed, 4, true);
    assert.ok(model.cards.every((c) => !c.pin.visible));
  } finally {
    model.dispose();
  }
});
