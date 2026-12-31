import * as T from "three";
import { cream, coral, gold, teal, wood, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
const tau = 2 * Math.PI;

// A pair of copper dormers with crossed window bars and a tiny rolled trail map.
export function trailLodge(k: Kit, quest: T.Group) {
  const { group, box, part, ring, ball, cylinder } = k;
  for (const sign of [-1, 1]) {
    const g = group(quest, sign * 0.853, 2.079, 1.054);
    g.rotation.y = sign * 0.595;
    box(g, wood, 0, 0, -0.055, 0.613, 0.438, 0.64);
    box(g, cream, 0, 0.113, 0.256, 0.47, 0.47, 0.065, 0, 0, Math.PI / 4);
    ball(g, "#325b57", 0, 0.062, 0.301, 0.211, 0.211, 0.051);
    part(g, ring, gold, 0, 0.062, 0.341, 0.185, 0.185, 0.24);
    for (const r of [0, Math.PI / 2])
      box(g, cream, 0, 0.062, 0.364, 0.337, 0.031, 0.031, 0, 0, r);
    for (const s of [-1, 1]) {
      box(
        g,
        "#226562",
        s * 0.208,
        0.259,
        -0.022,
        0.598,
        0.112,
        0.851,
        0,
        0,
        -s * 0.724,
      );
      box(
        g,
        "#69b999",
        s * 0.208,
        0.289,
        -0.031,
        0.608,
        0.062,
        0.88,
        0,
        0,
        -s * 0.724,
      );
    }
    cylinder(g, gold, 0, 0.501, -0.05, 0.042, 0.12);
    ball(g, gold, 0, 0.56, -0.05, 0.061);
    k.bakeStatic(g);
  }
  for (let i = 0; i < 3; i++)
    box(quest, "#e87a43", -1.12, 2.46 + 0.126 * i, -0.47, 0.482, 0.045, 0.532);
  const pack = group(quest, 0.991, 0.436, 1.787);
  pack.name="Trail satchel";
  pack.rotation.y = -0.26;
  pack.rotation.z = 0.113;
  box(pack, "#326055", 0, 0, 0, 0.559, 0.643, 0.387);
  box(pack, "#659765", 0, 0.179, 0.149, 0.574, 0.232, 0.159);
  box(pack, "#a96632", 0, -0.103, 0.19, 0.388, 0.224, 0.115);
  box(pack, gold, 0, 0.081, 0.24, 0.1, 0.128, 0.035);
  const roll=group(pack,0,.372,0);
  roll.name="Trail roll";
  for (const s of [-1, 1]) {
    box(pack, wood, s * 0.162, 0.165, 0.23, 0.056, 0.326, 0.035);
    part(
      roll,
      k.cone,
      cream,
      s * 0.316,
      0,
      0,
      0.088,
      0.076,
      0.088,
      0,
      0,
      (-s * Math.PI) / 2,
    );
    box(roll, wood, s * 0.183, 0, 0, 0.05, 0.223, 0.225);
  }
  part(
    roll,
    new T.CylinderGeometry(0.1, 0.1, 1, 16),
    cream,
    0,
    0,
    0,
    1,
    0.721,
    1,
    0,
    0,
    Math.PI / 2,
  );

}

// Each blade pivots at the collar. The outer edge curls down, like glazed porcelain.
export function bloomRoof(k: Kit, gallery: T.Group) {
  const petal = new T.SphereGeometry(1, 18, 12);
  const p = petal.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i),
      x = p.getX(i);
    p.setXYZ(i, x * (1 + 0.32 * z), p.getY(i) + 0.57 * x * x - 0.57 * z * z, z);
  }
  petal.computeVertexNormals();
  const leaves = Array.from({ length: 12 }, (_, i) => {
    const a = (i * tau) / 12,
      base = k.group(gallery, 0.555 * Math.sin(a), 2.459, 0.555 * Math.cos(a));
    base.rotation.order = "YXZ";
    base.rotation.y = a;
    k.part(
      base,
      petal,
      i % 2 ? "#ff9e9c" : "#e7547c",
      0,
      0,
      0.635,
      0.432,
      0.181,
      0.795,
    );
    for (const s of [-1, 1])
      k.ball(base, "#ffca9d", s * 0.124, 0.12, 1.073, 0.044, 0.031, 0.065);
    k.ball(base, cream, 0, 0.017, 1.312, 0.067);
    return base;
  });
  for (let i = 0; i < 22; i++) {
    const a = (i * tau) / 22;
    k.ball(
      gallery,
      gold,
      0.879 * Math.sin(a),
      2.533,
      0.879 * Math.cos(a),
      0.084,
      0.084,
      0.084,
    );
  }
  return (t: number, p: number) =>
    leaves.forEach((g, i) => {
      g.rotation.x =
        0.406 - p * (0.225 + 0.074 * Math.cos((i * tau) / 12 - t * 3.8));
    });
}

