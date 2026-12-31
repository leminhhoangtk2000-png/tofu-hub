import test from "node:test";
import assert from "node:assert/strict";
import { sandClock } from "../events/focus";
import { interior } from "./interiors";
test("Late arrivals share the same phase and short final rounds stop on schedule", () => {
  const start = 41000,
    minute = 60000,
    at = (minutes: number) =>
      sandClock(start, start + 36 * minute, start + minutes * minute);
  assert.equal(at(-1).phase, "ready");
  assert.equal(at(23).seconds, 120);
  assert.equal(at(25).phase, "rest");
  assert.equal(at(28).progress, 0.6);
  assert.deepEqual(at(33), {
    round: 2,
    phase: "focus",
    seconds: 180,
    progress: 0.5,
  });
  assert.equal(at(36).phase, "done");
});
test("Preview flips about its supports, transfers sand, stops and disposes on exit", () => {
  const room = interior(3, true, "Original");
  const play = (t: number, reduce = false) =>
    room.study(sandClock(0, 30000, t * 1000, true), t, reduce);
  try {
    play(-1);
    const desk = room.studyDesk;
    assert.equal(desk.lower.scale.y, 1);
    play(0);
    play(0.39);
    assert.ok(Math.abs(Math.cos(desk.axis.rotation.x)) < 0.01);
    play(12.5, true);
    assert.ok(desk.stream.visible);
    assert.ok(
      Math.abs(desk.lower.scale.y ** 3 + desk.upper.scale.y ** 3 - 1) < 0.0001,
    );
    play(25, true);
    assert.equal(desk.axis.rotation.x, Math.PI);
    assert.equal(desk.lower.scale.y, 1);
    play(30);
    assert.equal(desk.axis.rotation.x, Math.PI);
    assert.equal(desk.upper.scale.y, 1);
    assert.equal(desk.stream.visible, false);
    room.study(undefined, 31, false);
    assert.equal(desk.root.parent, null);
  } finally {
    room.dispose();
  }
});
test("Changing projector visibility never disposes a ticket still in use", () => {
  const room = interior(3, true, "Original");
  let disposed = 0;
  const original = room.counter.dispose;
  room.counter.dispose = () => {
    disposed++;
    original();
  };
  room.projectFilm(undefined, 1, true);
  room.projectFilm(false, 2, true);
  room.projectFilm(undefined, 3, true);
  assert.equal(disposed, 0);
  room.dispose();
  assert.equal(disposed, 1);
});

test("Only the end of the round poses both companions for the camera", () => {
  const room = interior(3, false, "Original");
  try {
    room.study(sandClock(0, 30000, 24500, true), 24.5, false);
    const { friends, machine } = room.studyDesk;
    assert.ok(friends.every((f) => f.pet.actor.userData.mood === "idle"));
    room.study(sandClock(0, 30000, 30000, true), 30, true);
    assert.ok(friends.every((f) => f.pet.actor.userData.mood === "happy"));
    assert.ok(
      friends[0].pet.actor.rotation.z * friends[1].pet.actor.rotation.z < 0,
    );
    assert.equal(machine.print.visible, false);
    machine.print.visible = true;
    room.study(sandClock(0, 30000, 30001, true), 31, true, true, true);
    assert.equal(machine.print.scale.x, 1);
    room.study(sandClock(31000, 61000, 31000, true), 31, true);
    assert.equal(machine.print.visible, false);
    assert.ok(friends.every((f) => f.pet.actor.rotation.z === 0));
  } finally {
    room.dispose();
  }
});

test("Studio failure restores the room, lens and current render target for a retry", async () => {
  const T = await import("three");
  const room = interior(3, false, "Original");
  try {
    const clock = sandClock(0, 30000, 30000, true);
    room.study(clock, 31, true, true, false, [1, 2]);
    const { root, machine, friends } = room.studyDesk;
    assert.deepEqual(
      friends.map((f) => f.pet.actor.userData.mood),
      ["sing", "sleep"],
    );
    const parent = root.parent!,
      slot = parent.children.indexOf(root);
    const live = new T.WebGLRenderTarget(2, 2);
    let active = live,
      failures = 0;
    const renderer = {
      getRenderTarget: () => active,
      setRenderTarget: (value: typeof live) => (active = value),
      render: () => {
        throw Error("GPU unavailable");
      },
    };
    for (let i = 0; i < 2; i++) {
      machine.shoot(
        renderer as unknown as import("three").WebGLRenderer,
        32 + i,
        true,
        (png) => {
          assert.equal(png, "");
          failures++;
        },
      );
      assert.equal(active, live);
      assert.ok(machine.body.visible && !machine.print.visible);
      assert.equal(root.parent, parent);
      assert.equal(parent.children[slot], root);
    }
    assert.equal(failures, 2);
    live.dispose();
  } finally {
    room.dispose();
  }
});
