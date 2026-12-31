import * as T from "three";
import { bank, widthAt } from "./shoreline";
import type { workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
const tau = 2 * Math.PI;

// The spine curls up while both edges cup inward. All rings of petals share
// a single dynamic instance buffer, including flowers on the far bank.
function petal() {
  const p: number[] = [],
    col: number[] = [],
    indices: number[] = [];
  for (let row = 0; row <= 8; row++) {
    const v = row / 8,
      breadth =
        0.035 +
        0.965 * Math.pow(Math.sin(Math.PI * v), 0.74) * (1.22 - 0.48 * v);
    for (let j = 0; j <= 4; j++) {
      const s = (j - 2) * 0.5;
      p.push(
        0.052 * s * breadth,
        0.032 * v * v + 0.017 * s * s * breadth + 0.006 * (1 - Math.abs(s)),
        0.172 * v,
      );
      col.push(1, 0.57 + 0.43 * v, 0.48 + 0.52 * v);
      const i = row * 5 + j;
      if (row < 8 && j < 4) indices.push(i, i + 5, i + 1, i + 1, i + 5, i + 6);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function lilyGarden(k: Kit, site: T.Group, bridge: number) {
  const { group, part, ball } = k;
  const locations: {
    x: number;
    z: number;
    side: number;
    stamp: number;
    open: number;
  }[] = [];
  const pad = new T.CylinderGeometry(1, 1, 1, 30, 1, false, 0.19, 5.89);
  const blade = new T.SphereGeometry(1, 7, 5);
  const stalk = new T.CylinderGeometry(0.65, 1, 1, 6);
  for (let n = -18; n <= 18; n++) {
    const z = n * 0.56,
      side = n % 2 ? 1 : -1;
    if (Math.abs(Math.abs(z) - bridge) < 0.96 || Math.abs(z) < 2.05) continue;
    const x = bank(z) + side * widthAt(z) * 0.764;
    part(site, pad, "#34765a", x, 0.035, z, 0.213, 0.03, 0.194, 0, n * 1.22);
    part(site, pad, "#56a869", x, 0.052, z, 0.208, 0.014, 0.189, 0, n * 1.22);
    part(
      site,
      pad,
      "#89ba67",
      x - side * 0.114,
      0.063,
      z + 0.172,
      0.128,
      0.018,
      0.118,
      0,
      n * 0.79,
    );
    for (let j = 1; j <= 6; j++) {
      const a = n * 1.22 + (j * tau) / 7;
      part(
        site,
        blade,
        "#a1ce79",
        x + 0.105 * Math.sin(a),
        0.061,
        z + 0.105 * Math.cos(a),
        0.005,
        0.003,
        0.077,
        0,
        a,
      );
    }
    if (n % 3 !== 0) {
      locations.push({ x, z, side, stamp: -Infinity, open: 0 });
      ball(site, "#ffac2a", x, 0.113, z, 0.052, 0.039, 0.052);
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6;
        part(
          site,
          blade,
          "#ffdf6e",
          x + 0.045 * Math.cos(a),
          0.137,
          z + 0.045 * Math.sin(a),
          0.013,
          0.021,
          0.013,
        );
      }
    }
    if (Math.abs(z) < 2.72 || Math.abs(z) > bridge - 0.98 || n % 3 === 0)
      continue;
    // Narrow patches of rushes leave the bridge ends and boat channel open.
    const bx = bank(z) + side * (widthAt(z) + 0.125);
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4;
      part(
        site,
        blade,
        ["#317962", "#66ad5e", "#acc756"][j % 3],
        bx + 0.082 * Math.sin(a),
        0.135,
        z + 0.084 * Math.cos(a),
        0.031,
        0.22 + 0.058 * Math.cos(j),
        0.016,
        0.39 + 0.31 * Math.sin(j),
        a,
      );
    }
    for (let j = 0; j < 2; j++) {
      const h = 0.43 + j * 0.15,
        rx = bx + side * j * 0.052,
        rz = z - 0.114 * j;
      part(site, stalk, "#889e49", rx, h / 2, rz, 0.012, h, 0.012);
      part(site, blade, "#984934", rx, h, rz, 0.034, 0.104, 0.034);
      part(site, blade, "#ffcf79", rx, h + 0.105, rz, 0.009, 0.041, 0.009);
    }
  }
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.66,
  });
  const petals = new T.InstancedMesh(petal(), material, locations.length * 16);
  petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
  petals.frustumCulled = false;
  petals.receiveShadow = true;
  site.add(petals);
  const pivot = new T.Object3D();
  pivot.rotation.order = "YXZ";
  locations.forEach(({ side }, i) => {
    for (let j = 0; j < 16; j++)
      petals.setColorAt(
        16 * i + j,
        new T.Color(
          side > 0
            ? j < 9
              ? "#ff81a0"
              : "#ffc3cb"
            : j < 9
              ? "#ffd69e"
              : "#fff9e1",
        ),
      );
  });
  const insect = group(site);
  const ink = "#235063";
  for (let i = 0; i < 7; i++)
    ball(
      insect,
      i % 2 ? ink : "#30c4cf",
      0,
      0,
      -0.038 * i,
      0.03 - i * 0.002,
      0.026 - i * 0.002,
      0.032,
    );
  ball(insect, "#42cbb1", 0, 0, 0.044, 0.053, 0.046, 0.058);
  const wings = [-1, 1].map((s) => {
    ball(insect, ink, s * 0.038, 0.018, 0.067, 0.023);
    ball(insect, "#e4fffd", s * 0.041, 0.033, 0.073, 0.01);
    const wing = group(insect);
    for (const j of [1, -1]) {
      part(
        wing,
        blade,
        j === 1 ? "#c3f6ef" : "#8de2ed",
        s * 0.117,
        0.013,
        -0.044 + j * 0.049,
        0.13,
        0.009,
        0.037,
        0,
        -s * j * 0.28,
      );
      ball(
        wing,
        "#37939e",
        s * 0.208,
        0.016,
        -0.044 + j * 0.075,
        0.016,
        0.009,
        0.016,
      );
    }
    return wing;
  });
  let destination = -1,
    start = -Infinity,
    night = 0;
  const from = new T.Vector3();
  insect.visible = false;
  function touch(x: number, z: number, t: number, still: boolean) {
    const previous = destination;
    let distance = Infinity;
    destination = -1;
    locations.forEach((f, i) => {
      if (Math.sign(f.z) !== Math.sign(z) || Math.abs(f.z) > bridge - 0.96)
        return;
      const d = Math.hypot(f.x - x, f.z - z);
      if (d < 2.14) {
        if (still) f.stamp = t - 1;
        else if (t - f.stamp > 6) f.stamp = t + d * 0.76;
        else if (f.open > 0.99) f.stamp = t - 1;
        else if (t < f.stamp) f.stamp = Math.min(f.stamp, t + d * 0.76);
      }
      if (d < distance) {
        destination = i;
        distance = d;
      }
    });
    if (destination < 0) return;
    if (
      previous === destination &&
      insect.visible &&
      t - start < 3.68 &&
      !still
    )
      return;
    const target = locations[destination];
    if (!insect.visible || Math.sign(insect.position.z) !== Math.sign(z))
      from.set(bank(z) - target.side * 0.58, 0.39, z);
    else from.copy(insect.position);
    insect.visible = true;
    start = still ? t - 3 : t;
  }
  let built = false;
  function update(t: number) {
    let changed = false;
    locations.forEach((f, i) => {
      const age = t - f.stamp;
      if (built && f.open === 0 && (age < 0 || age >= 6)) return;
      changed = true;
      f.open =
        T.MathUtils.smootherstep(age, 0, 0.73) -
        T.MathUtils.smootherstep(age, 4, 6);
      for (let j = 0; j < 16; j++) {
        const inner = j >= 9;
        const a =
          i * 0.73 + (inner ? ((j - 9) * tau) / 7 + 0.29 : (j * tau) / 9);
        const tilt =
          (inner ? 1.22 : 0.89) -
          f.open * (inner ? 0.67 : 0.78) +
          Math.sin(t * 1.52 + i) * 0.032 * f.open;
        pivot.position.set(
          f.x + 0.019 * Math.sin(a),
          inner ? 0.093 : 0.074,
          f.z + 0.019 * Math.cos(a),
        );
        pivot.rotation.set(-tilt, a, 0);
        pivot.scale.setScalar(inner ? 0.78 : 1);
        pivot.updateMatrix();
        petals.setMatrixAt(i * 16 + j, pivot.matrix);
      }
    });
    if (changed) petals.instanceMatrix.needsUpdate = true;
    built = true;
    const age = t - start;
    insect.visible = destination >= 0 && age >= 0 && age < 5.1;
    if (!insect.visible) return;
    const f = locations[destination];
    const u = T.MathUtils.smootherstep(age, 0, 1.67),
      v = T.MathUtils.smootherstep(age, 3.68, 5.1);
    const hover = Math.sin(Math.PI * u);
    insect.position.set(
      T.MathUtils.lerp(from.x, f.x, u) + 0.22 * hover + 0.43 * f.side * v,
      T.MathUtils.lerp(from.y, 0.214, u) + hover * 0.23 + v * 0.56,
      T.MathUtils.lerp(from.z, f.z, u) + 0.17 * Math.sin(tau * u) + v * 0.34,
    );
    insect.rotation.y = Math.atan2(f.x - from.x, f.z - from.z) + v * 1.26;
    insect.scale.setScalar((1 - v) * T.MathUtils.smootherstep(age, 0, 0.22));
    const flap = (1 - u + v) * (0.64 + 0.49 * Math.sin(t * 39)) + 0.115;
    wings[0].rotation.z = -flap;
    wings[1].rotation.z = flap;
  }
  update(0);
  function light(dark: number) {
    if (Math.abs(night - dark) < 0.005) return;
    night = dark;
    material.emissive.set("#ff9065").multiplyScalar(0.24 * night);
  }
  return {
    locations,
    petals,
    insect,
    touch,
    update,
    light,
    dispose() {
      material.dispose();
    },
  };
}
