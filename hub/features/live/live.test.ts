import assert from "node:assert/strict";
import test from "node:test";
import { EventEmitter } from "node:events";
import {
  affectsPublicView,
  committedChange,
  currentRevision,
  subscribe,
} from "./server";

test("publish and restore invalidate public data, private operations stay silent", () => {
  for (const key of [
    "guide",
    "news",
    "themes",
    "pins",
    "gates",
    "groups",
    "wait",
    "extraLinks",
  ]) {
    for (const action of ["publish", "restore", "discard", "draft"]) {
      assert.equal(
        affectsPublicView("core", "configure", { key, action }),
        ["publish", "restore"].includes(action),
      );
    }
  }
  for (const op of [
    "lead",
    "profile",
    "shelf",
    "unsubscribe",
    "export",
    "codes",
  ])
    assert.equal(affectsPublicView("core", op, {}), false);
  assert.equal(
    affectsPublicView("core", "configure", { key: "goals", action: "publish" }),
    false,
  );
  assert.equal(
    affectsPublicView("events", "save", { published: false }),
    false,
  );
  assert.equal(affectsPublicView("events", "save", { published: true }), true);
  assert.equal(
    affectsPublicView("gallery", "campaign", { live: false }, true),
    true,
  );
  assert.equal(affectsPublicView("arena", "start", {}), true);
});
test("clients receive only revisions and detach on close", () => {
  function client() {
    const frames: string[] = [];
    const res = Object.assign(new EventEmitter(), {
      setHeader() {},
      flushHeaders() {},
      write(frame: string) {
        frames.push(frame);
        return true;
      },
    });
    subscribe(res as any);
    return { frames, close: () => res.emit("close") };
  }
  const a = client(),
    b = client();
  try {
    const old = currentRevision();
    assert.deepEqual(a.frames, ["retry: 2500\ndata: " + old + "\n\n"]);
    assert.deepEqual(a.frames, b.frames);
    b.close();
    committedChange();
    assert.notEqual(old, currentRevision());
    assert.match(currentRevision(), /^[0-9a-f-]{36}$/);
    assert.equal(a.frames[1], "data: " + currentRevision() + "\n\n");
    assert.equal(b.frames.length, 1);
  } finally {
    a.close();
    b.close();
  }
});
