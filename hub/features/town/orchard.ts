import * as T from "three";

export type Tree = { x: number; z: number; h: number; seed: number };
const tau = Math.PI * 2;
const palettes = [
  ["#5eac64", "#86c449", "#e78c69", "#accc5e", "#3a9b75"],
  ["#569e5a", "#82bd54", "#ff9189", "#ffc55c", "#4aa97c"],
  ["#38817c", "#619a87", "#8d768b", "#748ea4", "#427781"],
  ["#d67037", "#dfa032", "#c74338", "#f5b63c", "#758945"],
  ["#377f6d", "#629f4e", "#c17684", "#9baf59", "#337863"],
];
const debris = ["#90cf55", "#ffb5be", "#effbff", "#ff8b23", "#92dcfa"];

// Build three silhouettes in tree-local coordinates. Each tree needs just one
// transform for the canopy and a matching one for its seasonal decorations.
function sculpt(kind: number) {
  const unit = new T.SphereGeometry(1, 10, 7),
    small = new T.SphereGeometry(1, 6, 4);
  function layer(name: string) {
    const vertices: number[] = [],
      normals: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    const v = new T.Vector3(),
      tint = new T.Color();
    function stamp(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: string,
      angle = 0,
      detail = false,
    ) {
      const sphere = detail ? small : unit,
        p = sphere.attributes.position;
      const base = vertices.length / 3,
        s = Math.sin(angle),
        c = Math.cos(angle);
      tint.set(color);
      for (let j = 0; j < p.count; j++) {
        const a = p.getX(j),
          b = p.getY(j),
          f = p.getZ(j);
        const lobe = detail
          ? 1
          : 1 + 0.042 * Math.sin(a * 5 + b * 3 + y) * Math.cos(f * 6);
        vertices.push(
          x + (a * w * c - b * h * s) * lobe,
          y + (a * w * s + b * h * c) * lobe,
          z + f * d * lobe,
        );
        v.set(
          (a / w) * c - (b / h) * s,
          (a / w) * s + (b / h) * c,
          f / d,
        ).normalize();
        normals.push(v.x, v.y, v.z);
        const shade = 0.84 + 0.16 * b;
        colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
      }
      for (const i of sphere.index!.array) indices.push(base + i);
    }
    function build() {
      const g = new T.BufferGeometry();
      g.name = name;
      for (const [key, list] of [
        ["position", vertices],
        ["normal", normals],
        ["color", colors],
      ] as const)
        g.setAttribute(key, new T.Float32BufferAttribute(list, 3));
      g.setIndex(indices);
      return g;
    }
    return { stamp, build };
  }
  const canopy = layer("Orchard canopy"),
    snow = layer("Snow pillows"),
    blossom = layer("Orchard blossom"),
    fruit = layer("Orchard fruit");
  const tall = kind === 1;
  function puff(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    highlight: string,
  ) {
    canopy.stamp(x, y, z, w, h, d, highlight);
    snow.stamp(x, y + h * 0.56, z, w * 0.93, h * 0.59, d * 0.95, "#f2f9ff");
  }
  puff(0, 1, 0, tall ? 0.412 : 0.45, tall ? 0.73 : 0.58, 0.439, "#fafff4");
  const count = tall ? 4 : 6;
  for (let j = 0; j < count; j++) {
    const a = (tau * j) / count + 0.41 * kind;
    const r = (tall ? 0.246 : 0.337) + 0.034 * Math.cos(j * 3);
    const x = r * Math.sin(a),
      z = r * Math.cos(a);
    const y = (tall ? 0.9 : 1.11) + Math.sin(a * 2 + kind) * 0.146;
    const w = 0.27 + 0.047 * Math.sin(j * 2.16);
    puff(x, y, z, w, tall ? 0.414 : w * 1.17, w, j % 2 ? "#e1edd5" : "#fdffed");
    if (j % 2 === 1) continue;
    const bx = x + Math.sin(a) * w * 0.77,
      bz = z + Math.cos(a) * w * 0.77,
      by = y + w * (tall ? 1.03 : 0.76);
    for (let n = 0; n < 5; n++) {
      const b = (tau * n) / 5;
      blossom.stamp(
        bx + 0.053 * Math.sin(b),
        by,
        bz + 0.053 * Math.cos(b),
        0.047,
        0.037,
        0.047,
        "#ffecdc",
        0,
        true,
      );
    }
    blossom.stamp(bx, by + 0.034, bz, 0.037, 0.026, 0.037, "#ffb034", 0, true);
    fruit.stamp(bx, by - 0.068, bz, 0.095, 0.099, 0.095, "#ff5333", 0, true);
    fruit.stamp(
      bx + 0.038,
      by + 0.034,
      bz,
      0.072,
      0.026,
      0.035,
      "#85a642",
      0.55,
      true,
    );
  }
  if (kind === 2) {
    puff(-0.14, 1.37, 0.043, 0.276, 0.232, 0.283, "#fff7de");
    puff(0.153, 1.32, -0.115, 0.233, 0.246, 0.254, "#fffbe3");
  }
  unit.dispose();
  small.dispose();
  return [canopy.build(), blossom.build(), snow.build(), fruit.build()];
}

