import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { dispatch } from "./dispatch";
import { trailScroll } from "./trailScroll";
import { trailLodge } from "./rooftops";
import { workshop } from "./workshop";
import type { Campaign } from "../gallery/types";
const pin = {
  id: "a",
  title: "Ferns",
  live: true,
  starts: 2,
  ends: 5000,
} as Campaign;
const pick = { ...pin, id: "b", ends: 95000000 };
test("Map uses the pinned open quest, falling back to featured when expired and respecting disabled rooms", () => {
  assert.equal(dispatch(true, 3, pin, pick, [])?.id, "a");
  assert.equal(dispatch(true, 5000, pin, pick, [])?.id, "b");
  assert.equal(dispatch(true, 5000, pin, pick, [])?.pinned, false);
  assert.equal(dispatch(true, 3, pin, pick, [])?.deadline, "<1m left");
  assert.equal(dispatch(true, 1, pin, pick, []), undefined);
  assert.equal(dispatch(false, 3, pin, pick, []), undefined);
  assert.equal(
    dispatch(true, 3, { ...pin, resultsAt: 2 }, undefined, []),
    undefined,
  );
});
test("Trail keeps review status private to the current author and excludes sample submissions", () => {
  const item = { campaign: "a", mine: true, status: "pending" as const };
  assert.equal(
    dispatch(true, 3, pin, pick, [
      { ...item, mine: false },
      { ...item, sample: true },
      { ...item, campaign: "b" },
    ])?.progress,
    "Open for entries",
  );
  assert.equal(dispatch(true, 3, pin, pick, [item])?.progress, "In review");
  assert.equal(
    dispatch(true, 3, pin, pick, [item, { ...item, status: "changes" }])
      ?.progress,
    "Revision requested",
  );
  assert.equal(
    dispatch(true, 3, pin, pick, [{ ...item, status: "rejected" }])?.progress,
    "Not accepted",
  );
});
test("The two rollers open in stages, flowers respond to dragging, and loss of access closes the map", () => {
  const k = workshop(),
    house = k.group(k.root);
  trailLodge(k, house);
  const scroll = trailScroll(k, house);
  k.finish();
  const camera = new T.OrthographicCamera(-2, 2, 3, -3, 0.1, 50);
  function frame(dt: number, still = false, near = true) {
    scroll.step(1, dt, still, near, camera, 390, 844);
  }
  scroll.set(dispatch(true, 3, pin, pick, []));
  frame(1);
  assert.ok(scroll.marker.visible);
  scroll.toggle();
  frame(320);
  assert.ok(scroll.paper.scale.y < 0.1);
  assert.equal(scroll.roll.visible, false);
  frame(500);
  assert.equal(scroll.paper.scale.y, 1);
  scroll.walk(1);
  frame(1, true);
  assert.ok(scroll.flowers.every((f) => f.visible));
  scroll.walk(-1);
  frame(1, true);
  assert.ok(scroll.flowers.every((f) => !f.visible));
  scroll.set(dispatch(true, 3, undefined, pin, []));
  assert.ok(scroll.opened);
  scroll.set(undefined);
  assert.ok(!scroll.scroll.visible && scroll.roll.visible);
  scroll.set(dispatch(true, 3, undefined, pick, []));
  scroll.toggle();
  frame(1, true);
  assert.ok(scroll.scroll.visible);
  frame(1, false, false);
  assert.ok(!scroll.opened && !scroll.scroll.visible);
  scroll.dispose();
  k.dispose();
});
