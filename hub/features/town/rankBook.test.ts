import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { refereeBook, rowAt } from "./rankBook";
import {
  rankPage,
  podiumSeat,
  sampleRanks,
  type RankBook,
} from "../arena/rankBook";
const all = sampleRanks(true);
test("book preserves ties across leaves and chooses a nearby podium even for identical names", () => {
  const rows = all.map((r) => ({ ...r, name: "Tofu" }));
  assert.equal(rankPage(rows, 0).rows[9].rank, 9);
  assert.equal(rankPage(rows, 1).rows[0].rank, 9);
  assert.equal(rankPage(rows, 99).rows.length, 2);
  assert.equal(rankPage([], 8).page, 0);
  for (let i = 0; i < rows.length; i++) {
    const [first, sel] = podiumSeat(rows.length, i);
    assert.equal(rows.slice(first, first + 3)[sel], rows[i]);
  }
  assert.ok(all.every((r) => !r.mine && r.count === 3 * r.wins + r.draws));
  assert.ok(all.slice(3).every((r) => !r.replay));
  assert.equal(sampleRanks(false).length, 3);
});
test("front paper remains visible in both directions and after interrupted curls", () => {
  const parent = new T.Group(),
    book = refereeBook(parent);
  let page = 0,
    chosen = -1,
    found = false;
  const data = (): RankBook => ({
    ...rankPage(all, page),
    title: "League",
    subtitle: "Chess",
    stamp: "sample",
    weekly: true,
    mine: 11,
    changed: false,
    turn: (dir) => {
      page += dir;
    },
    locate: () => {
      found = true;
    },
    choose: (i) => {
      chosen = i;
    },
  });
  const frame = (t: number, still = false) => {
    book.update(data(), t, still);
    parent.updateMatrixWorld(true);
  };
  const ray = (x: number, y: number) => {
    const a = book.root.localToWorld(new T.Vector3(x, y, 5)),
      b = book.root.localToWorld(new T.Vector3(x, y, 0));
    return new T.Raycaster(a, b.sub(a).normalize());
  };
  frame(0);
  frame(0.51);
  const first = book.paper;
  book.release(data(), ray(0, 0), -91, 4);
  frame(1);
  frame(1.23);
  assert.notEqual(book.paper, first);
  assert.ok(first.visible && book.paper.visible);
  assert.ok(first.geometry.attributes.position.getZ(36) > 1);
  frame(1.6);
  assert.ok(!first.visible && book.paper.visible && book.marker.visible);
  book.release(data(), ray(0, 2.25 - (291.5 + 95) / 300), 0, 0);
  assert.equal(chosen, 1);
  book.release(data(), ray(0, 0), 96, 4);
  frame(2);
  frame(2.18);
  frame(2.6);
  assert.ok(book.paper === first && first.visible);
  assert.equal(first.geometry.attributes.position.getZ(36), Math.fround(0.014));
  book.begin(ray(2.117, 1.44));
  book.drag(80);
  frame(2.7);
  assert.ok(book.ribbon.position.y < 1);
  book.release(data(), ray(2, 0.5), 0, 80);
  assert.equal(found, true);
  page = 1;
  frame(3);
  page = 0;
  frame(3.1);
  page = 1;
  frame(3.2, true);
  assert.ok(book.paper.visible);
  assert.equal(rowAt(0.98), -1);
  assert.equal(rowAt(0.02), -1);
  book.dispose();
  assert.equal(parent.children.length, 0);
});
