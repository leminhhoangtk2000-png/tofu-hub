import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";
import { recordLayout } from "./gramophone";
import { sleevePages, type RecordFeed } from "../events/sleeve";
const sample = {
  id: "past",
  title: "Pioneer meetup",
  sample: true,
  start: 0,
  end: 15,
  capacity: 0,
  going: 1,
  description: "Original announcement",
  place: "Town",
  mine: { checked: true },
};
const pages = sleevePages(sample, String);
const record: RecordFeed = {
  kind: "record",
  id: sample.id,
  title: sample.title,
  sample: true,
  date: "Tuesday",
  page: 0,
  pages,
  select() {
    throw Error("camera change must not affect the reader");
  },
};

test("Record pages separate public recap, original announcement and personal attendance", () => {
  assert.ok(pages[0].lines.join(" ").includes("No recap published."));
  assert.ok(
    pages
      .flatMap((p) => p.lines)
      .join(" ")
      .includes("Awaiting host review"),
  );
  assert.equal(pages.at(-1)?.heading, "Original invitation");
  const recap = "Ngày vui ở Town. ".repeat(77);
  const published = sleevePages({ ...sample, recap, mine: undefined }, String);
  assert.equal(published[0].heading, "Host recap");
  assert.ok(published.every((p) => p.lines.length <= 6));
  const lines = published
    .filter((p) => p.heading === "Host recap")
    .flatMap((p) => p.lines);
  assert.equal(lines.join("").replaceAll(" ", ""), recap.replaceAll(" ", ""));
  assert.ok(
    !published
      .flatMap((p) => p.lines)
      .join(" ")
      .includes("Checked in"),
  );
});
test("Tonearm follows placement, keeps moving across page turns and parks before record rises", () => {
  const room = interior(3, false, "Original");
  try {
    const g = room.records!;
    g.update(record, 0, false);
    const idle = g.arm.rotation.y;
    const open = { ...record, page: 1 };
    for (let i = 1; i <= 5; i++) g.update(open, i * 0.1, false);
    assert.equal(g.arm.rotation.y, idle);
    for (let i = 6; i <= 10; i++) g.update(open, i * 0.1, false);
    assert.ok(g.arm.rotation.y < 0 && g.disc.rotation.x === 0);
    const before = g.disc.rotation.y;
    g.update({ ...open, page: 2 }, 1.1, false);
    assert.ok(g.disc.rotation.y > before);
    g.update(record, 1.2, false);
    g.update(record, 1.3, false);
    assert.equal(g.arm.rotation.y, idle);
    assert.ok(g.disc.rotation.x > 0);
    g.update(null, 2, false);
    assert.equal(g.sleeve.visible, false);
  } finally {
    room.dispose();
  }
});
test("Reduced motion, interrupted drag and new event give independent disc poses", () => {
  const room = interior(3, true, "Original");
  try {
    const g = room.records!;
    g.update(record, 0, false);
    const start = g.disc.position.clone();
    g.drag(0.54);
    g.update(record, 0.1, false);
    assert.ok(g.disc.position.y < start.y);
    g.drag(0);
    g.update(record, 0.2, false);
    assert.deepEqual(g.disc.position, start);
    g.update({ ...record, page: 1 }, 0.3, true);
    const rest = g.disc.rotation.y;
    g.update({ ...record, page: 1 }, 2, true);
    assert.equal(g.disc.rotation.y, rest);
    assert.equal(g.disc.rotation.x, 0);
    g.update({ ...record, id: "other" }, 3, false);
    assert.deepEqual(g.disc.position, start);
  } finally {
    room.dispose();
  }
});
test("Sleeve projection and picking remain aligned in landscape, portrait and square", () => {
  const room = interior(3, true, "Original");
  try {
    const g = room.records!;
    g.update(record, 0, true);
    for (const [w, h] of [
      [940, 650],
      [740, 360],
      [390, 844],
      [700, 700],
    ]) {
      const { size, x, y } = recordLayout(w, h);
      assert.ok(
        Math.abs(x) + size * 0.54 < w / 2 && Math.abs(y) + size * 0.54 < h / 2,
      );
      const cam = new T.OrthographicCamera(
        -3,
        3,
        (3 * h) / w,
        (-3 * h) / w,
        0.1,
        100,
      );
      cam.position.set(1, 5, 18);
      cam.lookAt(1, 2, 1);
      cam.updateMatrixWorld();
      g.present(cam, w, h, 0, true);
      room.root.updateMatrixWorld(true);
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2((x * 2) / w, (y * 2) / h), cam);
      assert.equal(g.hit(ray), "sleeve");
    }
  } finally {
    room.dispose();
  }
});
