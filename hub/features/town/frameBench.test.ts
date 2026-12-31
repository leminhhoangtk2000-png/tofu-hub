import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { frameBench, photoSize, benchLayout } from "./frameBench";
import { workshop } from "./workshop";
import { matColors, type Paper } from "./feed";
const draft: Paper = {
  kind: "paper",
  id: "q",
  leaf: 1,
  status: "prepare",
  cover: "",
  draft: { title: "Local test" },
  bench: { tint: matColors[1], choose() {}, adjust() {} },
};
function setup(
  run: (
    b: ReturnType<typeof frameBench>,
    cam: T.OrthographicCamera,
    mat: T.MeshBasicMaterial,
  ) => void,
) {
  const k = workshop(),
    mat = new T.MeshBasicMaterial(),
    b = frameBench(k, mat),
    cam = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 100);
  k.finish();
  cam.position.set(3, 6, 20);
  cam.lookAt(0, 1, 0);
  try {
    run(b, cam, mat);
  } finally {
    b.dispose();
    mat.map?.dispose();
    mat.dispose();
    k.dispose();
  }
}
function rayAt(obj: T.Object3D, cam: T.Camera, x = 0) {
  obj.updateWorldMatrix(true, true);
  return new T.Raycaster(
    obj
      .localToWorld(new T.Vector3(x, 0, 0))
      .add(new T.Vector3(0, 0, 2).applyQuaternion(cam.quaternion)),
    cam.getWorldDirection(new T.Vector3()),
  );
}
test("Photo, mat and four rails fit the full portrait, panorama and square at their native aspect", () =>
  setup((b, cam, mat) => {
    for (const [width, height] of [
      [1024, 1536],
      [2172, 724],
      [1200, 1200],
      [200, 3000],
    ]) {
      mat.map = new T.Texture({ width, height } as HTMLImageElement);
      b.present({ ...draft, cover: "blob:local" }, cam, 390, 844, 1, true);
      const { w, h } = photoSize(width, height);
      assert.ok(
        w <= 2.531 && h <= 1.831 && Math.abs(w / h - width / height) < 0.0001,
      );
      assert.equal(b.print.scale.x, w);
      assert.equal(b.print.scale.y, h);
      assert.ok(b.print.visible && !b.demo.visible);
      assert.deepEqual(
        b.rims.map((r) => r.rim.visible),
        [false, true, false, false],
      );
      for (const r of b.rims[1].rails)
        if (!r.edge) {
          assert.ok(
            r.vertical
              ? Math.abs(r.bar.position.x) > w / 2
              : Math.abs(r.bar.position.y) > h / 2,
          );
        }
      mat.map.dispose();
    }
  }));
test("Real sample hits and slider projection work with portrait and rotated racks", () =>
  setup((b, cam) => {
    for (const [w, h] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1024, 695],
    ]) {
      b.present(draft, cam, w, h, 1, true);
      const layout = benchLayout(w, h);
      assert.ok((layout.wide ? 5.18 : 3.62) * layout.px <= w);
      assert.equal(b.hit(rayAt(b.stock, cam)), 5);
      if (b.tools.guide.visible)
        assert.equal(b.hit(rayAt(b.tools.head, cam)), 6);
      for (const [i, s] of b.samples.entries())
        assert.equal(b.hit(rayAt(s.button, cam)), i);
      const r = rayAt(b.knob, cam);
      assert.ok(b.begin(r));
      assert.equal(b.slide(rayAt(b.track, cam, -2)), 0);
      assert.equal(b.slide(rayAt(b.track, cam, 0)), 0.5);
      assert.equal(b.slide(rayAt(b.track, cam, 1.32)), 1);
      b.end();
      assert.ok(!b.dragging);
    }
  }));
test("Preview samples stay separate, a real photo takes precedence, and hidden desks cannot consume taps", () =>
  setup((b, cam, mat) => {
    b.present(draft, cam, 960, 660, 1, true);
    assert.ok(b.demo.visible && !b.print.visible);
    const alternate = {
      ...draft,
      bench: { ...draft.bench, sample: "/mobile.webp" },
    };
    b.present(alternate, cam, 960, 660, 1, true);
    assert.ok(!b.demo.visible && !b.print.visible);
    mat.map = new T.Texture({ width: 1024, height: 1536 } as HTMLImageElement);
    b.present(alternate, cam, 960, 660, 1, true);
    assert.ok(b.print.visible && !alternate.cover);
    b.present({ ...draft, reveal: 0 }, cam, 960, 660, 1, true);
    assert.ok(b.rims.every((r) => !r.rim.visible));
    const r = rayAt(b.knob, cam);
    assert.ok(b.begin(r));
    for (const p of [
      { ...draft, leaf: 2 },
      { ...draft, status: "sending" as const },
      { ...draft, status: "received" as const },
      null,
    ]) {
      b.present(p, cam, 960, 660, 1, true);
      assert.equal(b.hit(r), -1);
      assert.ok(!b.dragging && !b.root.visible);
    }
  }));
test("Changing material lifts the joinery, reduced motion seats it immediately", () =>
  setup((b, cam) => {
    b.present(draft, cam, 960, 660, 1, false);
    const bar = b.rims[1].rails[0].bar;
    assert.ok(bar.position.z > 0.2);
    b.present(draft, cam, 960, 660, 1.6, false);
    assert.ok(bar.position.z < 0.06);
    b.present(
      { ...draft, bench: { ...draft.bench, tint: matColors[3] } },
      cam,
      960,
      660,
      1.7,
      true,
    );
    assert.ok(
      !b.rims[1].rim.visible &&
        b.rims[3].rim.visible &&
        b.rims[3].rails[0].bar.position.z < 0.06,
    );
  }));
