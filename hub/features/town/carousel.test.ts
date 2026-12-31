import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { carousel, type CarouselFeed } from "./carousel";
for (const n of [3, 4, 8])
  test(
    "Exhibition carousel · cover, drag, wrap, focus, greeting and instant mode · " +
      n,
    () => {
      let toggle = false;
      const f: CarouselFeed = {
        kind: "carousel",
        palette: n === 3 ? "meadow" : n === 4 ? "peach" : "twilight",
        prints: Array.from({ length: n }, (_, i) => ({
          id: String(i),
          image: "",
        })),
        index: n - 1,
        zoom: false,
        turn: () => {},
        toggle: () => {
          toggle = true;
        },
      };
      const c = carousel(f);
      try {
        c.update(f, 0, false);
        const center = (i: number) =>
          c.frames[i].g.getWorldPosition(new Vector3());
        assert.ok(Math.abs(center(n - 1).x) < 0.001);
        c.drag(-0.22);
        c.update(f, 0.1, false);
        assert.ok(center(n - 1).x < -0.1);
        c.release();
        f.index = 0;
        c.update(f, 1, false);
        c.update(f, 2, false);
        assert.ok(Math.abs(center(0).x) < 0.001);
        c.root.updateMatrixWorld(true);
        c.hit(
          new Raycaster(new Vector3(0, 2.04, 12), new Vector3(0, 0, -1)),
          f,
          2,
        );
        assert.ok(toggle);
        c.hit(
          new Raycaster(new Vector3(-1.618, 0.9, 12), new Vector3(0, 0, -1)),
          f,
          2,
        );
        c.update(f, 2.44, false);
        assert.ok(c.hosts[0].pet.actor.position.y > 0.45);
        f.zoom = true;
        c.update(f, 3, true);
        assert.equal(c.zoom, 1);
        assert.ok(c.frames[0].g.position.z > c.r + 0.8);
        f.zoom = false;
        f.index = 1;
        c.update(f, 4, true);
        assert.equal(c.zoom, 0);
        assert.ok(Math.abs(center(1).x) < 0.001);
      } finally {
        c.dispose();
      }
    },
  );

test("A withdrawn set with only one print stays still, with two it follows both drag directions", () => {
  for (const count of [1, 2]) {
    const feed: CarouselFeed = {
      kind: "carousel",
      palette: "twilight",
      prints: Array.from({ length: count }, (_, i) => ({
        id: String(i),
        image: "",
      })),
      zoom: false,
      index: 0,
      turn() {},
      toggle() {},
    };
    const c = carousel(feed);
    try {
      c.update(feed, 0, false);
      for (const dir of [1, -1]) {
        const t = dir === 1 ? 1 : 3;
        c.drag(dir * 0.2);
        c.update(feed, t, false);
        const before = c.wheel.rotation.y;
        c.release();
        feed.index = (feed.index + 1) % count;
        c.update(feed, t + 0.05, false);
        c.update(feed, t + 1, false);
        if (count === 1) assert.ok(Math.abs(before) < 1e-6);
        else assert.ok((c.wheel.rotation.y - before) * dir > 0);
        const p = c.frames[feed.index].g.getWorldPosition(new Vector3());
        assert.ok(Math.abs(p.x) < 0.001 && p.z > 0);
      }
    } finally {
      c.dispose();
    }
  }
});
