import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { projector } from "./projector";

function setup() {
  const parent = new T.Group();
  parent.rotation.y = 0.2;
  parent.position.set(3, 0.6, 1);
  const booth = projector(parent);
  const frame = (
    t: number,
    playing = false,
    still = false,
    ready = true,
    pending = false,
  ) => {
    booth.update(playing, t, still, ready, pending);
    parent.updateMatrixWorld(true);
  };
  frame(0);
  const ray = (x: number, y: number) => {
    const start = booth.casework.localToWorld(new T.Vector3(x, y, 5));
    const aim = booth.casework.localToWorld(new T.Vector3(x, y, 1));
    return new T.Raycaster(start, aim.sub(start).normalize());
  };
  return {
    parent,
    booth,
    frame,
    ticket: ray(1.7, 0.481),
    slot: ray(0, 0.366),
    miss: ray(-0.83, 1.6),
  };
}
test("Ticket follows the hand, a missed slot or interrupted gesture returns it without admission", () => {
  const { booth: b, frame, ticket, slot, miss } = setup();
  try {
    const home = b.ticket.position.clone();
    assert.equal(b.begin(slot), false);
    assert.ok(b.begin(ticket));
    assert.equal(b.pull(miss), false);
    frame(0.1);
    assert.ok(b.ticket.position.distanceTo(home) > 1);
    assert.equal(b.release(miss, false), false);
    frame(0.5);
    assert.ok(b.ticket.position.distanceTo(home) < 0.0001);
    assert.ok(b.begin(ticket) && b.pull(slot));
    frame(0.6);
    assert.ok(b.atSlot && !b.beam.visible);
    b.cancel();
    assert.equal(b.release(slot, true), false);
    frame(1);
    assert.ok(b.begin(ticket));
    frame(1.1, false, false, false);
    assert.ok(!b.held && !b.ticket.visible && !b.beam.visible);
    assert.equal(b.release(slot, true), false);
  } finally {
    b.dispose();
  }
});
test("Pending, failed and confirmed admissions keep separate reel and ticket states", () => {
  const { booth: b, frame, ticket, slot, parent } = setup();
  try {
    const home = b.ticket.position.clone();
    assert.ok(b.begin(ticket) && b.release(slot, false));
    frame(0.2, false, false, true, true);
    assert.ok(!b.begin(ticket) && !b.beam.visible && b.ticket.visible);
    frame(0.7);
    frame(1.1);
    assert.ok(b.ticket.position.distanceTo(home) < 0.0001);
    assert.ok(b.begin(ticket) && b.release(ticket, true));
    assert.equal(b.release(ticket, true), false);
    frame(1.2, true);
    frame(1.98, true);
    assert.ok(
      !b.ticket.visible && b.light.rays.visible && b.beam.visible && b.zoom > 0,
    );
    assert.ok(b.reels[0].rotation.z === -b.reels[1].rotation.z);
    frame(2, true, true);
    assert.ok(!b.light.rays.visible && b.zoom === 0);
  } finally {
    b.dispose();
  }
  assert.equal(parent.children.length, 0);
});
test("Boba tosses popcorn independently of the ticket and respects reduced motion", () => {
  const { booth: b, frame } = setup();
  try {
    b.pop();
    frame(0.3);
    assert.ok(b.set.kernels.every((p) => p.visible));
    assert.ok(b.ticket.visible && !b.beam.visible);
    frame(0.32, false, true);
    assert.ok(b.set.kernels.every((p) => !p.visible));
  } finally {
    b.dispose();
  }
});
