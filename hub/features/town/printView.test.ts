import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { printView, lensPlacement } from "./printView";
import { loupe } from "./loupe";
import { workshop } from "./workshop";

test("Gallery tracks the actual print on a tilted easel and bounds drags after resize", () => {
  const mount = new T.Group();
  mount.rotation.y = 0.24;
  mount.position.set(-3, 2, 1);
  mount.scale.setScalar(0.84);
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial());
  mount.add(mesh);
  mesh.position.set(0.1, 1, 0.45);
  for (const [width, height] of [
    [390, 800],
    [960, 680],
    [800, 390],
  ]) {
    for (const ratio of [0.3, 1, 1.7]) {
      mesh.scale.set(Math.min(1, ratio), Math.min(1, 1 / ratio), 1);
      const view = printView(mesh, width, height);
      const p = view.focus(1e4, -1e4);
      const local = mesh.worldToLocal(view.aim(new T.Vector3(), 1e4, -1e4));
      assert.ok(Math.abs(local.x / 2 - p.u) < 1e-6 && Math.abs(local.z) < 1e-6);
      assert.ok(Math.abs(local.y / 2 + 0.09 * height * view.dv - p.v) < 1e-6);
      assert.ok(p.u === 0 || p.u + 0.46 * width * view.du <= 0.500001);
      assert.ok(p.v === 0 || -p.v + 0.27 * height * view.dv <= 0.500001);
      assert.deepEqual(view.focus(100, -100), p);
    }
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test("Loupe stays on screen and clear of the fingertip at the corners and upper rail", () => {
  for (const [w, h] of [
    [390, 800],
    [960, 680],
    [800, 390],
  ]) {
    for (const x of [0, w / 2, w])
      for (const y of [0, h * 0.28, h / 2, h]) {
        const s = lensPlacement(x, y, w, h);
        assert.ok(
          s.x > s.radius &&
            s.x + s.radius < w &&
            s.y > s.radius &&
            s.y + s.radius < h,
        );
        assert.ok(Math.hypot(s.x - x, s.y - y) > s.radius * 1.4);
      }
  }
});

test("A mounted lens lifts in front of the lamp inside the Gallery near plane, tracks UV and releases the print", () => {
  const k = workshop(),
    lens = loupe(k);
  const tex = new T.Texture();
  tex.image = { width: 1200, height: 800 };
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 1.5),
    new T.MeshBasicMaterial({ map: tex }),
  );
  k.root.add(mesh);
  k.finish();
  const camera = new T.OrthographicCamera(-2, 2, 1.5, -1.5, 24.4, 100);
  camera.position.z = 25;
  camera.updateMatrixWorld();
  const frame = (t: number, held: boolean, still = false) => {
    lens.update(mesh, camera, 960, 720, t, still, held);
    k.root.updateMatrixWorld(true);
    const pos = lens.glass.getWorldPosition(new T.Vector3()).project(camera);
    assert.ok(pos.z >= -1 && pos.z < 1);
    return pos;
  };
  const dock = frame(0, false);
  const ray = new T.Raycaster();
  ray.setFromCamera(new T.Vector2(dock.x, dock.y), camera);
  assert.ok(lens.hit(ray));
  const moulding = new T.Group();
  moulding.scale.y = .6;
  k.root.add(moulding);
  lens.update(mesh, camera, 960, 720, .4, false, false, moulding);
  const fitted = lens.glass.getWorldPosition(new T.Vector3()).project(camera);
  assert.ok(Math.abs(fitted.y - .6*dock.y)<.001);
  frame(1, true);
  lens.move(0.15, 0.1, camera);
  const raised = frame(1.4, true);
  assert.ok(raised.y > 0.1 && raised.z < -0.99);
  const uv = lens.glass.geometry.attributes.uv;
  assert.ok(
    Math.abs(uv.getX(0) - 0.65) < 1e-6 && Math.abs(uv.getY(0) - 0.6) < 1e-6,
  );
  lens.nudge(1, -1);
  frame(2, true, true);
  assert.equal(uv.getX(0), 1);
  assert.equal(uv.getY(0), 0);
  frame(3, false);
  assert.equal(lens.marker.visible, false);
  lens.update(undefined, camera, 960, 720, 4, true);
  assert.equal(lens.hit(ray), false);
  lens.dispose();
  mesh.material.dispose();
  tex.dispose();
  mesh.geometry.dispose();
  k.dispose();
});
