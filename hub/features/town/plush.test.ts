import test from "node:test";
import assert from "node:assert/strict";
import { InstancedMesh } from "three";
import { workshop } from "./workshop";
import { cast } from "./cast";
import { halfTurn } from "./turnShell";

test("Every wardrobe shell has dyed stitches and a shared fleece mesh, with no stray fibres over the visor", () => {
  const k = workshop();
  try {
    const toys = cast.map((c) =>
      k.companion(k.root, c.color, 1.55, 0, c.shell),
    );
    k.finish();
    const geometry = new Set(),
      dyes = new Set();
    for (const { face } of toys) {
      const meshes = face.children.filter(
        (m): m is InstancedMesh => m instanceof InstancedMesh,
      );
      const fur = meshes.find((m) => m.geometry.name === "Hood pile")!;
      const stitch = meshes.find((m) => m.geometry.name === "Visor stitching")!;
      geometry.add(fur.geometry);
      dyes.add(stitch.instanceColor!.array.join(","));
      const xyz = fur.geometry.getAttribute("position");
      assert.ok(xyz.count > 15000 && xyz.count <= 23400);
      for (let i = 0; i < xyz.count; i += 3) {
        if (xyz.getZ(i) > 0.19)
          assert.ok(Math.hypot(xyz.getX(i), xyz.getY(i) + 0.03) > 0.39);
      }
      assert.ok(
        stitch.geometry.index!.array.every(
          (i) => i < stitch.geometry.getAttribute("position").count,
        ),
      );
      assert.equal(fur.castShadow, false);
    }
    assert.equal(geometry.size, 1);
    assert.equal(dyes.size, 7);
  } finally {
    k.dispose();
  }
});
test("Crowd toys omit seams and pile, mid-sized companions keep their trim", () => {
  const k = workshop();
  try {
    const pets = [0.407, 0.78].map((size) =>
      k.companion(k.root, "#ff731d", size, 0),
    );
    k.finish();
    for (const [i, pet] of pets.entries()) {
      const names = pet.face.children
        .filter((m): m is InstancedMesh => m instanceof InstancedMesh)
        .map((m) => m.geometry.name);
      assert.equal(names.includes("Visor stitching"), i === 1);
      assert.ok(!names.includes("Hood pile"));
    }
  } finally {
    k.dispose();
  }
});
test("Turn around eases from a dragged angle, snaps to the opposite side and respects reduced motion", () => {
  const turn = halfTurn(-0.42, 500);
  assert.equal(turn.sample(500, false).angle, -0.42);
  assert.equal(turn.target, Math.PI);
  assert.ok(turn.sample(905, false).angle > 1);
  assert.deepEqual(turn.sample(1310, false), turn.sample(500, true));
  assert.equal(halfTurn(turn.target, 1600).target, Math.PI * 2);
});
