import * as T from "three";
import { technique } from "../arena/cues";
import { SKILLS, type Skill } from "../arena/rules";
import type { Duel } from "./feed";
import { cream, gold, coral, teal, type workshop } from "./workshop";

type Kit = ReturnType<typeof workshop>;

// Enamel charms on a brass pin. The shapes also distinguish similar colours.
function charm(k: Kit, parent: T.Group, skill: Skill) {
  const { group, ball, box, part, cylinder, ring, cone } = k;
  const g = group(parent, 0, 0.215, 0);
  const blue = "#2793e5",
    plum = "#8542bf",
    pink = "#fa4976";
  function bar(
    x: number,
    y: number,
    w: number,
    h: number,
    a: number,
    c = cream,
    z = 0.02,
  ) {
    box(g, c, x, y, z, w, h, 0.064, 0, 0, a);
  }
  function hoop(r: number, c: string, z = 0) {
    part(g, ring, c, 0, 0, z, r, r, 0.24);
  }
  function star(n: number, c: string) {
    for (let j = 0; j < n; j++) bar(0, 0, 0.065, 0.345, (j * Math.PI) / n, c);
    ball(g, cream, 0, 0, 0.063, 0.071);
  }
  switch (skill) {
    case "Bonk":
    case "Crush":
      bar(-0.035, -0.038, 0.048, 0.293, -0.48, "#7d3831");
      box(
        g,
        skill === "Bonk" ? coral : plum,
        0.034,
        0.087,
        0.024,
        0.276,
        0.14,
        0.15,
        0,
        0,
        -0.48,
      );
      for (const s of [-1, 1])
        bar(
          0.034 + s * 0.093,
          0.087 - s * 0.049,
          0.026,
          0.152,
          -0.48,
          gold,
          0.079,
        );
      if (skill === "Crush")
        bar(-0.015, 0.049, 0.075, 0.075, 0.31, cream, 0.09);
      break;
    case "Shield":
    case "Counter":
      ball(g, gold, 0, 0.02, 0, 0.172, 0.167, 0.072);
      ball(
        g,
        skill === "Shield" ? blue : plum,
        0,
        0.02,
        0.034,
        0.147,
        0.142,
        0.064,
      );
      part(g, cone, gold, 0, -0.11, 0, 0.118, 0.142, 0.06, Math.PI);
      if (skill === "Shield") bar(0, 0.016, 0.089, 0.089, 0.785, cream, 0.105);
      else
        for (const s of [-1, 1])
          bar(s * 0.045, 0.014, 0.052, 0.135, s * 0.82, cream, 0.105);
      break;
    case "Recharge":
    case "Drain":
      ball(
        g,
        skill === "Recharge" ? teal : pink,
        0,
        -0.044,
        0,
        0.136,
        0.132,
        0.111,
      );
      cylinder(g, gold, 0, 0.108, 0, 0.062, 0.107);
      cylinder(g, cream, 0, 0.145, 0, 0.078, 0.032);
      bar(0, -0.04, 0.143, 0.041, 0, cream, 0.109);
      if (skill === "Recharge") bar(0, -0.04, 0.041, 0.143, 0, cream, 0.109);
      break;
    case "Overdrive":
    case "Burst":
      star(skill === "Overdrive" ? 3 : 4, skill === "Overdrive" ? gold : coral);
      if (skill === "Overdrive") hoop(0.121, coral);
      break;
    case "Dash":
    case "Pierce":
      if (skill === "Pierce") {
        bar(0, 0, 0.041, 0.337, -0.7, blue);
        part(g, cone, cream, 0.072, 0.09, 0, 0.086, 0.22, 0.088, 0, 0, -0.7);
        bar(-0.057, -0.064, 0.178, 0.04, -0.7, gold);
      } else
        for (const x of [-0.077, 0.055])
          for (const s of [-1, 1])
            bar(x, s * 0.069, 0.065, 0.195, s * 0.75, x < 0 ? gold : coral);
      break;
    case "Pulse":
    case "Focus":
      hoop(0.144, skill === "Pulse" ? blue : plum);
      ball(g, gold, 0, 0, 0.037, 0.06);
      if (skill === "Pulse") hoop(0.085, cream);
      else
        for (let i = 0; i < 4; i++)
          bar(
            0.15 * Math.cos((i * Math.PI) / 2),
            0.15 * Math.sin((i * Math.PI) / 2),
            0.082,
            0.039,
            (i * Math.PI) / 2,
            cream,
            0.045,
          );
  }
  g.name = skill;
  g.visible = false;
  return g;
}

