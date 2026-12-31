import * as T from "three";
import { cream, coral, teal, gold, wood, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const tau = Math.PI * 2;
const smooth = T.MathUtils.smootherstep;

// A strip sags between adjacent spokes. The outer edge hangs a little
// lower at the middle of the strip so the silhouette is scalloped too.
export function parasolPanel() {
  const g = new T.PlaneGeometry(1, 1, 10, 9);
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = 1 - uv.getY(i);
    const a = ((u - 0.5) * tau) / 10;
    const r = 0.025 + v * 1.18;
    const y = 1.78 - 0.417 * v * v - 0.12 * Math.sin(Math.PI * u) * v ** 4;
    p.setXYZ(i, r * Math.sin(a), y, r * Math.cos(a));
  }
  g.computeVertexNormals();
  return g;
}

export function rainDuet(k: Kit, actors: Pet[], compact: boolean) {
  const { group, root, ball, part, cylinder, ring } = k;
  const x = compact ? 3.23 : 3.38;
  const shade = group(root),
    umbrella = group(shade),
    top = group(umbrella);
  cylinder(umbrella, wood, 0, 0.88, 0, 0.027, 1.78);
  cylinder(umbrella, gold, 0, 0.31, 0, 0.047, 0.33);
  const panel = parasolPanel();
  const seam = new T.TubeGeometry(
    new T.CatmullRomCurve3(
      Array.from({ length: 8 }, (_, i) => {
        const u = i / 7;
        return new T.Vector3(0, 1.784 - 0.417 * u * u, 0.025 + 1.18 * u);
      }),
    ),
    12,
    0.009,
    5,
    false,
  );
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10,
      b = a + Math.PI / 10;
    part(top, panel, i % 2 ? cream : teal, 0, 0, 0, 1, 1, 1, 0, a);
    part(top, seam, "#ffd182", 0, 0, 0, 1, 1, 1, 0, b);
    ball(top, gold, 1.204 * Math.sin(b), 1.363, 1.204 * Math.cos(b), 0.035);
    for (let j = -2; j <= 2; j++) {
      const angle = a + j * 0.101;
      ball(
        top,
        i % 2 ? "#eda552" : cream,
        1.095 * Math.sin(angle),
        1.447 - 0.083 * Math.cos((j * 0.505 * Math.PI) / 2),
        1.095 * Math.cos(angle),
        0.018,
      );
    }
  }
  ball(top, coral, 0, 1.796, 0, 0.099, 0.065, 0.099);
  for (const s of [-1, 1])
    part(
      top,
      new T.SphereGeometry(1, 12, 8),
      s === 1 ? "#62be69" : "#aace46",
      s * 0.085,
      1.892,
      0,
      0.118,
      0.049,
      0.067,
      0,
      0,
      0.55 * s,
    );
  const stand = group(root, x + 0.39, 0.064, -0.79);
  cylinder(stand, wood, 0, 0.26, 0, 0.31, 0.51);
  for (const y of [0.074, 0.502]) cylinder(stand, gold, 0, y, 0, 0.328, 0.053);
  cylinder(stand, teal, 0, 0.286, 0, 0.321, 0.376);
  ball(stand, cream, 0, 0.295, 0.315, 0.121, 0.114, 0.032);
  for (const s of [-1, 1])
    ball(stand, wood, s * 0.043, 0.296, 0.346, 0.019, 0.036, 0.017);
  const puddle = group(root, x, 0.092, 0.25);
  // One shoreline shared by the dark wet edge, reflected sky and glints.
  const outline = new T.Shape();
  function shore(a: number) {
    const r =
      1 +
      0.07 * Math.sin(5 * a + 0.7) +
      0.052 * Math.cos(3 * a) +
      0.027 * Math.cos(7 * a);
    return new T.Vector2(1.29 * r * Math.cos(a), 0.89 * r * Math.sin(a));
  }
  for (let j = 0; j < 96; j++) {
    const point = shore((j * tau) / 96);
    if (j === 0) outline.moveTo(point.x, point.y);
    else outline.lineTo(point.x, point.y);
  }
  outline.closePath();
  const water = new T.ShapeGeometry(outline);
  for (const [level, shade] of ["#478a9c", "#a5e5dd", "#78bfcc"].entries()) {
    const scale = 1 - level * 0.028;
    part(
      puddle,
      water,
      shade,
      0,
      0.005 + level * 0.005,
      0,
      scale,
      scale,
      1,
      -Math.PI / 2,
    );
  }
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.36) * tau) / 8,
      pt = shore(a).multiplyScalar(0.87);
    ball(puddle, "#dbfff4", pt.x, 0.019, -pt.y, 0.059, 0.005, 0.013);
    ball(puddle, "#dbfff4", pt.x + 0.096, 0.019, -pt.y, 0.013, 0.005, 0.013);
  }
  const duck = group(puddle, 0, 0.091, 0.587);
  ball(duck, gold, 0, 0, 0, 0.152, 0.1, 0.099);
  ball(duck, "#ffc630", 0.067, 0.12, 0, 0.101);
  ball(duck, coral, 0.161, 0.098, 0.016, 0.063, 0.023, 0.063);
  for (const d of [-1, 1]) {
    ball(duck, "#492e38", 0.109, 0.145, d * 0.085, 0.017);
    ball(duck, "#ffe67f", -0.029, 0.016, d * 0.071, 0.085, 0.05, 0.034);
  }
  const wake = group(puddle, 0, 0.024, 0.587);
  part(wake, ring, "#dcffff", 0, 0, 0, 0.211, 0.144, 0.033, Math.PI / 2);
  const sideFX = [-1, 1].map((s) => {
    const hit = group(puddle, s * 0.565, 0.026, 0);
    const ringlet = group(hit);
    part(ringlet, ring, "#cefcff", 0, 0, 0, 1, 1, 0.25, Math.PI / 2);
    const spray = group(hit);
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8;
      ball(
        spray,
        j % 2 ? "#81ddef" : "#e8ffff",
        Math.sin(a),
        0.38 + 0.14 * (j % 3),
        Math.cos(a),
        0.072,
        0.11,
        0.072,
      );
    }
    return { hit, ringlet, spray };
  });
  const mist = group(puddle, 0, 0, -0.35);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4;
    ball(
      mist,
      i % 2 ? "#d6ffff" : "#78d6f4",
      Math.sin(a),
      0.093 * Math.cos(4 * a),
      Math.cos(a),
      0.019,
      0.057,
      0.019,
    );
  }
  let spinAt = -Infinity,
    jumpAt = -Infinity,
    first = 0,
    readyAt = 0,
    rotation = 0,
    active = false;
  function reset() {
    active = false;
    duck.rotation.set(0, 0, 0);
    spinAt = jumpAt = -Infinity;
    rotation = first = 0;
    puddle.visible = false;
  }
  reset();
  function spin(t: number, still: boolean) {
    if (!active) return;
    if (still) {
      rotation += Math.PI / 5;
      spinAt = -Infinity;
    } else {
      rotation = top.rotation.y;
      spinAt = t;
    }
  }
  function splash(n: number, t: number, still: boolean) {
    if (!active) return;
    first = n;
    jumpAt = still ? t : Math.max(t, readyAt);
    if (still) duck.rotation.y = n ? 0 : Math.PI;
  }
  function pick(ray: T.Raycaster) {
    if (!active) return -1;
    if (ray.intersectObject(top, true).length) return 2;
    for (let i = 0; i < 2; i++)
      if (ray.intersectObject(actors[2 + i].actor, true).length) return i;
    if (ray.intersectObject(duck, true).length) return first ? 0 : 1;
    const point = ray
      .intersectObject(puddle, true)
      .find((hit) => hit.object.parent === puddle);
    return point ? (point.point.x > x ? 1 : 0) : -1;
  }
  function update(
    t: number,
    rain: boolean,
    sharing: boolean,
    elapsed: number,
    still: boolean,
  ) {
    active = sharing && rain;
    readyAt = t + Math.max(0, 1.9 - elapsed);
    shade.visible = stand.visible = rain;
    puddle.visible = active;
    if (!rain) return;
    const f = active ? smooth(elapsed, 0, 1.18) : 0;
    stand.position.x = x + 0.39 + 1.12 * f;
    shade.position.set(
      T.MathUtils.lerp(x + 0.39, x, f),
      0.26 + 0.28 * Math.sin(Math.PI * f),
      T.MathUtils.lerp(stand.position.z, -0.03, f),
    );
    umbrella.scale.setScalar(0.57 + 0.43 * f);
    umbrella.rotation.z = 0.15 * (1 - f);
    umbrella.rotation.x = -0.41 * f;
    top.rotation.y =
      rotation + (spinAt === -Infinity ? 0 : tau * smooth(t - spinAt, 0, 1.16));
    if (!active) return;
    puddle.scale.setScalar(0.001 + 0.999 * f);
    const age = still ? 10 : t - spinAt;
    const v = smooth(age, 0.16, 0.96);
    mist.visible = v > 0 && v < 1;
    mist.position.y = 1.56 * (1 - v) + 0.43 * Math.sin(Math.PI * v);
    mist.rotation.y = top.rotation.y * 0.32;
    mist.scale.set(1 + v * 0.84, 1, 1 + v * 0.84);
    const wave = Math.sin(Math.PI * v);
    const beat = still ? 0 : Math.sin(Math.PI * smooth(t - jumpAt, 0.42, 1.83));
    if (!still) {
      const turn = (first ? 0 : Math.PI) + 0.29 * Math.sin(t * 1.23);
      duck.rotation.y =
        jumpAt === -Infinity
          ? 0.29 * Math.sin(t * 1.23)
          : T.MathUtils.lerp(
              0.29 * Math.sin(t * 1.23),
              turn,
              smooth(t - jumpAt, 0, 0.47) - smooth(t - jumpAt, 1.22, 1.88),
            );
    }
    duck.rotation.z = still
      ? 0
      : 0.095 * Math.sin(t * 3.51) + 0.37 * beat * Math.sin(t * 14);
    duck.position.y = 0.091 + 0.094 * beat;
    duck.position.x = 0.21 * wave;
    wake.position.x = duck.position.x;
    wake.scale.setScalar(1 + 0.48 * beat + 0.14 * wave);
    for (let n = 0; n < 2; n++) {
      const { hit, ringlet, spray } = sideFX[n];
      const pet = actors[n + 2],
        side = n ? 1 : -1;
      const u = still ? Infinity : t - jumpAt - (n === first ? 0 : 0.56);
      const hop = Math.max(0, 1 - ((u - 0.32) / 0.226) ** 2);
      const impact = smooth(u, 0.48, 0.61) - smooth(u, 0.61, 0.84);
      const arc = smooth(u, 0.52, 1.12);
      hit.visible = arc > 0 && arc < 1;
      ringlet.scale.setScalar(0.18 + 0.52 * arc);
      ringlet.scale.y *= 1 - arc;
      ringlet.scale.z *= 0.91;
      spray.scale.set(
        0.28 + 0.45 * arc,
        Math.sin(arc * Math.PI),
        0.28 + 0.45 * arc,
      );
      if (elapsed < 1.9) continue;
      const respond = still && jumpAt !== -Infinity && n === first;
      pet.actor.position.y += hop * (n ? 0.189 : 0.241) - impact * 0.039;
      pet.actor.rotation.y += side * 0.23 * wave;
      pet.signal(-side * (respond ? 1 : Math.max(hop, wave)));
      pet.look(-side * beat, 0.18 * wave);
      if (hop > 0) pet.actor.userData.action = n === first ? "splash" : "reply";
      if (impact > 0) pet.emote(n ? "sing" : "dance");
    }
  }
  return {
    x,
    shade,
    stand,
    top,
    duck,
    puddle,
    sideFX,
    mist,
    reset,
    update,
    spin,
    splash,
    pick,
    snapshot() {
      return {
        first,
        rotation: top.rotation.y,
        splashed: jumpAt !== -Infinity,
      };
    },
    restore(saved: { first: number; rotation: number; splashed: boolean }) {
      first = saved.first;
      rotation = saved.rotation;
      jumpAt = saved.splashed ? -10 : -Infinity;
      duck.rotation.y = saved.splashed && !first ? Math.PI : 0;
    },
  };
}
