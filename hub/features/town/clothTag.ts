import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// The text remains accessible in the wardrobe. Match the fabric to the
// measured lines, including a second line for a trial expiration date.
export function clothTag() {
  const root = new T.Group();
  const leather = new T.MeshStandardMaterial({ roughness: 0.9 });
  const brass = new T.MeshStandardMaterial({
    roughness: 0.38,
    metalness: 0.32,
    color: "#fca834",
  });
  const eyelets = new T.InstancedMesh(
    new T.TorusGeometry(4.4, 1.9, 7, 18),
    brass,
    2,
  );
  const strap = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 10),
    leather,
    8,
  );
  const stitch = new T.InstancedMesh(
    new T.CapsuleGeometry(0.86, 3.8, 2, 6),
    leather,
    120,
  );
  root.add(eyelets, strap, stitch);
  const backing = new T.Mesh(
    new RoundedBoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ color: "#81401f" }),
  );
  const front = new T.Mesh(
    new RoundedBoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial({ color: "#ffedc6" }),
  );
  root.add(backing, front);
  const temp = new T.Object3D(),
    color = new T.Color();
  for (const mesh of [eyelets, strap, stitch]) mesh.frustumCulled = false;
  function measure(w: number, h: number) {
    if (w <= 0 || h <= 0) {
      root.visible = false;
      return;
    }
    root.visible = true;
    for (const mesh of [backing, front]) {
      const back = mesh === backing;
      mesh.geometry.dispose();
      mesh.geometry = new RoundedBoxGeometry(
        w + (back ? 5 : 0),
        h + (back ? 6 : 0),
        14,
        3,
        7,
      );
      mesh.position.set(0, back ? -1.4 : 0, back ? -3 : 0);
    }
    let n = 0;
    for (const s of [-1, 1]) {
      const i = s < 0 ? 0 : 1,
        x = s * (w / 2 - 16),
        y = h / 2 - 14;
      temp.position.set(x, y, 8.6);
      temp.rotation.set(0, 0, 0);
      temp.scale.setScalar(1);
      temp.updateMatrix();
      eyelets.setMatrixAt(i, temp.matrix);
      for (let j = 0; j < 4; j++) {
        temp.position.set(
          x + s * (j < 2 ? j * 3.3 : 1.65),
          y + (j < 2 ? 10 : 17),
          j < 2 ? 10 : 11,
        );
        temp.rotation.set(0, 0, j < 2 ? -s * 0.14 : j === 2 ? 1.57 : 0);
        temp.scale.set(j < 2 ? 1.57 : 3, j < 2 ? 21 : 7, j < 2 ? 1.57 : 3);
        temp.updateMatrix();
        strap.setMatrixAt(i * 4 + j, temp.matrix);
        strap.setColorAt(i * 4 + j, color.set(j === 3 ? "#ffbe50" : "#7b4029"));
      }
      const count = Math.min(57, Math.floor((w - 24) / 8));
      temp.scale.setScalar(1);
      temp.rotation.z = Math.PI / 2;
      for (let j = 0; j < count; j++) {
        temp.position.set(
          (j / (count - 1) - 0.5) * (w - 28),
          s * (h / 2 - 5),
          7.5,
        );
        temp.updateMatrix();
        stitch.setMatrixAt(n, temp.matrix);
        stitch.setColorAt(n++, color.set("#b86939"));
      }
    }
    stitch.count = n;
    for (const mesh of [eyelets, strap, stitch]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  function dispose() {
    for (const m of [eyelets, strap, stitch]) {
      m.geometry.dispose();
      m.dispose();
    }
    for (const m of [front, backing]) {
      m.geometry.dispose();
      m.material.dispose();
    }
    leather.dispose();
    brass.dispose();
    root.removeFromParent();
  }
  return { root, measure, dispose };
}