export function standRelay(
  k: Kit,
  crowd: T.Group,
  tokens: Map<string, T.Group[]>,
) {
  const { group, ball, cylinder, part, ring } = k;
  const root = group(crowd),
    cushion = group(root),
    mount = group(cushion, 0, 0.067, 0);
  root.visible = false;
  cylinder(cushion, gold, 0, -0.025, 0, 0.197, 0.047);
  ball(cushion, "#a52955", 0, 0.008, 0, 0.236, 0.078, 0.236);
  part(cushion, ring, gold, 0, 0.012, 0, 0.229, 0.229, 0.235, Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ball(
      cushion,
      cream,
      0.203 * Math.cos(a),
      0.048,
      0.203 * Math.sin(a),
      0.013,
    );
  }
  const icons = new Map<string, T.Group>(
    SKILLS.map((s) => [s, charm(k, mount, s)]),
  );
  let current: T.Group | undefined,
    last = "",
    from = 2,
    to = 2,
    location = 2,
    start = 0,
    launchHeight = 0,
    duration = 0;
  function update(
    d: Duel,
    t: number,
    u: number,
    reduced: boolean,
    captured?: string,
  ) {
    const symbol = d.game === "Chess" ? captured : technique(d.frame);
    if (
      !d.seat ||
      d.reel ||
      d.lesson ||
      !d.frame ||
      !symbol ||
      d.winner !== undefined
    ) {
      root.visible = false;
      last = "";
      return;
    }
    const stamp = JSON.stringify([d.key, d.game, d.index, symbol]);
    const target =
      d.spectator != null && d.spectator >= 0 && d.spectator <= 4
        ? d.spectator
        : 2;
    const direct = reduced || (!d.paused && d.duration < 0.58);
    if (last !== stamp) {
      if (current) current.visible = false;
      current = icons.get(symbol);
      if (!current) {
        const source = tokens.get(symbol)?.[0];
        if (!source) {
          root.visible = false;
          last = "";
          return;
        }
        current = source.clone();
        current.position.set(0, 0, 0);
        current.rotation.set(0, 0, 0);
        current.scale.setScalar(1);
        mount.add(current);
        icons.set(symbol, current);
      }
      current.visible = true;
      last = stamp;
      from = d.paused || direct ? target : d.frame.actor === 0 ? 0 : 4;
      to = target;
      start = t;
      launchHeight = 0;
      duration = 0;
    } else if (to !== target) {
      launchHeight = (root.position.y - 0.036) / 0.43;
      from = location;
      to = target;
      start = t;
      duration = 0.29 + 0.092 * Math.abs(to - from);
    }
    const p = direct
      ? 1
      : duration
        ? T.MathUtils.clamp((t - start) / duration, 0, 1)
        : d.paused
          ? 1
          : T.MathUtils.clamp((u - 0.42) / 0.56, 0, 1);
    location = T.MathUtils.lerp(from, to, T.MathUtils.smoothstep(p, 0, 1));
    const lift =
      launchHeight * (1 - p) + 4 * p * (1 - p) * (1 - launchHeight * 0.5);
    if (p === 1) {
      from = to;
      launchHeight = 0;
    }
    const reveal =
      direct || d.paused || duration
        ? 1
        : T.MathUtils.smoothstep(u, 0.35, 0.54);
    root.visible = reveal > 0.001;
    root.scale.setScalar(reveal);
    root.position.set(
      (location - 2) * 0.79,
      0.036 + 0.43 * lift,
      0.607 + 0.135 * lift,
    );
    cushion.rotation.set(
      0.14 * lift,
      0.22 * (2 - location),
      0.17 * Math.sin(2 * Math.PI * p) * Math.sign(to - from),
    );
    mount.rotation.x = d.game === "Chess" ? 0 : -0.46;
    mount.rotation.y = lift * 0.67 * Math.sign(to - from);
    return root.visible ? location : undefined;
  }
  function hit(ray: T.Raycaster) {
    if (!root.visible || !current || root.scale.x < 0.5) return false;
    return (
      ray.intersectObjects(cushion.children, false).length > 0 ||
      ray.intersectObject(current, true).length > 0
    );
  }
  return { root, mount, update, hit };
}
