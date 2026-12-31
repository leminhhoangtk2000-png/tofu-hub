import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { playStops, fromTrain, type TrainFeed } from "../events/playStops";
import { playTrain, railDistance } from "./playTrain";

const all = playStops(
  { huntOpen: true, memorySample: {} },
  { previewArt: true, previewArena: true },
);
test("train shows supported rehearsals only and never intercepts real tickets", () => {
  assert.deepEqual(
    playStops({}).map((s) => s.key),
    ["wheel", "jam", "focus", "ama", "lights"],
  );
  assert.equal(all.length, 9);
  for (const s of all) assert.ok(fromTrain(s.page, s.path));
  for (const path of ["wheel/123", "memory/member", "train", "room", ""])
    assert.equal(fromTrain("events", path), false);
});
test("toy train wraps, picks models by ray, locks during departure and detaches", () => {
  const parent = new T.Group();
  const cars = all.map((s) => s.key);
  let chosen = -1,
    entered = 0;
  const d: TrainFeed = {
    kind: "train",
    cars,
    index: 0,
    leaving: false,
    select: (i) => {
      chosen = i;
    },
    enter: () => {
      entered++;
    },
  };
  const train = playTrain(parent, cars);
  train.update(d, 1, true);
  parent.updateMatrixWorld(true);
  const ray = (x: number) =>
    new T.Raycaster(new T.Vector3(x, 1.15, 7), new T.Vector3(0, 0, -1));
  train.release(d, ray(0), 0, 0);
  assert.equal(entered, 1);
  train.release(d, ray(-2.45), 0, 0);
  assert.equal(chosen, 8);
  train.release(d, ray(0), -70, 10);
  assert.equal(chosen, 1);
  d.index = 8;
  assert.equal(railDistance(8, 9), -1);
  train.update(d, 2, false);
  train.update(d, 2.32, false);
  assert.ok(Math.abs(train.cars[8].body.position.x + 1.225) < 0.01);
  train.update(d, 3, true);
  assert.equal(train.cars[8].body.position.x, 0);
  d.leaving = true;
  train.release(d, ray(0), 70, 0);
  assert.equal(chosen, 1);
  train.dispose();
  assert.equal(parent.children.length, 0);
});
