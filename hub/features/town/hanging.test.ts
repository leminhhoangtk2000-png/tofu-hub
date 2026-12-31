import { test } from "node:test";
import assert from "node:assert/strict";
import { Texture, Vector3 } from "three";
import { village } from "./model";
for (const compact of [true, false])
  test(
    "Gallery partners grip the moving frame, level, celebrate, greet and resume · compact=" +
      compact,
    () => {
      const v = village(compact, "Original");
      const o = v.outing,
        e = o.exhibit;
      const at = (t: number) => v.moves.forEach((fn) => fn(t));
      try {
        e.setArt("public", "/a.webp");
        assert.equal(o.begin("hang", "Volt", 0, false), false);
        assert.ok(o.begin("hang", "Sprout", 0, false));
        e.picture.material.map = new Texture();
        e.picture.userData.ready = true;
        at(0);
        const doorway = v.residents[0].position.clone();
        assert.ok(doorway.z < e.site.position.z - 1);
        at(0.52);
        assert.ok(e.glass.visible && !e.picture.visible);
        assert.equal(v.residents[0].userData.action, "carry");
        const height = e.frame.position.y;
        at(2.4);
        assert.ok(e.frame.position.y > height + 0.5);
        assert.ok(v.residents[0].position.z > doorway.z + 1.6);
        assert.ok(v.residents[0].position.y > doorway.y + 0.3);
        assert.equal(v.residents[1].userData.action, "lift");
        assert.ok(e.frame.rotation.z > 0.1);
        for (const { s, palm, p } of e.grips) {
          assert.ok(
            palm.visible &&
              p.paws.children.filter((paw) => paw.visible).length === 1,
          );
          assert.ok(
            new Vector3(s * 0.832, -0.472, 0.13)
              .applyMatrix4(e.frame.matrix)
              .distanceTo(palm.position) < 0.0001,
          );
        }
        at(3.31);
        assert.ok(Math.abs(e.frame.rotation.z) < 0.03);
        at(4.235);
        assert.ok(e.picture.visible && !e.glass.visible);
        assert.equal(v.residents[0].userData.action, "high five");
        assert.ok(
          e.grips[0].palm.position.distanceTo(e.grips[1].palm.position) < 0.26,
        );
        at(5);
        assert.equal(v.residents[1].userData.action, "admire");
        e.greet(1, 6);
        at(6.63);
        assert.deepEqual(
          v.residents.slice(0, 2).map((a) => a.userData.action),
          ["reply", "hello"],
        );
        e.change("second", "/b.webp", 8);
        assert.ok(
          !e.picture.visible && e.glass.visible && !e.picture.material.map,
        );
        at(8.08);
        assert.ok(e.brushes[0].position.y > 0.74);
        assert.ok(v.residents[0].position.z > e.site.position.z);
        at(8.31);
        o.reset();
        assert.equal(e.site.scale.x, 0.54);
        assert.equal(e.brushes[0].position.y, 0.632);
        assert.ok(
          e.grips.every(
            ({ p, palm }) =>
              p.paws.children.every((paw) => paw.visible) && !palm.visible,
          ),
        );
        assert.ok(o.begin("hang", "Frost", 15, false));
        at(15);
        assert.equal(v.residents[0].userData.action, "admire");
        assert.equal(
          e.sync(["third", "second"], ["/c.webp", "/b.webp"]),
          "second",
        );
        assert.equal(e.sync(["third"], ["/c.webp"]), "");
        assert.equal(e.sync(["third"], ["/c.webp"]), "");
        assert.ok(e.glass.visible && !e.picture.visible);
        o.reset();
        assert.ok(!e.site.visible);
        assert.equal(e.sync(["third"], ["/c.webp"]), "third");
      } finally {
        v.dispose();
      }
    },
  );
test("Unpublished work never appears on the easel and reduced motion skips the lift", () => {
  const v = village(true, "Original");
  const o = v.outing,
    e = o.exhibit;
  try {
    o.begin("hang", "Frost", 0, false);
    v.moves.forEach((f) => f(1));
    assert.ok(e.cloth.visible && e.glass.visible && !e.picture.visible);
    o.reset();
    e.setArt("demo", "/a.webp");
    o.begin("hang", "Frost", 1, true);
    v.moves.forEach((f) => f(1));
    assert.ok(!e.cloth.visible && Math.abs(e.frame.rotation.z) < 1e-10);
    assert.equal(v.residents[1].userData.action, "admire");
  } finally {
    v.dispose();
  }
});
