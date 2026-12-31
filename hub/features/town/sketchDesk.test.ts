import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { sketchDesk } from "./sketchDesk";
import { resumeSketch, sketch, type JamFeed } from "../events/sketch";
function drawing(lines = []) {
  const context = new Proxy({}, { get: () => () => {} });
  return sketch(
    { getContext: () => context } as unknown as HTMLCanvasElement,
    () => {},
    lines,
  );
}
test("Sketch Jam retains strokes per event, undoes a stamp and ends a released stroke", () => {
  const cache = new Map(),
    lines = resumeSketch(cache, "rain");
  const pad = drawing(lines);
  pad.begin(2, { x: 4, y: 4 });
  pad.move({ x: 100, y: 100 });
  pad.end();
  pad.move({ x: 320, y: 320 });
  pad.stencil(1);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].points.length, 2);
  assert.equal(resumeSketch(cache, "night").length, 0);
  const returned = drawing(resumeSketch(cache, "rain"));
  returned.undo();
  assert.equal(lines.length, 1);
  assert.equal(lines[0].ink, 2);
});
test("Hinge slides open, rays map to the sheet, portrait moves pencils above the page and disposal detaches the desk", () => {
  const parent = new T.Group(),
    d = sketchDesk(parent);
  const feed: JamFeed = {
    kind: "jam",
    open: true,
    ink: 2,
    pad: drawing(),
    pick() {},
    unlock() {},
  };
  try {
    d.update(feed, 1, false);
    assert.ok(Math.abs(d.lid.rotation.x) < 0.01);
    d.update(feed, 2, false);
    assert.ok(d.lid.rotation.x < -1.5 && d.tin.position.x < -2);
    parent.updateMatrixWorld();
    const center = d.page.getWorldPosition(new T.Vector3());
    const pos = d.point(
      new T.Raycaster(
        center.add(new T.Vector3(0, 4, 0)),
        new T.Vector3(0, -1, 0),
      ),
    );
    assert.ok(Math.abs(pos.x - 512) < 0.01 && Math.abs(pos.y - 512) < 0.01);
    d.update(feed, 3, true, true);
    assert.ok(
      d.tin.position.z < -2 && d.pens[2].position.y > d.pens[0].position.y,
    );
  } finally {
    d.dispose();
  }
  assert.equal(parent.children.length, 0);
});
test("The active pencil follows paper coordinates and returns to the tin on release", () => {
  const desk = sketchDesk(new T.Group()),
    pad = drawing();
  const feed: JamFeed = {
    kind: "jam",
    pad,
    ink: 3,
    open: true,
    pick() {},
    unlock() {},
  };
  try {
    pad.begin(3, { x: 256, y: 128 });
    pad.move({ x: 768, y: 896 });
    desk.update(feed, 1, true);
    assert.deepEqual(desk.tips[3].position.toArray(), [1, 1.48, 1.5]);
    assert.equal(desk.pens[3].visible, false);
    assert.equal(desk.tips.filter((t) => t.visible).length, 1);
    pad.end();
    desk.update(feed, 2, true);
    assert.ok(
      desk.pens.every((t) => t.visible) && desk.tips.every((t) => !t.visible),
    );
  } finally {
    desk.dispose();
  }
});
test("Shell fitting shares the original paper, handles capture loss and leaves the drawing editable", () => {
  const desk = sketchDesk(new T.Group()),
    pad = drawing();
  pad.stencil(0);
  const feed: JamFeed = {
    kind: "jam",
    pad,
    ink: 0,
    open: true,
    pick() {},
    unlock() {},
    fitting: { model: 0, turns: 0 },
  };
  try {
    desk.update(feed, 1, true);
    const fit = desk.fitting,
      revision = pad.version;
    let mapped = 0;
    fit.root.traverse((o) => {
      if (o instanceof T.Mesh && o.material.map?.image === pad.canvas) mapped++;
    });
    assert.equal(mapped, 3);
    fit.begin(1, 10, 10);
    fit.move(2, 90, 320);
    fit.cancel(1);
    fit.move(1, 90, 320);
    desk.update(feed, 1, true);
    assert.equal(fit.disc.rotation.y, Math.PI);
    fit.begin(2, 10, 10);
    fit.move(2, 90, 320);
    fit.release(2, 90, 10);
    feed.fitting.model = 2;
    desk.update(feed, 1, true);
    assert.equal(fit.disc.rotation.y, 1.5 * Math.PI);
    assert.deepEqual(
      fit.pets.map((p) => p.actor.visible),
      [false, false, true],
    );
    assert.equal(pad.version, revision);
    feed.fitting = undefined;
    desk.update(feed, 1, true);
    assert.equal(fit.root.parent, null);
    assert.ok(desk.page.parent.visible);
    pad.undo();
    assert.ok(pad.version > revision);
  } finally {
    desk.dispose();
  }
});
