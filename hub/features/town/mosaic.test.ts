import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { milestones } from "../gallery/mosaic";
import { seed, act, view } from "../gallery/server";
import { mosaic, type MosaicFeed } from "./mosaic";
import { workshop } from "./workshop";
const tile = (id: string, publishedAt?: number) => ({
  id,
  publishedAt,
  created: 4,
  campaign: "desk",
  status: "published" as const,
});
test("Stages are public approval groups, never submission dates or duplicate timestamps", () => {
  const old = [tile("old"), tile("older")];
  assert.deepEqual(milestones(old, "desk", false).stages, [2]);
  const items = [
    tile("c", 9),
    tile("a", 7),
    ...old,
    tile("b", 7),
    { ...tile("p", 1), status: "pending" as const },
    { ...tile("x", 2), campaign: "other" },
    { ...tile("demo", 0), sample: true },
  ];
  const m = milestones(items, "desk", true);
  assert.equal(m.sample, false);
  assert.deepEqual(m.stages, [4, 5]);
  assert.deepEqual(
    m.tiles.map((x) => x.id),
    ["old", "older", "a", "b", "c"],
  );
  assert.deepEqual(
    milestones(
      items.filter((x) => x.id !== "c"),
      "desk",
      false,
    ).stages,
    [4],
  );
  assert.deepEqual(milestones([], "desk", false).stages, [0]);
});
test("The staged demo never adds tiles to actual contributions", () => {
  const entries = seed(true).entries;
  assert.deepEqual(milestones(entries, "desk", true).stages, [1, 2]);
  assert.deepEqual(milestones(entries, "desk", false).tiles, []);
});
test("Approval is stamped once, featuring preserves it and reversal removes it from all views", async () => {
  const s = seed(true),
    e = s.entries[0];
  const host: any = {
    me: { id: "host" },
    users: {},
    demo: true,
    can: () => true,
  };
  e.status = "pending";
  delete e.sample;
  const publish = () =>
    act(s, host, "review", { id: e.id, status: "published", featured: true });
  await publish();
  assert.ok(e.publishedAt);
  e.publishedAt = 12345;
  await publish();
  assert.equal(e.publishedAt, 12345);
  await act(s, host, "review", {
    id: e.id,
    status: "rejected",
    note: "No longer public",
  });
  assert.equal(e.publishedAt, undefined);
  assert.ok(
    !milestones(view(s, host).entries, "desk", true).tiles.some(
      (x) => x.id === e.id,
    ),
  );
});
test("Crank, focus, instant mode, fixed Yuki and clear after withdrawal", () => {
  const k = workshop(),
    m = mosaic(k);
  k.finish();
  let selected = -1,
    cranked = false;
  const f: MosaicFeed = {
    kind: "mosaic",
    count: 2,
    stage: 1,
    active: -1,
    compare: true,
    tiles: [
      { id: "a", image: "" },
      { id: "b", image: "" },
    ],
    select: (i) => (selected = i),
    cycle: () => {},
    crank: () => (cranked = true),
  };
  try {
    m.update(f, 0, true);
    k.root.updateMatrixWorld(true);
    const pos = m.yuki.actor.position.clone();
    const ray = (x: number, y: number) =>
      new Raycaster(new Vector3(x, y, 12), new Vector3(0, 0, -1));
    m.hit(ray(0, 2.19), f);
    assert.equal(selected, 0);
    m.hit(ray(2.16, 1.484), f);
    assert.equal(cranked, true);
    m.start(ray(2.57, 1.484));
    m.move(ray(2.17, 1.89));
    assert.equal(m.stop(), -1);
    m.update({ ...f, active: 0 }, 1, true);
    assert.ok(m.cells[0].g.position.z > 0.5);
    m.update(
      { ...f, tiles: f.tiles.slice(0, 1), count: 1, compare: false },
      2,
      false,
    );
    assert.ok(
      !m.handle.visible && !m.cells[1].g.visible && m.cells[1].garden.visible,
    );
    assert.equal(m.cells[1].key, "");
    assert.ok(m.yuki.actor.position.equals(pos));
    m.update(null, 3, true);
    assert.ok(!m.site.visible && !m.cells[0].key);
  } finally {
    m.dispose();
    k.dispose();
  }
});
