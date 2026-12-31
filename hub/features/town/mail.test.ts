import test from "node:test";
import assert from "node:assert/strict";
import { letters } from "./mail";
import { interior } from "./interiors";
test("Mailbox only uses current member receipts, active tickets and finished competitive results", () => {
  const e = { id: "a", mine: true, title: "My entry", status: "pending" };
  const t = { ...e, id: "t", published: true, start: 20, end: 30 };
  const m = {
    id: "m",
    pair: [
      { name: "A", mine: true },
      { name: "B", mine: false },
    ],
    game: "Chess",
    mode: "cup",
    live: false,
    winner: 0,
    at: 4,
  };
  const data = {
    me: { id: "self" },
    flags: { gallery: true, events: true, arena: true },
    gallery: {
      entries: [e, { ...e, id: "b", status: "changes" }, { ...e, mine: false }],
    },
    events: { items: [t, { ...t, end: 8 }, { ...t, mine: false }] },
    arena: {
      matches: [
        m,
        { ...m, live: true },
        { ...m, mode: "practice" },
        { ...m, winner: -2 },
      ],
    },
  };
  assert.deepEqual(
    letters(data, 10).map((x) => x.id),
    ["b", "a", "t", "m"],
  );
  assert.deepEqual(letters({ ...data, me: null }, 10), []);
  assert.deepEqual(letters({ ...data, flags: { events: true } }, 30), []);
});
test("Empty mail hides envelopes and changing the seal lifts just that letter", () => {
  const room = interior(0, true, "Frost");
  try {
    const post = room.post;
    post.update(true, "a", 2, 1, true);
    assert.deepEqual(
      post.folders.map((x) => x.position.y > 1),
      [false, false, true, false],
    );
    post.update(true, "", 1, 2, false);
    assert.ok(post.folders.every((x) => !x.visible));
  } finally {
    room.dispose();
  }
});
test("Only an author's returned quest letter leads straight to the revision desk", () => {
  const e = {
    id: "post",
    mine: true,
    title: "Dawn",
    campaign: "spring",
    status: "changes",
  };
  const list = letters(
    {
      me: { id: "me" },
      flags: { gallery: true },
      gallery: {
        entries: [
          e,
          { ...e, mine: false },
          { ...e, id: "other", status: "rejected" },
        ],
      },
    },
    1,
  );
  assert.deepEqual(
    list.map((x) => [x.page, x.id, x.label]),
    [
      ["challenges", "revise/post", "Revision requested"],
      ["gallery", "other", "Rejected"],
    ],
  );
});
test("Album turns on a hinge, follows the equipped shell and clears both prints on exit", () => {
  const room = interior(0, true, "Frost");
  try {
    const a = room.scrapbook;
    const spread = {
      kind: "album" as const,
      key: "page",
      images: ["a", "b"],
      index: 0,
    };
    a.update(spread, 1, false);
    assert.equal(a.pet.actor.userData.shell, "Frost");
    assert.ok(a.book.visible && a.stand.visible && !a.hinge.visible);
    const next = { ...spread, index: 1, key: "next", images: ["c", ""] };
    a.update(next, 2, false);
    a.update(next, 2.26, false);
    assert.ok(
      a.hinge.visible && a.hinge.rotation.y < -1 && a.hinge.rotation.y > -2,
    );
    assert.deepEqual(
      a.sides.map((x) => x.src),
      ["c", ""],
    );
    a.update(spread, 3, true);
    assert.ok(!a.hinge.visible);
    a.update(null, 4, false);
    assert.ok(!a.book.visible && !a.stand.visible);
    assert.deepEqual(
      a.sides.map((x) => x.src),
      ["", ""],
    );
  } finally {
    room.dispose();
  }
});
