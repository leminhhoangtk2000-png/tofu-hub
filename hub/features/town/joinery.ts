import * as T from "three";
import { cream, gold, teal, coral, wood, type workshop } from "./workshop";

// The mat and tools share the bench's local XY plane. The open area around
// the mat changes with aspect, leaving the full photograph unobstructed.
export function joinery(k: ReturnType<typeof workshop>, parent: T.Group) {
  const { group, box, cylinder, ball, part, ring, shade, cone } = k;
  const floor = group(parent, 0, 0, -0.255);
  const planks = group(floor);
  box(planks, "#82452b", 0, 0, -0.075, 22, 17, 0.075);
  for (let i = -8; i <= 8; i++) {
    box(planks, wood, 0, i, 0, 21, 0.995, 0.1);
    for (const s of [-1, 1])
      box(planks, "#d89258", 0, i + s * 0.475, 0.051, 20, 0.013, 0.007);
  }
  const shadow = (
    parent: T.Group,
    x: number,
    y: number,
    width: number,
    height: number,
    z = 0.061,
  ) => {
    const base = group(parent, x, y, z);
    base.rotation.x = Math.PI / 2;
    shade(base, 0, 0, 0, width, height);
    return base;
  };
  const under = shadow(floor, 0, 0, 5.7, 4.9);
  const drawer = shadow(floor, 0, 0, 5, 2.15);
  const guide = group(floor);
  const yuki = k.companion(guide, "#fff0dc", 0.68, 0.35, "Frost");
  shadow(guide, 0.03, 0.12, 1.68, 0.75);
  const ruler = group(floor);
  shadow(ruler, 0.04, -0.06, 0.86, 4.58);
  box(ruler, "#a65b25", 0, 0, 0.111, 0.369, 3.8, 0.101);
  box(ruler, "#efb65a", 0, 0, 0.165, 0.336, 3.76, 0.034);
  for (let i = -22; i <= 22; i++) {
    const length = i % 5 ? 0.083 : 0.18;
    box(
      ruler,
      "#66322d",
      -0.159 + length / 2,
      i * 0.079,
      0.188,
      length,
      0.015,
      0.008,
    );
  }
  part(ruler, ring, gold, 0.079, 1.71, 0.201, 0.043, 0.043, 0.119);
  const pens = group(floor);
  for (const [i, c] of [coral, teal, gold].entries()) {
    const pen = group(pens, 0.226 * i, -0.08 * i, 0.15);
    pen.rotation.z = (1 - i) * 0.074;
    shadow(pen, 0.021, -0.045, 0.41, 2.39, -0.086);
    cylinder(pen, c, 0, 0, 0, 0.073, 1.54);
    cylinder(pen, gold, 0, -0.72, 0, 0.079, 0.117);
    cylinder(pen, cream, 0, -0.827, 0, 0.071, 0.111);
    part(pen, cone, cream, 0, 0.892, 0, 0.072, 0.253, 0.072);
    part(pen, cone, c, 0, 0.99, 0, 0.028, 0.102, 0.028);
  }
  const shears = group(floor);
  shadow(shears, 0, 0, 1.25, 2.71);
  for (const s of [-1, 1]) {
    const blade = group(shears, 0, 0, s * 0.019 + 0.138);
    blade.rotation.z = s * 0.225;
    box(blade, "#ffe0a1", 0, 0.323, 0, 0.093, 1.174, 0.033);
    part(blade, cone, "#ffe0a1", 0, 0.969, 0, 0.049, 0.171, 0.016);
    part(
      blade,
      ring,
      s === 1 ? coral : teal,
      s * 0.053,
      -0.438,
      0.014,
      0.134,
      0.19,
      0.212,
    );
  }
  ball(shears, gold, 0, 0, 0.184, 0.087, 0.087, 0.032);
  const thread = group(floor);
  for (let i = 0; i < 3; i++) {
    const spool = group(thread, 0.55 * (i - 1), 0.12 * (i % 2), 0.19);
    shadow(spool, 0, -0.06, 0.91, 0.87, -0.12);
    ball(spool, [teal, coral, "#7360b5"][i], 0, 0, 0, 0.258, 0.258, 0.154);
    for (const r of [0.18, 0.22])
      part(spool, ring, cream, 0, 0, 0.09, r, r, 0.026);
    ball(spool, cream, 0, 0, 0.15, 0.143, 0.143, 0.035);
    ball(spool, "#6c4334", 0, 0, 0.181, 0.075, 0.075, 0.022);
  }
  function pose(
    wide: boolean,
    width: number,
    height: number,
    selected: number,
    pulse: number,
    value: number,
    safeTop: number,
    flip=0,
  ) {
    planks.scale.set(Math.max(1, width / 18), Math.max(1, height / 14), 1);
    under.position.set(wide ? -0.7 : 0, wide ? -0.09 : 0.47, 0.062);
    drawer.position.set(wide ? 1.69 : 0, wide ? -0.061 : -1.31, 0.063);
    drawer.rotation.z = wide ? Math.PI / 2 : 0;
    const tall = height > 5.94 && !wide;
    guide.visible = tall || width > (wide ? 7.25 : 5.95);
    const fit = tall ? T.MathUtils.clamp((safeTop - 1.77) / 1.41, 0.46, 1) : 1;
    guide.scale.setScalar(fit);
    shears.scale.setScalar(fit);
    guide.position.set(
      tall ? -0.38 : wide ? -3.03 : -2.46,
      tall ? 1.77 : 0.27,
      0.128,
    );
    const bob = Math.sin(pulse * Math.PI);
    yuki.actor.position.y = 0.08 * bob + .122*flip;
    yuki.actor.rotation.set(
      -0.16 * bob - .22*flip,
      tall ? (selected - 1.5) * 0.146 : 0.46,
      0.09 * bob + .18*flip,
    );
    yuki.look(tall ? (selected - 1.5) * 0.38 : 0.68, -0.51 + 0.26 * value + .62*flip);
    yuki.signal(flip>.03?-flip:pulse > 0.21 ? 1 : 0);
    yuki.emote(flip>.48 || pulse > 0.21 ? "happy" : "curious");
    ruler.position.set(wide ? 2.61 : 2.15, 0.21, 0);
    ruler.rotation.z = -0.14;
    pens.position.set(wide ? -3.22 : -2.43, -1.25, 0);
    pens.rotation.z = -0.36;
    shears.position.set(
      tall ? 0.88 : wide ? 3.37 : 2.91,
      tall ? 1.8 + 0.79 * fit : -0.39,
      0,
    );
    shears.rotation.z = tall ? -0.62 : 0.37;
    thread.position.set(
      tall ? -0.63 : wide ? 3.94 : 3.31,
      tall ? -2.17 : 1.23,
      0,
    );
    thread.rotation.z = -0.188;
  }
  return { pose, guide, head: yuki.body };
}
