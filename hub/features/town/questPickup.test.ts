import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { interior } from "./interiors";
import type { Line } from "./notices";
import type { Paper } from "./feed";

function fixture() {
  const room = interior(1, false, "Frost");
  const n = room.notices;
  const line: Line = {
    kind: "line",
    items: ["left", "middle", "right"].map((id) => ({
      id,
      title: id,
      cover: "",
      type: "poster",
      when: "Soon",
      stage: "Open",
    })),
    pick: 1,
  };
  const letter: Paper = {
    kind: "paper",
    id: "left",
    status: "read",
    cover: "",
    print: {
      title: "left",
      deadline: "Soon",
      heading: "Open",
      page: 0,
      count: 1,
      lines: [],
    },
  };
  function show() {
    n.pickup(line, null, 0, false);
    n.update(line, 0, false);
    room.root.updateMatrixWorld(true);
  }
  show();
  return { room, n, line, letter, show };
}

test("Hover and pickup use the same tilted side card and leave its clip behind", () => {
  const { room, n, line, letter } = fixture();
  try {
    const c = n.cards[0];
    const original = c.page.getWorldPosition(new T.Vector3());
    const ray = new T.Raycaster(
      original.clone().add(new T.Vector3(0, 0, 5)),
      new T.Vector3(0, 0, -1),
    );
    assert.equal(n.pick(ray), c);
    assert.ok(n.hover(ray));
    n.update(line, 0.4, false);
    assert.ok(c.lift > 0.9 && n.cards[1].lift === 0);
    const lifted = c.page.getWorldPosition(new T.Vector3());
    const pose = n.pickup(null, letter, 1, false);
    assert.ok(pose.start.distanceTo(lifted) < 1e-7 && pose.side === 1);
    n.pickup(null, letter, 1.27, false);
    assert.ok(c.shadow.visible && c.page.visible && c.peg.position.z > 0.03);
    const leaving = n.pickup(null, letter, 1.39, false);
    assert.ok(
      leaving.detached &&
        !c.page.visible &&
        c.peg.visible &&
        c.peg.parent === c.holder,
    );
    assert.ok(n.cards[1].page.visible);
    const falling = n.pickup(null, letter, 1.61, false);
    assert.ok(falling.travel > 0.45 && falling.travel < 0.55);
    assert.equal(n.pickup(null, letter, 1.9, false), undefined);
    assert.ok(c.page.visible && !c.shadow.visible);
    assert.equal(c.peg.rotation.z, 0);
    assert.equal(n.pickup(null, letter, 2, false), undefined);
  } finally {
    room.dispose();
  }
});

test("Reduced motion, direct entry, photos and leaving during a lift cannot replay the pickup", () => {
  const { room, n, line, letter, show } = fixture();
  try {
    assert.equal(n.pickup(null, letter, 1, true), undefined);
    assert.equal(n.pickup(null, letter, 2, false), undefined);
    show();
    assert.equal(
      n.pickup(null, { ...letter, id: "unknown" }, 1, false),
      undefined,
    );
    show();
    assert.equal(
      n.pickup(
        null,
        {
          ...letter,
          print: {
            ...letter.print,
            entry: { id: "art", author: "A", image: "" },
          },
        },
        1,
        false,
      ),
      undefined,
    );
    show();
    n.pickup(null, letter, 1, false);
    n.pickup(null, letter, 1.4, false);
    assert.equal(n.cards[0].page.visible, false);
    n.pickup(line, null, 1.43, false);
    assert.ok(n.cards[0].page.visible && !n.cards[0].shadow.visible);
    assert.ok(n.pickup(null, letter, 2, false));
    assert.equal(
      n.pickup(null, { ...letter, status: "rules" }, 2.1, false),
      undefined,
    );
    assert.equal(n.pickup(null, letter, 3, false), undefined);
  } finally {
    room.dispose();
  }
});

test("The readable print joins the lifted poster at its world position and reaches the portrait reading pose", () => {
  const { room, n, letter } = fixture();
  const camera = new T.OrthographicCamera(-2, 2, 4, -4, 0.1, 60);
  camera.position.z = 25;
  camera.updateMatrixWorld();
  const { yuki } = room;
  function frame(t: number) {
    const pose = n.pickup(null, letter, t, false);
    yuki.update(letter, t, false);
    yuki.letter.present(camera, 390, 800, t, false, pose);
    room.moves.forEach((move) => move(t));
    return pose;
  }
  try {
    frame(0);
    const start = frame(0.36);
    const pos = yuki.sheet.getWorldPosition(new T.Vector3());
    assert.ok(
      Math.abs(pos.x - start.start.x) < 1e-6 &&
        Math.abs(pos.y - start.start.y) < 1e-6,
    );
    assert.ok(Math.abs(pos.z - start.start.z - 0.11 * start.size) < 1e-6);
    frame(0.58);
    assert.ok(yuki.pet.paws.scale.x < 1.05);
    frame(0.85);
    const landed = yuki.sheet.getWorldPosition(new T.Vector3());
    frame(0.94);
    assert.ok(
      landed.distanceTo(yuki.sheet.getWorldPosition(new T.Vector3())) < 0.01,
    );
    assert.equal(yuki.pet.paws.scale.x, 1.05);
  } finally {
    room.dispose();
  }
});

test("Yuki carries either settled face back to the same clip exactly once", () => {
  for (const status of ["rules", "read"] as const) {
    const { room, n, line, letter } = fixture();
    try {
      const again = { ...line, pick: 0 };
      let placements = 0;
      const board = () => {
        placements++;
        n.update(again, 2, true);
      };
      n.pickup(null, letter, 0, false);
      n.pickup(null, letter, 1, false);
      n.update(null, 1, false);
      const face = { ...letter, status };
      n.pickup(null, face, 1.1, false);
      const pose = n.pickup(again, null, 1.7, false, board);
      assert.equal(pose?.returning, face);
      assert.ok(
        pose.detached && pose.travel > 0.99 && !n.cards[1].page.visible,
      );
      const mid = n.pickup(again, null, 1.92, false, board);
      assert.ok(mid.travel < 0.6 && mid.travel > 0.4);
      assert.equal(n.pickup(again, null, 2.5, false, board), undefined);
      assert.equal(n.pickup(again, null, 3, false, board), undefined);
      assert.equal(placements, 1);
      assert.ok(n.cards[1].page.visible && !n.cards[1].shadow.visible);
    } finally {
      room.dispose();
    }
  }
});

test("Rehanging respects selection, withdrawn covers, motion settings and navigation", () => {
  for (const reason of ["selection", "cover", "reduced", "interrupt", "turn"]) {
    const { room, n, line, letter } = fixture();
    try {
      const again = { ...line, pick: reason === "selection" ? 1 : 0 };
      n.pickup(null, letter, 0, false);
      n.pickup(null, letter, 1, false);
      if (reason === "cover") again.items[0].cover = "new";
      if (reason === "turn")
        n.pickup(null, { ...letter, status: "rules" }, 1.05, false);
      const pose = n.pickup(again, null, 1.1, reason === "reduced", () =>
        n.update(again, 1.1, true),
      );
      assert.equal(!!pose, reason === "interrupt");
      assert.equal(n.pickup(null, null, 1.2, false), undefined);
      assert.ok(n.cards[1].page.visible && !n.cards[1].shadow.visible);
    } finally {
      room.dispose();
    }
  }
});
