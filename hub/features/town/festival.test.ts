import test from "node:test";
import assert from "node:assert/strict";
import { Color, InstancedMesh } from "three";
import { billing, dyes } from "./billing";
import { festival } from "./festival";
import { landmarks } from "./landmarks";
import { workshop } from "./workshop";
const first = {
  id: "tea",
  title: "Tea",
  start: 10,
  end: 30,
  published: true,
  program: { type: "hunt" as const, stops: ["secret"] },
};
const other = { ...first, id: "other", start: 15, end: 22 };
test("A live show takes priority over a featured future show and exposes only ticket metadata", () => {
  assert.deepEqual(billing([first, other], true, 10, undefined, "other"), {
    id: "tea",
    title: "Tea",
    live: true,
    format: "hunt",
  });
  assert.equal(billing([first, other], true, 16)?.id, "other");
  assert.equal(billing([first, other], true, 22)?.id, "tea");
  assert.equal(
    billing([first, other], true, 9, undefined, "other")?.id,
    "other",
  );
  assert.equal(
    billing([{ ...first, program: undefined }], true, 9)?.format,
    "standard",
  );
});
test("Closed doors, drafts, cancellations and expired shows restore the mast", () => {
  assert.equal(billing([first], false, 15), undefined);
  assert.equal(
    billing(
      [
        { ...first, published: false },
        { ...first, cancelled: true },
        { ...first, start: 35 },
        other,
      ],
      true,
      22,
    ),
    undefined,
  );
});
test("Each show has one animated sculpture, dyed cloth and a still reduced-motion pose", () => {
  const k = workshop(),
    places = Array.from({ length: 5 }, () => k.group(k.root));
  landmarks(k, places);
  const tent = places[3],
    roof = festival(k, tent);
  k.finish();
  roof.afterFinish();
  const mast = tent.getObjectByName("Festival mast")!;
  const cloth = tent
    .getObjectByName("Festival canvas")!
    .children.find((m) => m instanceof InstancedMesh) as InstancedMesh;
  const count = k.root.getObjectsByProperty("isMesh", true).length;
  for (const [format, { g }] of roof.models) {
    roof.show({ id: format, title: format, format, live: true });
    assert.equal(mast.visible, false);
    assert.deepEqual(
      roof.head.children.filter((m) => m.visible),
      [g],
    );
    const color = new Color();
    cloth.getColorAt(0, color);
    assert.equal(color.getHex(), new Color(dyes[format]).getHex());
    function pose(t: number, reduce: boolean) {
      roof.update(t, 1, reduce);
      k.root.updateMatrixWorld(true);
      const m: number[] = [];
      g.traverse((o) => m.push(...o.matrixWorld.elements));
      assert.ok(m.every(Number.isFinite));
      return m;
    }
    pose(0, false);
    assert.ok(roof.head.scale.x < 0.5);
    assert.notDeepEqual(pose(1, false), pose(2, false));
    assert.equal(roof.head.scale.x, 1);
    assert.deepEqual(pose(0, true), pose(2, true));
  }
  assert.equal(roof.models.size, 8);
  roof.show();
  assert.equal(mast.visible, true);
  assert.equal(roof.pedestal.visible, false);
  assert.equal(k.root.getObjectsByProperty("isMesh", true).length, count);
  roof.dispose();
});
