import test from "node:test";
import assert from "node:assert/strict";
import { inspectEntry, postLink } from "./inspection";
test("Quest pages return a correction address and preserve a previous attachment", () => {
  const f = new FormData();
  const q = {
    needsImage: true,
    needsUrl: true,
    needsCaption: true,
    platforms: ["Instagram"],
  };
  assert.deepEqual(
    inspectEntry(f, q).map((x) => x.page),
    [0, 0, 1, 2, 2, 3],
  );
  for (const [key, value] of Object.entries({
    title: "Lamp",
    category: "Desk",
    url: "https://instagram.com/p/abc",
    caption: "Desk light",
    consent: "on",
  }))
    f.set(key, value);
  assert.deepEqual(inspectEntry(f, q, true), []);
  assert.equal(inspectEntry(f, q)[0].field, "image");
  f.set("image", new Blob(["x"], { type: "image/gif" }), "x.gif");
  assert.equal(inspectEntry(f, q, true)[0].field, "image");
  f.set("image", new Blob(["x"], { type: "image/png" }), "x.png");
  assert.deepEqual(inspectEntry(f, q), []);
});
test("Post links respect allowed platforms and require a path", () => {
  assert.ok(postLink("https://www.instagram.com/p/abc", ["Instagram"]));
  for (const url of [
    "https://instagram.com/",
    "https://x.com/status/1",
    "http://instagram.com/p/1",
    "https://notinstagram.com/p/1",
  ])
    assert.ok(!postLink(url, ["Instagram"]));
});

import { survivingPrint } from "./inspection";
test("A vacant hook follows the old tour even after reordering, simultaneous removals and an empty room", () => {
  const previous = ["1", "2", "3", "4", "5"];
  assert.equal(survivingPrint(previous, "2", ["5", "4", "1"]), "4");
  assert.equal(survivingPrint(previous, "5", ["1", "3", "2"]), "3");
  assert.equal(survivingPrint(previous, "5", ["new"]), "new");
  assert.equal(survivingPrint([], "bad", []), "");
});