// A rotating ring of tiny hanging carnival stars above the striped canopy.
export function fairCrown(k: Kit, tent: T.Group) {
  const ring = k.group(tent, 0, 2.918, 0);
  k.part(ring, k.ring, gold, 0, 0, 0, 0.806, 0.806, 0.222, Math.PI / 2);
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10,
      r = i % 2 ? 0.48 : 1;
    if (i) shape.lineTo(Math.sin(a) * r, Math.cos(a) * r);
    else shape.moveTo(0, 1);
  }
  shape.closePath();
  const star = new T.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelSize: 0.035,
    bevelThickness: 0.04,
    bevelSegments: 1,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      x = Math.sin(a),
      z = Math.cos(a);
    const spoke = k.group(ring);
    spoke.rotation.y = a;
    k.box(spoke, gold, 0, 0.119, 0.403, 0.029, 0.036, 0.842, 0.287);
    k.bakeStatic(spoke);
    k.ball(ring, gold, x * 0.806, 0, z * 0.806, 0.057);
    k.cylinder(ring, wood, x * 0.806, -0.109, z * 0.806, 0.013, 0.22);
    k.part(
      ring,
      star,
      i % 2 ? gold : coral,
      x * 0.806,
      -0.214,
      z * 0.806,
      0.142,
      0.142,
      0.169,
      -0.476,
      a,
      0,
    );
  }
  return (t: number, p: number) => {
    ring.rotation.y = t * 0.245 + p * 1.42;
    ring.position.y = 2.918 + 0.042 * Math.sin(t * 1.92) + p * 0.132;
  };
}

// Wave both forked pennants from the sewn edge, keeping the hoist fixed.
export function watchtowers(k: Kit, arena: T.Group) {
  const courses = [0, 1, 2, 3].map((i) => {
    const r = 0.59 - 0.135 * i;
    return new T.CylinderGeometry(r - 0.168, r, 0.247, 24);
  });
  const flags = [-1, 1].map((s) => {
    const g = k.group(arena, s * 1.53, 3.268, -0.37);
    g.rotation.y = s < 0 ? Math.PI : 0;
    const cloth = new T.PlaneGeometry(1, 1, 14, 6);
    const p = cloth.attributes.position as T.BufferAttribute;
    const coords = p.array.slice();
    for (let i = 0; i < p.count; i++) {
      const u = coords[i * 3] + 0.5,
        v = coords[i * 3 + 1];
      coords[i * 3] =
        0.849 * u - 0.223 * Math.pow(u, 5) * (1 - 2 * Math.abs(v));
      coords[i * 3 + 1] = 0.454 * v;
    }
    // A double-sided stitched cloth shares the town material and shadow pass.
    const idx = cloth.index!;
    const both = Array.from(idx.array);
    for (let i = 0; i < idx.count; i += 3)
      both.push(idx.getX(i), idx.getX(i + 2), idx.getX(i + 1));
    cloth.setIndex(both);
    const normals = cloth.attributes.normal as T.BufferAttribute;
    p.setUsage(T.DynamicDrawUsage);
    normals.setUsage(T.DynamicDrawUsage);
    cloth.boundingSphere = new T.Sphere(new T.Vector3(0.411, 0, 0), 0.663);
    k.part(g, cloth, s < 0 ? teal : coral, 0, 0, 0, 1);
    courses.forEach((course, i) => {
      k.part(
        arena,
        course,
        i % 2 ? "#9768cc" : "#6248a3",
        s * 1.53,
        2.222 + 0.207 * i,
        -0.37,
        1,
      );
    });
    k.cylinder(arena, gold, s * 1.53, 2.937, -0.37, 0.116, 0.094);
    k.ball(arena, gold, s * 1.53, 3.592, -0.37, 0.066);
    return { s, p, coords, normals };
  });
  let lastTime = -1,
    lastFocus = -1;
  return (t: number, focus: number) => {
    if (t === lastTime && focus === lastFocus) return;
    lastTime = t;
    lastFocus = focus;
    for (const { s, p, coords, normals } of flags) {
      const h = 0.097 + 0.061 * focus;
      for (let i = 0; i < p.count; i++) {
        const x = coords[i * 3],
          a = x * 8 - 4.16 * t + s;
        p.setXYZ(
          i,
          x,
          coords[i * 3 + 1] + x * (0.082 * Math.cos(a * 0.5) - 0.091),
          x * h * Math.sin(a),
        );
        const slope = h * (Math.sin(a) + 8 * x * Math.cos(a));
        const inv = s / Math.hypot(slope, 1);
        normals.setXYZ(i, -slope * inv, 0, inv);
      }
      p.needsUpdate = normals.needsUpdate = true;
    }
  };
}
