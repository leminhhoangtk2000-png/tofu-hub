import { signals, activeRibbon } from "./signals";
import { village } from "./model";
import type { Campaign } from "../gallery/types";
import assert from "node:assert/strict";
import test from "node:test";
const now = 1000000000;
const quest = {
  id: "desk",
  live: true,
  starts: now - 100,
  ends: now + 100,
} as Campaign;
const work = {
  id: "art",
  created: now - 1,
  image: "work",
  status: "published",
  showGallery: true,
};
const event = { id: "stage", start: now - 1, end: now + 1, published: true };
const match = { id: "cup", live: true, mode: "cup", at: now - 1 };
const town = {
  campaigns: [quest],
  pictures: [work],
  matches: [match],
  events: [event],
};
test("At most two signals, live before closing before recent. Disabled rooms do not compete", () => {
  assert.deepEqual(
    signals(town, () => true, now).map((s) => s.site),
    [3, 4],
  );
  assert.deepEqual(
    signals(town, (i) => i !== 4, now).map((s) => s.site),
    [3, 1],
  );
  assert.deepEqual(
    signals(town, (i) => i < 3, now).map((s) => s.site),
    [1, 2],
  );
  assert.deepEqual(
    signals(town, () => false, now),
    [],
  );
});
test("No activity from cancelled events, future or practice matches, restricted art or completed quests", () => {
  assert.deepEqual(
    signals(
      {
        ...town,
        events: [{ ...event, cancelled: true }],
        matches: [
          { ...match, mode: "practice" },
          { ...match, at: now + 1 },
        ],
        pictures: [
          { ...work, town: false },
          { ...work, status: "pending" },
          { ...work, sample: true },
        ],
        campaigns: [{ ...quest, resultsAt: now }],
      },
      () => true,
      now,
    ),
    [],
  );
});
test("Ribbon stops on account change, withdrawal, expiry and disabled access", () => {
  const saved = { owner: "u", id: "desk" };
  assert.equal(activeRibbon(saved, "u", [quest], now, true), quest);
  assert.equal(activeRibbon(saved, "other", [quest], now, true), undefined);
  assert.equal(activeRibbon(saved, "u", [], now, true), undefined);
  assert.equal(activeRibbon(saved, "u", [quest], quest.ends, true), undefined);
  assert.equal(activeRibbon(saved, "u", [quest], now, false), undefined);
});
test("Physical signs clear when their source disappears and a personal ribbon replaces the quest pin", () => {
  const model = village(true, "Original");
  try {
    const f = model.flags;
    f.update(
      signals(town, () => true, now),
      false,
    );
    assert.ok(f.flag.visible && f.glow.visible && !f.ribbon.visible);
    f.update(
      signals(town, (i) => i === 1, now),
      true,
    );
    assert.ok(!f.pin.visible && f.ribbon.visible);
    f.update([], false);
    assert.ok(
      !f.flag.visible &&
        !f.glow.visible &&
        !f.ribbon.visible &&
        !f.print.panel.visible,
    );
  } finally {
    model.dispose();
  }
});
