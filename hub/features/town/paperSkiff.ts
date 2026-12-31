import * as T from "three";
import { bank } from "./shoreline";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Point = [number, number, number];
export type SkiffState = {
  side: number;
  position: number;
  lateral: number;
  dest: number;
  aim: number;
  yaw: number;
  bloom: number;
};
export function paperSkiff(k: Kit, bridge: number) {
  const { group, part, ball, cylinder } = k;
  const root = group(k.root);
  root.visible = false;
  const hull = group(root);
  // Creased facets, with a contrasting lining visible from the high Town camera.
  function paper(c: string, faces: Point[][]) {
    const geo = new T.BufferGeometry();
    const vertices: number[] = [];
    for (const [a, b, d] of faces)
      vertices.push(...a, ...b, ...d, ...a, ...d, ...b);
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    part(hull, geo, c, 0, 0, 0, 1);
  }
  const tip: Point = [0, 0.235, 0.468],
    stern: Point = [0, 0.206, -0.468];
  for (const s of [-1, 1]) {
    const p: Point = [s * 0.204, 0.104, 0],
      q: Point = [s * 0.098, -0.018, 0.236],
      r: Point = [s * 0.098, -0.018, -0.236],
      o: Point = [0, 0, 0];
    paper(s === 1 ? "#fa7543" : "#ffb556", [
      [tip, p, q],
      [p, q, r],
      [stern, p, r],
    ]);
    paper(cream, [
      [p, tip, o],
      [p, stern, o],
    ]);
    for (const end of [-1, 1]) {
      const point = end === 1 ? tip : stern;
      paper("#ffe7a0", [
        [point, [s * 0.086, 0.123, end * 0.111], [0, 0.169, end * 0.202]],
      ]);
    }
  }
  const blooms = ["#ff6472", "#72d6ec", "#cb99ff"].map((color) => {
    const bud = group(hull, 0, 0.14, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      ball(
        bud,
        color,
        0.106 * Math.cos(a),
        0,
        0.106 * Math.sin(a),
        0.064,
        0.046,
        0.064,
      );
    }
    return bud;
  });
  cylinder(hull, gold, 0, 0.163, 0, 0.092, 0.054);
  part(hull, k.pane, "#fff298", 0, 0.253, 0, 0.137, 0.155, 0.137);
  ball(hull, cream, 0, 0.349, 0, 0.033, 0.054, 0.033);
  part(hull, k.lightPool, "#ffffff", 0, 0.205, 0, 1.18, 1.18, 1, -Math.PI / 2);
  const spray = Array.from({ length: 10 }, (_, i) => {
    const g = group(root);
    ball(g, i % 3 ? cream : "#a4ffff", 0, 0, 0, 0.02, 0.012, 0.047);
    return g;
  });
  const wake = new T.Vector4();
  // Portrait paths hug the stream north and south of the central plinth.
  const min = bridge > 7 ? 3.32 : 2.32,
    span = bridge - 1.18 - min;
  let state: SkiffState | null = null,
    last = 0,
    changed = -99;
  function restore(saved: SkiffState | null, t: number) {
    state = saved ? { ...saved } : null;
    last = t;
    changed = -99;
    root.visible = !!state;
    wake.w = 0;
    if (state) update(t);
  }
  function launch(side: number, t: number) {
    restore(
      {
        side: Math.sign(side) || 1,
        position: 0.73,
        lateral: 0.05,
        dest: 0.73,
        aim: 0.05,
        yaw: side > 0 ? Math.PI : 0,
        bloom: 0,
      },
      t,
    );
    changed = t;
  }
  function steer(x: number, z: number, still: boolean) {
    if (!state || Math.sign(z) !== state.side) return;
    state.dest = T.MathUtils.clamp((Math.abs(z) - min) / span, 0, 1);
    state.aim = T.MathUtils.clamp(x - bank(z), -0.37, 0.37);
    if (still) {
      state.yaw = Math.atan2(
        state.aim - state.lateral,
        (state.dest - state.position) * state.side * span,
      );
      state.lateral = state.aim;
      state.position = state.dest;
    }
  }
  function destination(dx: number, dz: number) {
    if (!state) return null;
    const z =
      state.side *
      (min +
        span * T.MathUtils.clamp(state.dest + (state.side * dz) / span, 0, 1));
    return { x: bank(z) + state.aim + dx, z };
  }
  function blossom(t: number) {
    if (!state) return;
    state.bloom = (state.bloom + 1) % blooms.length;
    changed = t;
  }
  function update(t: number) {
    if (!state) return;
    const dt = T.MathUtils.clamp(t - last, 0, 0.08);
    last = t;
    const s = state;
    const dx = s.aim - s.lateral,
      dz = (s.dest - s.position) * span * s.side;
    const length = Math.hypot(dx, dz);
    const speed = Math.min(1.28, length * 4.8);
    const distance = Math.min(length, dt * speed);
    const fraction = distance / Math.max(length, 0.00001);
    const z = s.side * (min + span * s.position);
    const slope = (bank(z + 0.01) - bank(z - 0.01)) * 50;
    const angle = Math.atan2(dx + slope * dz, dz) - s.yaw;
    const turn =
      length < 0.008 ? 0 : Math.atan2(Math.sin(angle), Math.cos(angle));
    const advance = fraction * (0.23 + 0.77 * Math.max(0, Math.cos(turn)));
    s.yaw += turn * (1 - Math.exp(-dt * 6.5));
    s.lateral += dx * advance;
    s.position += (s.dest - s.position) * advance;
    const next = s.side * (min + span * s.position);
    root.position.set(bank(next) + s.lateral, 0.033, next);
    root.rotation.y = s.yaw;
    const pulse = Math.sin(
      Math.PI * T.MathUtils.smootherstep(t - changed, 0, 0.68),
    );
    hull.position.y = 0.011 * Math.sin(3 * t) + 0.044 * pulse;
    hull.rotation.z = 0.045 * Math.sin(2 * t) + 0.15 * Math.sin(turn);
    hull.rotation.x = 0.037 * Math.cos(3.3 * t) + 0.034 * speed;
    blooms.forEach((g, i) => {
      g.visible = i === s.bloom;
      g.scale.setScalar(1 + 0.27 * pulse);
    });
    spray.forEach((g, i) => {
      const u = (t * 1.7 + Math.floor(i / 2) * 0.2) % 1;
      g.visible = speed > 0.06;
      g.scale.setScalar(speed * Math.sin(u * Math.PI));
      g.position.set(
        (i % 2 ? 1 : -1) * (0.155 + 0.135 * u),
        0.003,
        -0.061 - 0.46 * u,
      );
    });
    wake.set(root.position.x, next, s.yaw, speed);
  }
  k.moves.push(update);
  return {
    root,
    wake,
    launch,
    destination,
    steer,
    blossom,
    restore,
    snapshot: () => (state ? { ...state } : null),
    hit: (ray: T.Raycaster) =>
      root.visible && !!ray.intersectObject(hull, true).length,
  };
}
