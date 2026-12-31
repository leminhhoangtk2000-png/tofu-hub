import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { interior } from "./interiors";

for (const compact of [true, false]) {
  test(
    "Gallery friends raise the selected print, preserve its aspect and yield to a flower, compact=" +
      compact,
    () => {
      const room = interior(2, compact, "Original");
      const friends = room.friends!;
      const p = friends.proof;
      const source = new T.Mesh(
        new T.PlaneGeometry(2, 1),
        new T.MeshBasicMaterial({ map: new T.Texture() }),
      );
      try {
        source.scale.set(0.25, 1, 1);
        p.remember("luna", "portrait");
        assert.equal(p.validate(["kai", "luna"], ["landscape", "portrait"]), 1);
        p.display(source, 4);
        assert.equal(p.ready, -1);
        source.material.map!.image = { width: 240, height: 480 };
        p.display(source, 5);
        friends.update(5, -1, false, true);
        assert.equal(p.ready, -1);
        const y = p.card.position.y;
        friends.update(6.3, -1, false, true);
        assert.ok(p.card.position.y > y + 0.5);
        assert.deepEqual(
          friends.actors.map((a) => a.userData.mood),
          ["happy", "curious"],
        );
        const print = p.card.children.find(
          (o) => o instanceof T.Mesh && o.geometry === source.geometry,
        ) as T.Mesh;
        assert.equal(print.material, source.material);
        assert.equal((print.scale.x * 2) / print.scale.y, 0.5);
        friends.update(7, -1, false, true);
        room.root.updateMatrixWorld(true);
        const ray = new T.Raycaster(
          p.card.position.clone().add(new T.Vector3(0, 0, 2)),
          new T.Vector3(0, 0, -1),
        );
        assert.equal(p.pick(ray), 1);
        assert.ok(friends.give(8, false));
        assert.equal(p.pick(ray), -1);
        assert.ok(!p.selection && !p.card.visible);
      } finally {
        source.geometry.dispose();
        source.material.map!.dispose();
        source.material.dispose();
        room.dispose();
      }
    },
  );
}
test("Proof follows public ID through reorder and clears on removal or image replacement, including reduced motion", () => {
  const room = interior(2, true, "Original");
  const p = room.friends!.proof;
  const source = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: new T.Texture() }),
  );
  source.material.map!.image = { width: 10, height: 10 };
  try {
    for (const ids of [["a"], ["b"]]) {
      p.remember("a", "first");
      p.validate(["a", "b"], ["first", "other"]);
      p.display(source, 1);
      room.friends!.update(1, -1, true, true);
      assert.equal(p.ready, 0);
      assert.equal(p.validate(["b", "a"], ["other", "first"]), 1);
      const at = p.card.position.clone();
      room.friends!.update(9, -1, true, true);
      assert.deepEqual(p.card.position, at);
      assert.equal(p.validate(ids, ["new"]), -1);
      assert.ok(!p.pending && !p.selection && !p.card.visible);
      assert.ok(
        !p.card.children.some(
          (o) => o instanceof T.Mesh && o.material === source.material,
        ),
      );
    }
  } finally {
    source.geometry.dispose();
    source.material.map!.dispose();
    source.material.dispose();
    room.dispose();
  }
});

test("Rotation fits already decoded Gallery pixels only into the matching frame", () => {
  const image = { width: 200, height: 600 } as HTMLImageElement;
  const cache = new Map([["one", image]]);
  for (const compact of [true, false]) {
    const room = interior(2, compact, "Original", ["one", "two"], [], cache);
    try {
      const mesh = room.prints.get(room.places[0])!;
      assert.equal(mesh.material.map?.image, image);
      assert.equal(mesh.material.map?.name, "one");
      assert.equal(room.prints.has(room.places[1]), false);
      const { width, height } = mesh.geometry.parameters;
      assert.ok(
        Math.abs((width * mesh.scale.x) / (height * mesh.scale.y) - 1 / 3) <
          1e-6,
      );
      assert.ok(mesh.material.map!.version > 0);
    } finally {
      room.dispose();
    }
  }
});
