import * as T from "three";
import {
  cream,
  wood,
  coral,
  gold,
  teal,
  violet,
  type workshop,
} from "./workshop";
type Kit = ReturnType<typeof workshop>;
// Shape each tile around its own roof pitch. The leading edge has a rolled, scalloped lip.
function tile(radius: number, count: number, thickness: number, rise: number) {
  const pos: number[] = [],
    idx: number[] = [];
  for (let row = 0; row <= 7; row++)
    for (let j = 0; j <= 10; j++) {
      const u = (j - 5) / 5,
        v = row / 7;
      const a = ((u * Math.PI) / count) * 1.052;
      const arch = Math.sqrt(1 - u * u);
      const r = radius - thickness * v + arch * 0.078 * (1 - v);
      pos.push(
        Math.sin(a) * r,
        v * rise +
          0.064 * arch +
          0.028 * Math.sin(v * Math.PI) -
          0.082 * (1 - v) ** 9,
        Math.cos(a) * r,
      );
      if (j && row) {
        const k = row * 11 + j;
        idx.push(k - 12, k - 11, k, k - 12, k, k - 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
export function facades(k: Kit, places: T.Group[]) {
  const { cylinder, part, ring, group, ball, box, moves } = k;
  const [, quest, gallery, events, arena] = places;
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5,
      r = i % 2 ? 0.49 : 1;
    if (i === 0) star.moveTo(0, 1);
    else star.lineTo(Math.sin(angle) * r, Math.cos(angle) * r);
  }
  star.closePath();
  const badge = new T.ExtrudeGeometry(star, {
    depth: 0.14,
    bevelSegments: 3,
    bevelSize: 0.069,
    bevelThickness: 0.08,
  });
  const cord = (g: T.Group, y: number, r: number, c: string, t = 0.023) =>
    part(g, ring, c, 0, y, 0, r, r, t / 0.105, Math.PI / 2);
  for (const g of places.slice(1)) {
    cord(g, 1.55, 1.65, gold);
    cord(g, 0.28, 1.66, cream);
  }
  // The Quest House is a terracotta-roofed trail lodge, complete with smoking chimney.
  const roof = ["#d94524", "#f46b34", "#f88542", "#de472c"];
  for (let row = 0; row < 4; row++) {
    const r = 1.89 - 0.35 * row,
      count = 24 - row * 4;
    const geo = tile(r, count, 0.49, 0.239);
    for (let j = 0; j < count; j++)
      part(
        quest,
        geo,
        roof[(j * 7 + row) % 4],
        0,
        1.749 + row * 0.21,
        0,
        1,
        1,
        1,
        0,
        ((j + row * 0.5) * Math.PI * 2) / count,
      );
  }
  cylinder(quest, wood, 0, 2.556, 0, 0.61, 0.21);
  cord(quest, 2.645, 0.57, gold);
  box(quest, "#b44527", -1.12, 2.34, -0.47, 0.47, 0.99, 0.52);
  box(quest, cream, -1.12, 2.85, -0.47, 0.64, 0.148, 0.61);
  box(quest, wood, -1.12, 2.94, -0.47, 0.37, 0.041, 0.37);
  for (let i = 0; i < 4; i++) {
    const puff = group(quest);
    ball(puff, cream, 0, 0, 0, 0.125);
    moves.push((t) => {
      const f = (t * 0.37 + i * 0.25) % 1;
      puff.position.set(
        -1.12 - f * 0.68,
        3.02 + f * 1.18,
        -0.47 + 0.08 * Math.sin(5 * f),
      );
      puff.scale.setScalar(0.02 + Math.sin(f * Math.PI) * 1.39);
    });
  }
  // Porcelain flower roof and a tiny framed painting by the entrance.
  cylinder(gallery, cream, 0, 2.488, 0, 0.92, 0.081);
  const frame = group(gallery, 1.094, 0.104, 1.85);
  frame.rotation.y = -0.174;
  for (const s of [-1, 1])
    box(frame, wood, s * 0.242, 0.454, 0, 0.071, 0.982, 0.083, 0, 0, s * 0.21);
  box(frame, wood, 0, 0.597, 0.025, 0.854, 0.686, 0.115);
  box(frame, "#98e6f2", 0, 0.597, 0.098, 0.735, 0.56, 0.044);
  ball(frame, gold, 0.19, 0.731, 0.133, 0.088, 0.088, 0.022);
  for (const s of [-1, 1])
    ball(
      frame,
      s < 0 ? teal : "#8acd54",
      s * 0.143,
      0.442,
      0.142,
      0.218,
      0.136,
      0.027,
    );
  for (let j = 0; j < 3; j++) {
    const balloon = group(events, 1.94, 0.18, -0.36);
    const length = 1.84 + 0.435 * j;
    cylinder(balloon, cream, 0, length / 2, 0, 0.012, length);
    ball(balloon, [coral, gold, teal][j], 0, length, 0, 0.259, 0.344, 0.259);
    ball(balloon, cream, -0.115, length + 0.153, 0.184, 0.044, 0.071, 0.029);
    moves.push(
      (t) => (balloon.rotation.z = (1 - j) * 0.297 + 0.064 * Math.sin(t * 1.5)),
    );
  }
  // Flanking watchtowers, pennants, masonry bands and championship shield.
  for (const s of [-1, 1]) {
    const tower = group(arena, s * 1.53, 0, -0.37);
    cylinder(tower, cream, 0, 1.029, 0, 0.416, 1.942);
    for (const y of [0.26, 1.78, 2.094])
      cylinder(tower, violet, 0, y, 0, 0.486, 0.163);

    cylinder(tower, gold, 0, 3.21, 0, 0.024, 0.75);


    box(tower, "#483063", 0, 1.236, 0.412, 0.162, 0.363, 0.036);
    const shield = group(arena, s * 0.926, 1.019, 1.46);
    shield.rotation.y = s * 0.56;
    box(shield, gold, 0, 0, 0, 0.472, 0.778, 0.096);
    box(shield, violet, 0, 0.018, 0.053, 0.382, 0.714, 0.049);
    part(shield, badge, cream, 0, 0.084, 0.088, 0.135, 0.135, 0.128);
    k.bakeStatic(shield);k.bakeStatic(tower);
  }
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    part(
      arena,
      badge,
      gold,
      Math.sin(a) * 1.246,
      1.844,
      Math.cos(a) * 1.246,
      0.125,
      0.125,
      0.125,
      -Math.PI / 2,
    );
  }
  return frame;
}
