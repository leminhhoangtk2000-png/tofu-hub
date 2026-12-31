import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";

function fixture() {
  const room = interior(2, true, "Original"),
    tools = room.curator!;
  const camera = new T.OrthographicCamera(-1.95, 1.95, 4, -4, 24.4, 100);
  camera.position.set(1.1, 3, 25);
  camera.rotation.y = 0.24;
  camera.updateMatrixWorld();
  const listeners = new Map<string, (e: unknown) => void>();
  let fitted = false,
    closed = true;
  const button = {
    ownerDocument: { defaultView: null },
    getBoundingClientRect: () => ({
      left: 112,
      top: 70,
      width: 40,
      height: 40,
      bottom: 110,
    }),
    closest: (s: string): object | null =>
      s.startsWith("details") ? null : button,
    matches: () => false,
  };
  const album = { ...button, closest: () => (closed ? {} : null) };
  const knob = tools.slots.find((s) => s.shaft && s.direction === 1)!;
  const host = {
    setAttribute: () => {
      fitted = true;
    },
    removeAttribute: () => {
      fitted = false;
    },
    addEventListener: (event: string, cb: (e: unknown) => void) =>
      listeners.set(event, cb),
    removeEventListener: (event: string) => listeners.delete(event),
    querySelector: (sel: string) =>
      sel === knob.selector
        ? button
        : sel === "[data-note-album]"
          ? album
          : null,
  } as unknown as HTMLElement;
  const canvas = {
    getBoundingClientRect: () => ({
      left: 10,
      top: 8,
      width: 390,
      height: 800,
    }),
  } as HTMLCanvasElement;
  tools.mount(host, canvas);
  return {
    room,
    tools,
    knob,
    button,
    host,
    canvas,
    camera,
    listeners,
    fitted: () => fitted,
    open: () => {
      closed = false;
    },
  };
}

test("Collection dial tracks its button across near-plane and camera changes", () => {
  const { room, tools, camera, knob } = fixture();
  try {
    for (const [near, span] of [
      [24.4, 3.9],
      [0.1, 8.6],
    ]) {
      camera.near = near;
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = (span * 400) / 390;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      tools.update(camera, 390, 1, false);
      const p = knob.node.getWorldPosition(new T.Vector3()).project(camera);
      assert.ok(Math.abs((1 + p.x) * 195 - 122) < 0.001);
      assert.ok(Math.abs((1 - p.y) * 400 - 82) < 0.001);
      assert.ok(p.z > -1 && p.z < 1);
      assert.ok(knob.node.visible && tools.rig.visible);
    }
  } finally {
    room.dispose();
  }
});

test("A short click rotates the selected wheel and reduced motion settles it immediately", () => {
  const { room, tools, camera, knob, button, listeners } = fixture();
  try {
    tools.update(camera, 390, 1, false);
    listeners.get("click")!({ target: button });
    tools.update(camera, 390, 1.1, false);
    assert.ok(knob.spin > 0 && knob.spin < 1 && knob.shaft!.rotation.z < 0);
    assert.ok(tools.slots.filter((s) => s !== knob).every((s) => s.spin === 1));
    tools.update(camera, 390, 1.11, true);
    assert.equal(knob.spin, 1);
    assert.equal(knob.hover, 0);
  } finally {
    room.dispose();
  }
});

test("Closed artist notes leave no floating album key and leaving the scene restores native controls", () => {
  const { room, tools, open, host, canvas, listeners, fitted } = fixture();
  try {
    const key = tools.slots.find((s) => s.selector === "[data-note-album]")!;
    assert.ok(!key.node.visible && fitted());
    open();
    listeners.get("scroll")!({});
    tools.mount(host, canvas);
    assert.ok(key.node.visible);
    tools.mount(null, canvas);
    assert.ok(!key.node.visible && !fitted() && !tools.rig.visible);
    assert.equal(listeners.size, 0);
  } finally {
    room.dispose();
  }
});
