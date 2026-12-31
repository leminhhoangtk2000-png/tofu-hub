import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { noticeList } from "./notices";
import { interior } from "./interiors";
import type { Campaign } from "../gallery/types";
import { questFraming } from "./questRoll";

const q = {
  id: "q",
  live: true,
  starts: 100,
  ends: 200,
  voteFrom: 210,
  voteUntil: 300,
  mode: "daily",
  kind: "creative",
  needsImage: true,
  title: "Desk",
  cover: "",
} as Campaign;
const item = (t: number, c = q) => noticeList([c], t)[0].kit!;
test("The kit follows entry requirements and the public clock", () => {
  assert.deepEqual(
    [90, 150, 205, 230, 304].map((t) => item(t).tool),
    ["letter", "camera", "clock", "ballot", "clock"],
  );
  assert.deepEqual(item(150).lines, ["Title", "Image", "Display permission"]);
  assert.equal(item(310, { ...q, resultsAt: 305 }).tool, "cup");
  const social = item(150, {
    ...q,
    kind: "social",
    needsImage: false,
    needsUrl: true,
    needsCaption: true,
    discord: true,
  });
  assert.equal(social.tool, "plane");
  assert.deepEqual(social.lines, [
    "Title + caption",
    "Post link",
    "Discord member",
    "Display permission",
  ]);
});
test("Grab the brass ring, snap back on a short pull, open and wind back up", () => {
  const room = interior(1, true, "Frost");
  try {
    const n = room.notices,
      r = n.roll;
    const d = { kind: "line" as const, items: noticeList([q], 150), pick: 0 };
    const ray = (g: T.Group, y = 0) => {
      room.root.updateMatrixWorld(true);
      return new T.Raycaster(
        g.localToWorld(new T.Vector3(0, y, 0)).add(new T.Vector3(0, 0, 2)),
        new T.Vector3(0, 0, -1),
      );
    };
    n.update(d, 1, false);
    const pull = ray(r.handle, -0.07);
    assert.equal(r.hit(pull), "pull");
    r.begin(pull, 0);
    r.drag(16, 200);
    assert.equal(r.release(1.1, false), false);
    n.update(d, 1.7, false);
    assert.equal(r.amount, 0);
    r.begin(pull, 0);
    r.drag(95, 200);
    assert.ok(r.release(2, false));
    const open = { ...d, expanded: true };
    n.update(open, 2, false);
    n.update(open, 2.7, false);
    assert.equal(r.amount, 1);
    assert.equal(r.hit(ray(r.display)), "toy");
    n.update({ ...open, play: 1 }, 3, false);
    n.update({ ...open, play: 1 }, 3.63, false);
    assert.ok(r.toy.photo.position.x > 0.5 && r.toy.lens.position.z > 0.25);
    r.begin(ray(r.handle, -0.07), 200);
    r.drag(10, 200);
    r.cancel(4);
    n.update(open, 4.6, false);
    assert.equal(r.amount, 1);
    r.begin(ray(r.handle, -0.07), 200);
    r.drag(10, 200);
    assert.ok(r.release(5, false));
    n.update(d, 5, true);
    assert.equal(r.amount, 0);
    n.update(null, 6, true);
    assert.equal(r.hit(pull), undefined);
  } finally {
    room.dispose();
  }
});
test("Each stage has one toy and a static alternate pose for reduced motion", () => {
  const room = interior(1, true, "Frost");
  try {
    const r = room.notices.roll;
    for (const info of [
      item(150),
      item(90),
      item(150, { ...q, kind: "social" }),
      item(230),
      item(304),
      item(310, { ...q, resultsAt: 305 }),
    ]) {
      const render = () => r.update(info.tool, info, true, 1, true);
      render();
      assert.deepEqual(
        Object.entries(r.toy.models)
          .filter(([, m]) => m.visible)
          .map(([key]) => key),
        [info.tool],
      );
      r.play(1);
      render();
      assert.ok(r.toy.photo.position.x > 0.5);
      r.play(1);
      render();
      assert.ok(r.toy.photo.position.x < 0.001);
    }
    r.update("empty", undefined, true, 2, true);
    assert.equal(r.amount, 0);
    assert.ok(!r.root.visible);
  } finally {
    room.dispose();
  }
});
test("Pickup starts at the current lens on both portrait and landscape", () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [960, 660],
  ]) {
    const frame = (u: number) => questFraming(w, h, u);
    assert.ok(
      frame(0).width > frame(0.5).width && frame(0.5).width > frame(1).width,
    );
    assert.ok((frame(1).width * h) / w >= 2.83);
  }
});

test("Quest signs follow gallery access, selected poster, kit and empty board", () => {
  const room = interior(1, true, "Frost");
  try {
    const n = room.notices,
      signs = n.signs;
    const ray = (node: T.Group) => {
      room.root.updateMatrixWorld(true);
      return new T.Raycaster(
        node.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0, 3)),
        new T.Vector3(0, 0, -1),
      );
    };
    const line = {
      kind: "line" as const,
      gallery: true,
      items: noticeList([q, { ...q, id: "b" }], 150),
      pick: 1,
    };
    n.update(line, 1, true);
    const gallery = ray(signs.gallery);
    assert.equal(signs.hit(gallery), "gallery");
    assert.equal(signs.hit(ray(signs.read)), "read");
    assert.equal(n.roll.hit(ray(signs.tag)), "pull");
    n.update({ ...line, gallery: false }, 2, true);
    assert.equal(signs.hit(gallery), undefined);
    assert.equal(signs.hit(ray(signs.read)), "read");
    n.update({ ...line, expanded: true }, 3, true);
    assert.equal(signs.hit(gallery), "gallery");
    assert.equal(signs.hit(ray(signs.read)), "read");
    assert.equal(n.roll.hit(ray(signs.tag)), "pull");
    n.update(null, 4, true);
    assert.ok(!signs.root.visible && !signs.tag.visible);
  } finally {
    room.dispose();
  }
});
