import test from "node:test";
import assert from "node:assert/strict";
import { interior } from "./interiors";
for (const compact of [true, false]) {
  test(
    "Vacant hooks have no borrowed art and the first frame yields to a gift " +
      compact,
    () => {
      const cache = new Map(
        ["/a.webp", "/b.webp", "/c.webp", "/hero.webp", "one", "two"].map(
          (id) => [id, { width: 240, height: 160 } as HTMLImageElement],
        ),
      );
      for (const images of [[], ["one"], ["one", "two"]]) {
        const r = interior(2, compact, "Original", images, [], cache);
        try {
          assert.equal(r.prints.size, images.length);
          assert.equal(r.places[r.heroSlot].position.x, 0);
          if (images.length) {
            const print = r.prints.get(r.places[0])!;
            assert.equal(print.material.map?.name, images[0]);
            assert.equal(print.geometry.parameters.width, 2.8);
            assert.equal(r.heroSlot, 0);
          }
          assert.equal(r.reliefs.length, 7);
          const f = r.friends!;
          assert.equal(!!f.assembly, !images.length);
          if (!images.length) {
            const frame = f.assembly!.prop;
            f.update(0, -1, false, true);
            const low = frame.position.y;
            f.update(3, -1, false, true);
            assert.ok(frame.visible && frame.position.y > low + 0.4);
            assert.ok(f.give(3, false));
            f.update(3.2, -1, false, true);
            assert.ok(!frame.visible);
            f.update(7, -1, true, true);
            assert.ok(frame.visible);
            const fixed = frame.position.clone();
            f.update(11, -1, true, true);
            assert.ok(fixed.equals(frame.position));
          }
        } finally {
          r.dispose();
        }
      }
    },
  );
}
