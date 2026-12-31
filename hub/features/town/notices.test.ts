import test from "node:test";
import assert from "node:assert/strict";
import { noticeList, lineSlots } from "./notices";
import { interior } from "./interiors";
import type { Campaign } from "../gallery/types";
test("The cord sorts letters, open posters and results without using vote totals", () => {
  const q = {
    id: "a",
    title: "My town",
    cover: "",
    starts: 1,
    ends: 20,
    voteFrom: 3,
    voteUntil: 22,
    live: true,
    mode: "daily",
  } as Campaign;
  const cards = noticeList(
    [
      { ...q, id: "r", resultsAt: 4 },
      q,
      { ...q, id: "f", starts: 16, voteFrom: 16 },
      { ...q, id: "d", live: false },
    ],
    10,
  );
  assert.deepEqual(
    cards.map((c) => [c.id, c.type, c.stage]),
    [
      ["f", "letter", "Upcoming"],
      ["a", "poster", "Enter + vote"],
      ["r", "print", "Results"],
    ],
  );
  assert.equal(noticeList([q], 21)[0].stage, "Voting");
  assert.equal(noticeList([q], 22)[0].stage, "Under review");
  assert.deepEqual(lineSlots(1, 0), [-1, 0, -1]);
  assert.deepEqual(lineSlots(2, 1), [0, 1, -1]);
  assert.deepEqual(lineSlots(4, 0), [3, 0, 1]);
  const room = interior(1, true, "Frost");
  try {
    const n = room.notices;
    const d = { kind: "line" as const, items: cards, pick: 1 };
    n.update(d, 0, true);
    assert.ok(
      n.cards[0].flap.visible &&
        n.cards[1].knot.visible &&
        n.cards[2].badge.visible,
    );
    n.update({ ...d, pinned: "a" }, 0.5, true);
    assert.deepEqual(
      n.cards.map((c) => c.ribbon.visible),
      [false, true, false],
    );
    n.update({ ...d, pick: 2, pinned: "a" }, 1, false);
    assert.ok(n.cards[0].ribbon.visible && !n.cards[1].ribbon.visible);
    assert.ok(n.cards[1].holder.position.x > 0);
    n.update({ ...d, pick: 2 }, 2, true);
    assert.equal(n.cards[1].holder.position.x, 0);
    n.update(null, 3, true);
    assert.ok(!n.root.visible && n.cards.every((c) => !c.key));
  } finally {
    room.dispose();
  }
});
