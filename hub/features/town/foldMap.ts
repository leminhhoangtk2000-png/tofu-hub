import * as T from "three";
import { workshop, wood, gold, cream, teal, coral } from "./workshop";
export type FoldFeed = {
  kind: "fold";
  id: string;
  active: number;
  credited: boolean;
  thread: boolean;
  previous: boolean;
  next: boolean;
  select: (i: number) => void;
  travel: (i: number) => void;
};
export function foldMap(k: ReturnType<typeof workshop>) {
  const { group, root, box, part, cone, ball, cylinder, ring, companion } = k;
  const site = group(root, 0, 1.14, 2.52);
  site.visible = false;
  const ink = "#523544",
    grass = "#97bc6f",
    paper = "#ffe1aa",
    sea = "#64bfbe";
  box(site, wood, 0, -0.24, 0, 5.96, 0.4, 3.79);
  box(site, gold, 0, -0.19, 0, 5.98, 0.056, 3.8);
  box(site, "#356c61", 0, -0.034, 0, 5.83, 0.09, 3.65);
  for (const x of [-2.61, 2.61])
    for (const z of [-1.53, 1.53]) {
      cylinder(site, wood, x, -0.73, z, 0.16, 1.1);
      cylinder(site, gold, x, -0.57, z, 0.173, 0.09);
      ball(site, gold, x, 0.012, z, 0.057);
    }
  const pages = [-1, 0, 1].map((side, index) => {
    const hinge = group(site, side * 0.9, 0.069, 0);
    const page = group(hinge, side * 0.9, 0, 0);
    box(page, index === 1 ? "#ffedc7" : paper, 0, 0, 0, 1.796, 0.077, 3.1);
    for (const z of [-1.433, 1.433])
      box(page, "#c98f60", 0, 0.045, z, 1.79, 0.009, 0.027);
    for (let j = 0; j < 13; j++)
      box(page, "#bb895a", -0.857, 0.047, (j - 6) * 0.216, 0.013, 0.012, 0.109);
    const terrain = group(page, 0, 0.054, 0);
    // Islands cut from layered card, pearl surf and little folded firs.
    for (const s of [-1, 1]) {
      const z = s * 0.97;
      ball(terrain, s < 0 ? grass : sea, 0, 0, z, 0.83, 0.045, 0.39);
      for (let n = 0; n < 5; n++) {
        const x = (n - 2) * 0.314;
        if (s > 0) {
          box(
            terrain,
            cream,
            x,
            0.056,
            z + 0.118 * Math.sin(n + index),
            0.144,
            0.012,
            0.035,
          );
        } else {
          const h = 0.23 + 0.17 * Math.sin(n + index) ** 2;
          cylinder(terrain, wood, x, 0.133, z, 0.035, 0.22);
          part(
            terrain,
            cone,
            n % 2 ? "#44836c" : "#629653",
            x,
            0.17 + h * 0.28,
            z,
            0.155,
            h,
            0.155,
          );
          part(
            terrain,
            cone,
            n % 2 ? "#6aa966" : "#97bd4d",
            x,
            0.29 + h * 0.28,
            z,
            0.117,
            h * 0.83,
            0.117,
          );
        }
      }
    }
    const island = group(terrain, 0, 0.033, index === 1 ? -0.26 : 0.038);
    cylinder(island, "#bd7244", 0, 0.036, 0, 0.607, 0.076);
    cylinder(island, grass, 0, 0.085, 0, 0.591, 0.057);
    const roof = index === 0 ? teal : index === 1 ? coral : "#835fa4";
    if (index === 1) {
      box(island, cream, 0, 0.35, 0, 0.66, 0.48, 0.523);
      for (const d of [-1, 1]) {
        box(
          island,
          roof,
          d * 0.188,
          0.72,
          0,
          0.514,
          0.089,
          0.719,
          0,
          0,
          -d * 0.658,
        );
        box(island, ink, d * 0.224, 0.389, 0.266, 0.099, 0.155, 0.02);
        box(island, "#ffb34c", d * 0.224, 0.39, 0.281, 0.065, 0.113, 0.02);
        ball(island, "#68923c", d * 0.36, 0.183, 0.15, 0.138);
        ball(island, cream, d * 0.39, 0.279, 0.189, 0.067);
      }
      box(island, wood, 0, 0.261, 0.284, 0.17, 0.303, 0.033);
      ball(island, gold, 0.043, 0.25, 0.305, 0.022);
      part(island, cone, cream, 0, 0.678, 0, 0.343, 0.34, 0.313);
    } else if (index === 0) {
      cylinder(island, cream, 0, 0.484, 0, 0.286, 0.764);
      for (const y of [0.16, 0.53, 0.84])
        cylinder(island, y === 0.53 ? coral : wood, 0, y, 0, 0.303, 0.064);
      part(island, cone, teal, 0, 1.051, 0, 0.393, 0.432, 0.393);
      ball(island, gold, 0, 1.28, 0, 0.058);
      box(island, wood, 0, 0.269, 0.281, 0.15, 0.255, 0.049);
    }
    const blades = group(island, 0, 0.69, 0.397);
    if (index === 0) {
      for (let n = 0; n < 4; n++) {
        const a = (n * Math.PI) / 2;
        box(
          blades,
          wood,
          0.337 * Math.cos(a),
          0.337 * Math.sin(a),
          0,
          0.68,
          0.033,
          0.043,
          0,
          0,
          a,
        );
        box(
          blades,
          cream,
          0.46 * Math.cos(a),
          0.46 * Math.sin(a),
          0.018,
          0.401,
          0.142,
          0.04,
          0,
          0,
          a,
        );
      }
      ball(blades, gold, 0, 0, 0.052, 0.094);
    } else if (index === 2) {
      for (const s of [-1, 1]) {
        box(
          island,
          wood,
          s * 0.246,
          0.52,
          -0.089,
          0.083,
          0.969,
          0.098,
          0,
          0,
          s * 0.29,
        );
        ball(island, "#48834d", s * 0.39, 0.19, 0.19, 0.117);
      }
      const easel = group(island, 0, 0.677, 0.085);
      easel.rotation.x = -0.42;
      box(easel, wood, 0, 0, 0, 1.065, 0.912, 0.102);
      box(easel, cream, 0, 0, 0.052, 0.974, 0.83, 0.066);
      const tiles = [
        teal,
        "#afd4c3",
        gold,
        teal,
        coral,
        "#ec8753",
        cream,
        teal,
        "#835fa4",
        cream,
        "#835fa4",
        "#835fa4",
      ];
      tiles.forEach((c, j) =>
        box(
          easel,
          c,
          ((j % 4) - 1.5) * 0.223,
          (1 - Math.floor(j / 4)) * 0.241,
          0.09,
          0.214,
          0.228,
          0.064,
        ),
      );
      box(easel, gold, 0, -0.436, 0.079, 1.12, 0.074, 0.102);
    } else {
      cylinder(island, wood, 0.24, 0.949, -0.122, 0.027, 0.664);
      box(island, coral, 0.404, 1.186, -0.122, 0.312, 0.186, 0.049);
      ball(island, gold, 0.24, 1.307, -0.122, 0.048);
    }
    const path = group(terrain);
    const stitches = [];
    for (let n = 0; n < 10; n++) {
      const x = -0.81 + n * 0.18,
        z = 0.598 + 0.095 * Math.cos(x * 3 + index * Math.PI);
      for (const stitched of [false, true]) {
        const stitch = stitched ? group(path, x, 0, z) : terrain;
        if (stitched) stitches.push(stitch);
        box(
          stitch,
          stitched ? "#da4637" : "#b9916a",
          stitched ? 0 : x,
          stitched ? 0.082 : 0.059,
          stitched ? 0 : z,
          0.132,
          0.028,
          0.049,
          0,
          0.28 * Math.sin(x * 3 + index * Math.PI),
        );
      }
    }
    for (let j = 0; j < 3; j++) {
      const x = 0.52 * (j - 1),
        z = 1.174 + 0.04 * (j % 2);
      ball(terrain, "#7db360", x, 0.062, z, 0.109, 0.016, 0.078);
      ball(terrain, j === 1 ? "#f5bd4e" : "#ffadac", x, 0.102, z, 0.053);
    }
    const marker = group(terrain, 0, 0.114, 0.58);
    cylinder(marker, ink, 0, 0, 0, 0.216, 0.057);
    cylinder(marker, gold, 0, 0.038, 0, 0.204, 0.036);
    cylinder(marker, roof, 0, 0.062, 0, 0.17, 0.029);
    const seal = group(marker);
    for (let n = 0; n < 5; n++)
      ball(
        seal,
        cream,
        0.081 * Math.cos(n * 1.257),
        0.091,
        0.081 * Math.sin(n * 1.257),
        0.048,
        0.018,
        0.045,
      );
    ball(seal, gold, 0, 0.104, 0, 0.05);
    const halo = group(terrain, 0, 0.169, island.position.z);
    part(halo, ring, gold, 0, 0, 0, 0.646, 0.646, 0.23, Math.PI / 2);
    return { hinge, page, side, terrain, blades, seal, path, stitches, halo };
  });
  const boat = group(site);
  ball(boat, wood, 0, 0.181, 0, 0.497, 0.117, 0.24);
  ball(boat, gold, 0, 0.22, 0, 0.468, 0.094, 0.229);
  ball(boat, "#a65934", 0, 0.249, 0, 0.445, 0.082, 0.21);
  for (const s of [-1, 1])
    ball(boat, coral, s * 0.42, 0.237, 0, 0.098, 0.11, 0.173);
  const guide = companion(boat, "#fff1e5", 0.45, 2, "Frost");
  let began = 0,
    last = "",
    prior = -1,
    shift = 0,
    from = 0;
  function update(d: FoldFeed | null, t: number, reduced: boolean) {
    site.visible = !!d;
    if (!d) {
      last = "";
      prior = -1;
      return;
    }
    if (last !== d.id) {
      last = d.id;
      began = t;
      prior = -1;
    }
    const open = reduced ? 1 : T.MathUtils.smootherstep(t - began, 0, 0.84);
    if (d.active !== prior) {
      from = prior < 0 ? 0 : boat.position.x;
      prior = d.active;
      shift = t;
    }
    const walk = reduced ? 1 : T.MathUtils.smootherstep(t - shift, 0, 0.49);
    pages.forEach(
      ({ hinge, side, terrain, blades, path, stitches, seal, halo }, i) => {
        hinge.rotation.z = side * (1 - open) * (side > 0 ? 2.79 : 2.58);
        hinge.position.y = 0.069 + (1 - open) * (side > 0 ? 0.241 : 0.118);
        terrain.scale.y = Math.max(
          0.001,
          T.MathUtils.smootherstep(open, 0.61, 1),
        );
        blades.rotation.z = reduced ? 0.55 : t * 0.72;
        const completed = i === 0 ? d.previous : i === 1 ? d.thread : d.next;
        if (completed && !path.visible) path.userData.at = t;
        path.visible = completed;
        if (completed)
          stitches.forEach((stitch, j) => {
            const delay = began + 0.64 + i * 0.28;
            const size = reduced
              ? 1
              : T.MathUtils.smoothstep(
                  t - Math.max(delay, path.userData.at || 0) - j * 0.028,
                  0,
                  0.13,
                );
            stitch.scale.x = size;
            stitch.visible = size > 0;
          });
        seal.visible = i === 1 ? d.credited : i === 0 ? d.previous : d.next;
        halo.visible = d.active === i;
        halo.scale.setScalar(reduced ? 1 : 1 + 0.041 * Math.sin(t * 5));
      },
    );
    boat.visible = open > 0.76;
    boat.position.set(
      T.MathUtils.lerp(from, (d.active - 1) * 1.8, walk),
      reduced ? 0 : 0.015 * Math.sin(3 * t),
      1.068,
    );
    boat.rotation.z = reduced ? 0 : 0.045 * Math.sin(t * 3);
    guide.actor.position.y = 0.304 + 0.086 * Math.sin(Math.PI * walk);
    guide.actor.rotation.y = (d.active - 1) * 0.59;
    guide.emote(d.credited ? "happy" : "curious");
    guide.signal(d.active - 1);
  }
  return {
    site,
    pages,
    boat,
    guide,
    update,
    hit(ray: T.Raycaster, d: FoldFeed) {
      const closest = ray
        .intersectObjects(
          pages.map((p) => p.page),
          true,
        )
        .find((h) => h.object.visible && h.object.parent?.visible);
      const i = pages.findIndex(
        (p) => closest && p.page.getObjectById(closest.object.id),
      );
      if (i >= 0) {
        if (i === d.active) d.travel(i);
        else d.select(i);
      }
    },
  };
}
