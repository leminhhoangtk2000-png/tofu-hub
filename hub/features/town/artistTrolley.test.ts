import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { artistTrolley, trolleyKey } from "./artistTrolley";
import { cartSelection, type CartFeed } from "../gallery/artistCart";
import type { Post } from "../gallery/shared";
const works = Array.from(
  { length: 5 },
  (_, i) =>
    ({
      id: "p" + i,
      title: "Work " + i,
      name: "Artist",
      image: "/test.png",
      category: "Desk",
      status: "published",
      showGallery: true,
    }) as Post,
);
test("cart drops withdrawn frames, handles duplicate images by ID and offers a solo artist a route back", () => {
  const links = { p0: ["p4", "p3", "p2", "p1"] };
  assert.deepEqual(
    cartSelection(works, "p0", links).map((w) => w.id),
    ["p4", "p3", "p2"],
  );
  assert.deepEqual(cartSelection(works.slice(0, 1), "p0", links), [works[0]]);
  assert.deepEqual(cartSelection(works.slice(1), "p0", links), []);
  assert.deepEqual(
    cartSelection(
      works.map((w) => ({ ...w, showGallery: false })),
      "p0",
      links,
    ),
    [],
  );
  const samples = works.map((w, i) => ({
    ...w,
    sample: i < 4,
    category: i === 1 ? "Shell" : "Desk",
  }));
  assert.deepEqual(
    cartSelection(samples, "p0").map((w) => w.id),
    ["p2", "p3"],
  );
});
for (const count of [1, 2, 3])
  test(
    "Mochi delivers " + count + " framed prints, swipes and returns the cart",
    () => {
      const parent = new T.Group();
      let viewed = "",
        returned = false;
      const data: CartFeed = {
        kind: "artistCart",
        works: works.slice(0, count),
        index: 0,
        select(i) {
          data.index = (i + count) % count;
        },
        open() {
          viewed = data.works[data.index].id;
        },
        back() {
          returned = true;
        },
      };
      const kit = artistTrolley(parent, data);
      const frame = (t: number, still = false) => {
        kit.update(data, t, still);
        parent.updateMatrixWorld(true);
      };
      frame(0);
      const spin = kit.wheels[0].rotation.z;
      frame(2);
      assert.notEqual(spin, kit.wheels[0].rotation.z);
      const ray = (o: T.Group, y = 0) => {
        const center = o.getWorldPosition(new T.Vector3());
        center.z += 4;
        center.y += y;
        return new T.Raycaster(center, new T.Vector3(0, 0, -1));
      };
      const key = trolleyKey(data);
      kit.release(data, ray(kit.panels3D[0].seat), -82, 12);
      frame(3, true);
      assert.equal(data.index, 1 % count);
      const selected = kit.panels3D[data.index];
      assert.ok(selected.tag.visible);
      kit.release(data, ray(selected.seat), 0, 0);
      assert.equal(viewed, works[1 % count].id);
      kit.release(data, ray(kit.mochi.actor, 0.62), 0, 0);
      assert.ok(returned);
      assert.equal(trolleyKey(data), key);
      assert.notEqual(trolleyKey({ ...data, works: data.works.slice(1) }), key);
      kit.dispose();
      assert.equal(parent.children.length, 0);
      assert.equal(selected.print.material.map, null);
    },
  );