export function orchard(root: T.Group, trees: Tree[]) {
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.83,
  });
  const batches = Array.from({ length: 3 }, (_, kind) => {
    const rows = trees.filter((tree) => tree.seed % 3 === kind);
    const layers = sculpt(kind).map((geometry, j) => {
      const m = new T.InstancedMesh(geometry, mat, rows.length);
      // Instance order changes when the camera moves. Cull individual trees below.
      m.frustumCulled = false;
      m.castShadow = j === 0;
      m.receiveShadow = true;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      root.add(m);
      return m;
    });
    return { rows, layers };
  });
  const chipMat = new T.MeshStandardMaterial({
    roughness: 0.63,
    emissiveIntensity: 0.14,
  });
  const scatter = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 4),
    chipMat,
    26,
  );
  scatter.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scatter.frustumCulled = false;
  scatter.visible = false;
  root.add(scatter);
  const pose = new T.Object3D(),
    dye = new T.Color(),
    probe = new T.Sphere(),
    hit = new T.Vector3();
  let weather = 1,
    chosen: Tree | undefined,
    began = -Infinity,
    last = -Infinity;
  function season(index: number) {
    weather = index;
    chosen = undefined;
    scatter.visible = false;
    last = -Infinity;
    chipMat.color.set(debris[index]);
    chipMat.emissive.copy(chipMat.color);
    for (const { layers } of batches) {
      layers.forEach(
        (mesh, j) =>
          (mesh.visible = j === 0 || j === (index === 0 ? 3 : index)),
      );
    }
  }
  function pick(ray: T.Raycaster) {
    let nearest = Infinity,
      result: Tree | undefined;
    for (const tree of trees) {
      probe.center.set(tree.x, tree.h * 1.1, tree.z);
      probe.radius = tree.h * 0.563;
      if (!ray.ray.intersectSphere(probe, hit)) continue;
      const distance = hit.distanceToSquared(ray.ray.origin);
      if (distance < nearest) {
        nearest = distance;
        result = tree;
      }
    }
    return result;
  }
  function shake(tree: Tree, t: number, still = false) {
    chosen = tree;
    began = still ? t - 0.62 : t;
    last = -Infinity;
  }
  const view = new T.Frustum(),
    cameraMatrix = new T.Matrix4(),
    lastCamera = new T.Matrix4();
  let filtered = false;
  function update(t: number, still: boolean, camera?: T.Camera) {
    if (camera)
      cameraMatrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
    const moved =
      filtered !== !!camera || (camera && !lastCamera.equals(cameraMatrix));
    const age = t - began;
    if (chosen && (age < 0 || age > 2.6)) chosen = undefined;
    if (!moved && (t === last || (!chosen && t > last && t - last < 1 / 30)))
      return;
    filtered = !!camera;
    if (camera) view.setFromProjectionMatrix(lastCamera.copy(cameraMatrix));
    last = t;
    const breeze = still ? 0 : weather === 4 ? 0.062 : 0.032;
    for (const { layers, rows } of batches) {
      let count = 0;
      rows.forEach((tree) => {
        const { x, h, z, seed } = tree;
        if (camera) {
          probe.center.set(x, h, z);
          probe.radius = 1.35 * h + 0.55;
          if (!view.intersectsSphere(probe)) return;
        }
        const i = count++;
        layers[0].setColorAt(i, dye.set(palettes[weather][seed % 5]));
        const a = t * 1.57 + x * 0.83 + z * 0.32;
        const wind = breeze * (Math.sin(a) + 0.51 * Math.sin(a * 2.31));
        const shake =
          tree === chosen
            ? still
              ? 0.08
              : 0.24 * Math.sin(age * 20) * Math.exp(-age * 3.2)
            : 0;
        pose.position.set(x, 0, z);
        pose.rotation.set(0.43 * wind, seed * 2.39, wind + shake);
        pose.scale.setScalar(h);
        pose.updateMatrix();
        for (const m of layers) if (m.visible) m.setMatrixAt(i, pose.matrix);
      });
      for (const m of layers)
        if (m.visible) {
          m.count = count;
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
    }
    scatter.visible = !!chosen;
    if (!chosen) return;
    const { x, h, z } = chosen;
    for (let i = 0; i < scatter.count; i++) {
      const u = T.MathUtils.clamp(
        (age - 0.013 * i) / (1.46 + (i % 5) * 0.18),
        0,
        1,
      );
      const angle = i * 2.4 + 0.47 * u;
      const r = h * (0.37 + 0.64 * u) + 0.35 * Math.sin(Math.PI * u);
      const y =
        h * (1.29 + 0.21 * Math.sin(i)) * (1 - u) +
        0.47 * Math.sin(Math.PI * u);
      pose.position.set(
        x + Math.sin(angle) * r + 0.24 * u,
        0.054 + y,
        z + Math.cos(angle) * r,
      );
      pose.rotation.set(i + 6 * u, angle, 4 * u);
      const size = 0.078 * Math.sin(Math.PI * u) ** 0.42;
      pose.scale.set(
        size,
        size * (weather === 2 ? 0.86 : 0.26),
        size * (weather === 4 ? 1.7 : 1.15),
      );
      pose.updateMatrix();
      scatter.setMatrixAt(i, pose.matrix);
    }
    scatter.instanceMatrix.needsUpdate = true;
  }
  season(1);
  update(0, false);
  return {
    batches,
    scatter,
    pick,
    shake,
    season,
    update,
    dispose() {
      mat.dispose();
      chipMat.dispose();
    },
  };
}
