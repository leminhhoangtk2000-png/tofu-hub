import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { interior } from "./interiors";
import type { Line } from "./notices";

for (const wide of [true, false]) {
  test(
    "Quest cord · preview, spring, opposite pulls and dismissal, wide=" + wide,
    () => {
      const room = interior(1, true, "Frost");
      try {
        const { notices: n } = room,
          { cord: c } = n;
        const line: Line = {
          kind: "line",
          pick: 0,
          items: ["a", "b", "c"].map((id) => ({
            id,
            title: id,
            cover: "",
            stage: "Open",
            when: "",
            type: "poster",
          })),
        };
        const ray = (i: number) =>
          new Raycaster(
            c.handles[i].knob
              .getWorldPosition(new Vector3())
              .add(new Vector3(0, 0, 4)),
            new Vector3(0, 0, -1),
          );
        n.update({ ...line, items: line.items.slice(0, 1) }, 1, false, wide);
        assert.ok(!c.root.visible && !c.begin(ray(0)));
        n.update(line, 2, false, wide);
        assert.ok(c.begin(ray(1)));
        c.move(16, 100);
        n.update(line, 2.1, false, wide);
        assert.ok(c.shift > 0 && n.cards[1].holder.position.x < 0);
        assert.equal(c.release(false), 0);
        for (let i = 1; i <= 60; i++) n.update(line, 2.1 + i / 60, false, wide);
        assert.ok(Math.abs(c.shift) < 0.00001);
        assert.ok(c.begin(ray(0)));
        c.move(45, 100);
        n.update(line, 4, true, wide);
        assert.equal(c.release(false), -1);
        n.update({ ...line, pick: 2 }, 4, true, wide);
        assert.equal(n.cards[1].holder.position.x, 0);
        assert.ok(c.begin(ray(1)));
        assert.equal(c.release(true), 1);
        assert.ok(c.begin(ray(1)));
        n.update({ ...line, expanded: true }, 5, false, wide);
        assert.ok(!c.root.visible && !c.held);
        assert.equal(c.release(true), 0);
        n.update(line, 6, false, wide);
        assert.ok(c.begin(ray(1)));
        c.move(54, 100);
        n.update(null, 7, false, wide);
        assert.ok(!c.held && !c.root.visible);
      } finally {
        room.dispose();
      }
    },
  );
}
