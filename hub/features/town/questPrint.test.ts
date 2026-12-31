import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";
import { printBounds } from "./questPrint";
import { questPages } from "../gallery/questPages";
import type { Campaign } from "../gallery/types";
import type { Paper } from "./feed";
const q = {
  id: "desk",
  title: "Make room",
  about: "Desk corner",
  rules: "Show your desk",
  kind: "creative",
  live: true,
  starts: 10,
  ends: 20,
  voteFrom: 14,
  voteUntil: 30,
  mode: "single",
  discord: true,
  awards: [
    {
      name: "Best desk",
      method: "votes",
      count: 1,
      prize: "Medal",
      winners: ["private-id"],
    },
  ],
} as Campaign;
const width = (s: string) => Array.from(s).length * 30;
test("Printed deadlines follow the active phase and do not disclose winners", () => {
  const pages = (at: number) => questPages(q, false, String, at, width)[0];
  assert.equal(pages(1).deadline, "Opens 10");
  assert.equal(pages(14).deadline, "Enter by 20");
  assert.equal(pages(20).deadline, "Vote by 30");
  assert.equal(pages(30).deadline, "Under review");
  const rules = questPages(q, true, String, 12, width)
    .flatMap((p) => p.lines)
    .join(" ");
  assert.ok(
    rules.includes("Discord") &&
      rules.includes("Medal") &&
      !rules.includes("private-id"),
  );
});
test("Reflowing the letter keeps every line of a long campaign on the short desk", () => {
  const challenge = { ...q, about: "🌿".repeat(1000) };
  const pages = [true, false].map((c) =>
    questPages(challenge, false, String, 16, width, c),
  );
  assert.ok(pages[0].length > pages[1].length);
  for (const group of pages) {
    assert.equal(group.flatMap((p) => p.lines).join(""), challenge.about);
    assert.ok(group.every((p, i) => p.count === group.length && p.page === i));
  }
});
test("Folded quest letter clears the camera edges in compact and portrait layouts", () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [740, 360],
    [960, 660],
    [1366, 768],
  ]) {
    const { x, y, height } = printBounds(w, h);
    assert.ok(
      Math.abs(x) + height * (w > h && h <= 540 ? 0.64 : 0.4) < w * 0.5,
    );
    assert.ok(Math.abs(y) + height * 0.5 < h * 0.5);
  }
});
test("Ribbon animation follows saved state, then yields to a community photo and submission desk", () => {
  const room = interior(1, true, "Frost");
  const camera = new T.OrthographicCamera(-2, 2, 4, -4, 0.1, 60);
  camera.position.z = 25;
  camera.updateMatrixWorld();
  const y = room.yuki;
  const print = {
    ...questPages(q, false, String, 12, width)[0],
    pinned: false,
  };
  const paper: Paper = {
    kind: "paper",
    status: "read",
    id: q.id,
    print,
    cover: "",
  };
  function frame(d: Paper, t: number, still = false) {
    y.update(d, t, still);
    y.letter.present(camera, 390, 844, t, still);
  }
  try {
    frame(paper, 0);
    assert.ok(y.letter.ribbon.visible && !y.letter.tails.visible);
    const saved = { ...paper, print: { ...print, pinned: true } };
    frame(saved, 1);
    frame(saved, 1.2);
    assert.ok(y.letter.tails.visible && y.letter.tails.scale.x < 1);
    frame(saved, 2, true);
    assert.ok(y.letter.tails.scale.x >= 1 && !y.letter.needle.visible);
    frame({ ...saved, status: "rules" }, 3, true);
    assert.ok(Math.abs(y.sheet.quaternion.y) > 0.99);
    frame(
      {
        ...paper,
        print: {
          ...print,
          pinned: undefined,
          entry: { id: "x", image: "", author: "Mia" },
        },
      },
      4,
      true,
    );
    assert.ok(!y.letter.ribbon.visible && !y.letter.tag.visible);
    frame({ ...paper, status: "prepare", print: undefined }, 5, true);
    assert.ok(!y.letter.root.visible && !y.seal.visible);
    assert.equal(y.sheet.scale.x, 1);
  } finally {
    room.dispose();
  }
});
