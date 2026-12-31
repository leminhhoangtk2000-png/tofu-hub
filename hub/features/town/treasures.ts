import * as T from "three";
import { workshop, wood, cream, gold, coral, teal, violet } from "./workshop";
import { trailSecret } from "./trailSecrets";
import { costume } from "./cast";
import { trail } from "../events/trail";
export type TrailFeed = {
  kind: "hunt";
  step: number;
  done: boolean;
  flip: boolean;
  miss: number;
  n: number;
  opened?: number;
  next?: () => void;
  hint?: boolean;
  pick: (i: number) => void;
};
export function treasures(step: number) {
  const k = workshop(),
    { root, box, group, cylinder, ball, shade, part, ring, cone } = k;
  const dusk = "#32365c",
    leaf = "#32765a",
    ink = "#5f3930",
    aqua = "#65d7ee",
    honey = "#ffcb58";
  const colour = [leaf, violet, "#b73f46", teal][step];
  root.position.set(0, 0, 2.15);
  const card = step === 3;
  function treasure(g: T.Group, i: number) {
    switch (i) {
      case 0:
        part(g, cone, gold, 0, 0.42, 0, 0.44, 0.65, 0.44);
        cylinder(g, honey, 0, 0.13, 0, 0.46, 0.09);
        ball(g, ink, 0, 0.063, 0, 0.11);
        part(g, ring, wood, 0, 0.78, 0, 0.14);
        break;
      case 1:
        ball(g, "#da823e", 0, 0.39, 0, 0.368, 0.457, 0.368);
        ball(g, ink, 0, 0.66, 0, 0.426, 0.241, 0.426);
        box(g, wood, 0.015, 0.902, 0, 0.078, 0.26, 0.09, 0, 0, -0.31);
        ball(g, "#70bb5a", 0.23, 0.955, 0, 0.213, 0.097, 0.124);
        for (let j = -2; j <= 2; j++)
          ball(g, wood, j * 0.124, 0.693, 0.405 - Math.abs(j) * 0.05, 0.043);
        break;
      case 2:
        ball(g, cream, 0, 0.31, 0, 0.238, 0.36, 0.238);
        ball(g, coral, 0, 0.682, 0, 0.49, 0.334, 0.49);
        for (let j = -1; j < 2; j++)
          ball(
            g,
            cream,
            j * 0.265,
            0.82 - Math.abs(j) * 0.16,
            0.429,
            0.083,
            0.081,
            0.055,
          );
        break;
      case 3:
        cylinder(g, honey, 0, 0.49, 0, 0.149, 0.93);
        cylinder(g, coral, 0, 0.09, 0, 0.155, 0.16);
        cylinder(g, gold, 0, 0.2, 0, 0.156, 0.09);
        part(g, cone, cream, 0, 1.1, 0, 0.15, 0.292, 0.15);
        ball(g, dusk, 0, 1.23, 0, 0.055);
        break;
      case 4:
        box(g, "#ffa39c", 0, 0.246, 0, 0.748, 0.46, 0.396);
        box(g, "#4482bc", -0.089, 0.246, 0, 0.405, 0.487, 0.415);
        box(g, cream, -0.09, 0.26, 0.21, 0.255, 0.111, 0.016);
        break;
      case 5:
        ball(g, wood, 0, 0.392, 0, 0.116, 0.47, 0.116);
        cylinder(g, gold, 0, 0.789, 0, 0.169, 0.344);
        for (let j = -1; j < 2; j++)
          ball(
            g,
            j === 0 ? aqua : "#397dc9",
            0.105 * j,
            1.029,
            0,
            0.112,
            0.297 - 0.059 * Math.abs(j),
            0.137,
          );
        break;
      case 6:
        part(g, ring, gold, 0, 0.924, 0, 0.214);
        ball(g, coral, 0, 0.5, 0, 0.428, 0.444, 0.428);
        for (let j = -2; j <= 2; j++)
          cylinder(
            g,
            j === 0 ? honey : "#ff9740",
            0,
            0.5 + 0.124 * j,
            0,
            0.435 - 0.034 * j * j,
            0.061,
          );
        for (const h of [0.069, 0.93]) cylinder(g, gold, 0, h, 0, 0.22, 0.114);
        break;
      case 7:
        cylinder(g, teal, 0, 0.32, 0, 0.442, 0.499);
        for (const h of [0.08, 0.57]) cylinder(g, cream, 0, h, 0, 0.474, 0.097);
        for (let j = 0; j < 10; j++)
          ball(
            g,
            gold,
            0.44 * Math.sin(0.628 * j),
            0.33,
            0.44 * Math.cos(0.628 * j),
            0.04,
            0.195,
            0.04,
          );
        box(g, wood, 0, 0.74, 0, 0.86, 0.057, 0.057, 0, 0, 0.23);
        ball(g, coral, 0.41, 0.84, 0, 0.1);
        break;
      case 8:
        box(g, violet, 0, 0.358, 0, 0.69, 0.653, 0.667);
        box(g, "#b294ee", 0, 0.656, 0, 0.762, 0.151, 0.744);
        box(g, honey, 0, 0.371, 0, 0.12, 0.756, 0.77);
        for (const s of [-1, 1])
          part(
            g,
            ring,
            gold,
            s * 0.122,
            0.821,
            0,
            0.14,
            0.095,
            0.119,
            0,
            0,
            s * 0.41,
          );
        break;
    }
  }
  function seal(g: T.Group, i: number) {
    ball(g, [leaf, violet, coral][i], 0, 0, 0, 0.247, 0.247, 0.045);
    part(g, ring, gold, 0, 0, 0.028, 0.227);
    const mini = group(g, 0, -0.138, 0.072);
    mini.scale.setScalar(0.264);
    treasure(mini, [1, 5, 6][i]);
  }
  const secrets: ReturnType<typeof trailSecret>[] = [];
  const fraction = [0, 0, 0];
  let held = -1,
    drag = 0,
    hover = -1;
  const stands: T.Group[] = [],
    toys: T.Group[] = [],
    seals: T.Group[] = [];
  const shell = ["Sprout", "Frost", "Ember", "Bubble"][step];
  const pet = k.companion(root, costume(shell).color, 0.96, 0.35, shell);
  const paper = group(root, 0, card ? 2.1 : 0.891, card ? 0.8 : 1.057);
  const folds: T.Group[] = [],
    tracks: T.Group[] = [];
  let birth: number | undefined;
  if (card) {
    const cottage = group(paper, 0, -0.762, 0.251);
    const trees = group(paper, 0, -0.54, 0.208);
    folds.push(trees, cottage);
    box(paper, cream, 0, 0, 0, 4.17, 2.74, 0.131);
    box(paper, "#6dc2d7", 0, 0, 0.078, 3.936, 2.51, 0.055);
    ball(paper, honey, 1.179, 0.662, 0.123, 0.413, 0.413, 0.075);
    for (const x of [-1.24, -0.91, -0.68, 0.16, 0.414])
      ball(
        paper,
        cream,
        x,
        0.744 + Math.sin(x * 7) * 0.061,
        0.134,
        0.244,
        0.111,
        0.056,
      );
    for (const s of [-1, 1]) {
      ball(
        paper,
        s < 0 ? leaf : "#7bbf65",
        s * 0.744,
        -0.71,
        0.17,
        1.18,
        0.53,
        0.083,
      );
      for (const x of [1.09, 1.561]) {
        box(trees, wood, s * x, 0.24, 0, 0.087, 0.484, 0.095);
        for (let i = 0; i < 3; i++) {
          const size = 0.31 - 0.058 * i;
          part(
            trees,
            cone,
            ["#296a56", "#348667", "#6cae71"][i],
            s * x,
            0.446 + i * 0.188,
            0,
            size,
            0.46,
            size * 0.91,
          );
        }
      }
    }
    box(cottage, cream, 0, 0.385, 0.101, 1.13, 0.77, 0.235);
    box(cottage, wood, 0, 0.23, 0.25, 0.288, 0.46, 0.068);
    ball(cottage, gold, 0.08, 0.2, 0.294, 0.025);
    box(cottage, wood, 0.34, 0.984, 0.032, 0.15, 0.495, 0.149);
    box(cottage, coral, 0.34, 1.201, 0.032, 0.196, 0.08, 0.178);
    for (const s of [-1, 1]) {
      box(cottage, wood, s * 0.351, 0.423, 0.23, 0.286, 0.334, 0.068);
      box(cottage, honey, s * 0.351, 0.423, 0.27, 0.24, 0.29, 0.043);
      box(cottage, cream, s * 0.351, 0.423, 0.306, 0.022, 0.29, 0.025);
      box(cottage, cream, s * 0.351, 0.423, 0.306, 0.24, 0.025, 0.025);
      box(
        cottage,
        coral,
        0.321 * s,
        0.867,
        0.128,
        0.786,
        0.217,
        0.54,
        0,
        0,
        -s * 0.42,
      );
      for (let j = 0; j < 5; j++)
        ball(
          cottage,
          "#b44438",
          s * (0.077 + j * 0.136),
          0.887 - 0.062 * j,
          0.389,
          0.086,
          0.078,
          0.037,
        );
    }
    ball(cottage, cream, 0, 0.804, 0.193, 0.401, 0.237, 0.13);
    ball(cottage, dusk, 0, 0.806, 0.325, 0.187, 0.12, 0.025);
    for (const s of [-1, 1])
      ball(cottage, cream, s * 0.065, 0.802, 0.349, 0.018, 0.041, 0.012);
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.337;
      if (Math.abs(x) < 0.57) continue;
      const flower = group(paper, x, -0.82 + 0.13 * Math.sin(i * 4), 0.38);
      for (let j = 0; j < 5; j++)
        ball(
          flower,
          i % 2 ? cream : coral,
          0.059 * Math.cos(j * 1.257),
          0.059 * Math.sin(j * 1.257),
          0,
          0.046,
        );
      ball(flower, gold, 0, 0, 0.026, 0.041);
    }
    const back = group(paper);
    back.rotation.y = Math.PI;
    box(back, wood, 0.317, 0, 0.081, 0.028, 2.11, 0.023);
    for (let i = 0; i < 4; i++)
      box(back, wood, 1.145, -0.187 - i * 0.231, 0.082, 1.216, 0.023, 0.023);
    for (let i = 0; i < 3; i++)
      seal(group(back, -1.445 + i * 0.627, 0.29, 0.083), i);
    for (let j = 0; j < 8; j++) {
      const g = group(
        back,
        -1.6 + j * 0.22,
        -0.64 + 0.128 * Math.sin(1.13 * j),
        0.09,
      );
      tracks.push(g);
      g.rotation.z = -1.37 + 0.45 * Math.cos(j);
      ball(g, ink, 0, 0, 0, 0.064, 0.045, 0.01);
      for (let n = -1; n <= 1; n++)
        ball(g, ink, n * 0.049, 0.083 - 0.024 * Math.abs(n), 0, 0.021);
    }
    box(back, teal, 1.44, 0.691, 0.082, 0.648, 0.77, 0.043);
    ball(back, cream, 1.44, 0.69, 0.113, 0.25, 0.248, 0.04);
    for (const s of [-1, 1])
      ball(back, dusk, 1.44 + s * 0.092, 0.71, 0.17, 0.032);
  } else {
    cylinder(root, wood, 0, 1.685, -1.025, 0.85, 0.876);
    cylinder(root, gold, 0, 2.116, -1.025, 0.886, 0.085);
    cylinder(root, colour, 0, 2.174, -1.025, 0.863, 0.066);
    for (const side of [-1, 1]) {
      const x = side * 1.986;
      for (const h of [0.228, 0.944]) ball(root, gold, x, h, 0.967, 0.055);
      box(root, ink, x, 0.59, 0.961, 0.57, 0.377, 0.066);
      box(root, wood, x, 0.59, 1.007, 0.49, 0.313, 0.05);
      ball(root, gold, x, 0.59, 1.067, 0.073);
      const deco = group(root, x, 1.415, -1.18);
      if (step === 0) {
        cylinder(deco, "#c76339", 0, 0.263, 0, 0.367, 0.524);
        cylinder(deco, cream, 0, 0.508, 0, 0.404, 0.104);
        for (let n = -2; n <= 2; n++) {
          const sprig = group(deco, 0, 0.51, 0);
          sprig.rotation.z = n * 0.369;
          ball(
            sprig,
            n % 2 ? leaf : "#81bc4a",
            0,
            0.643,
            0,
            0.142,
            0.657,
            0.137,
          );
          if (n % 2 === 0) ball(sprig, honey, 0, 1.263, 0, 0.088);
        }
      } else if (step === 1) {
        for (let j = 0; j < 3; j++) {
          const book = group(deco, 0, 0.134 + j * 0.275, 0);
          book.rotation.y = side * (j - 1) * 0.28;
          box(book, [teal, coral, honey][j], 0, 0, 0, 0.95, 0.262, 0.739);
          box(book, cream, 0, 0, 0.357, 0.806, 0.131, 0.034);
        }
        const jar = group(deco, 0, 0.83, 0);
        cylinder(jar, side > 0 ? coral : teal, 0, 0.217, 0, 0.242, 0.433);
        cylinder(jar, gold, 0, 0.437, 0, 0.258, 0.083);
      } else {
        cylinder(deco, gold, 0, 0.966, 0, 0.056, 1.93);
        for (let n = 0; n < 5; n++)
          ball(
            deco,
            n % 2 ? coral : honey,
            0.225 * Math.sin(n * 2.2),
            1.866 + n * 0.134,
            0,
            0.16,
          );
        for (let n = 0; n < 3; n++)
          ball(root, honey, side * (1.51 + n * 0.271), 1.245, 1.054, 0.067);
      }
    }
    box(root, wood, 0, 0.605, 0, 4.925, 1.184, 1.932);
    box(root, gold, 0, 1.18, 0, 5.024, 0.121, 2.006);
    box(root, colour, 0, 1.301, 0, 5.079, 0.207, 2.105);
    box(paper, cream, 0, 0, 0, 2.686, 0.731, 0.106);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.566,
        stand = group(root, x, 1.406, 0.305);
      stands.push(stand);
      secrets.push(trailSecret(k, stand, step, i));
      cylinder(stand, gold, 0, 0.062, 0, 0.629, 0.12);
      cylinder(stand, cream, 0, 0.14, 0, 0.602, 0.088);
      shade(stand, 0, 0.19, 0, 0.944, 0.731);
      const toy = group(stand, 0, 0.2, 0);
      toys.push(toy);
      treasure(toy, i + step * 3);
      part(paper, ring, "#bc9567", (i - 1) * 0.699, 0, 0.064, 0.238);
      const mark = group(paper, (i - 1) * 0.699, 0, 0.081);
      seal(mark, i);
      seals.push(mark);
    }
  }
  const sparks = Array.from({ length: 18 }, (_, i) => {
    const g = group(root);
    box(g, [cream, gold, coral, aqua][i % 4], 0, 0, 0, 0.073, 0.134, 0.04);
    return g;
  });
  k.finish();
  let start = -20,
    wrong = -20,
    last = 0,
    got = false,
    angle = 0,
    prev = 0;
  function update(f: TrailFeed, t: number, still: boolean) {
    if (f.done && !got) {
      start = t;
      got = true;
    }
    if (f.n !== last) {
      wrong = t;
      last = f.n;
    }
    const age = t - start,
      u = still ? 1 : T.MathUtils.smootherstep(age, 0, 0.83);
    const shake = still ? 0 : Math.max(0, 1 - (t - wrong) / 0.59);
    const pop = still ? 0 : Math.sin(Math.PI * u);
    if (card) {
      birth ??= t;
      angle = T.MathUtils.lerp(
        angle,
        f.flip ? Math.PI : 0,
        still ? 1 : 1 - Math.exp(-8 * Math.max(0, t - prev)),
      );
      if (held === 3)
        angle = (f.flip ? Math.PI : 0) + (f.flip ? -1 : 1) * Math.PI * drag;
      paper.rotation.y = angle;
      folds.forEach((g, i) => {
        const intro = still
          ? 1
          : T.MathUtils.smootherstep(
              t - birth,
              0.26 + 0.1 * i,
              0.98 + 0.14 * i,
            );
        const open = intro * (1 - T.MathUtils.smootherstep(angle, 0.07, 1.53));
        g.rotation.x = (1 - open) * 1.39;
        g.scale.z = 0.085 + 0.915 * open;
      });
      tracks.forEach(
        (g, i) =>
          (g.visible =
            angle > 1.54 &&
            (still || angle > Math.PI - 0.84 * Math.exp(-0.51 * i))),
      );
      paper.rotation.x = -0.131;
      paper.position.y = 2.04 + (still ? 0 : 0.069 * Math.sin(2 * t));
    }
    const dt = Math.max(0, t - prev);
    prev = t;
    toys.forEach((g, i) => {
      const open = got || !!((f.opened ?? 7) & (1 << i));
      const u0 = open ? 1 : i === held ? drag : 0;
      fraction[i] =
        still || i === held ? u0 : T.MathUtils.damp(fraction[i], u0, 10, dt);
      secrets[i].update(
        fraction[i],
        t,
        !got && !!f.hint && trail[step].answer === i,
        still,
      );
      g.visible = fraction[i] > 0.13;
      g.scale.setScalar(Math.min(1, fraction[i] * 1.42));
      const win = got && i === trail[step].answer;
      g.position.y =
        0.222 +
        (win ? 0.47 * pop : 0) +
        (still ? 0 : 0.041 * Math.sin(t * 2 + i));
      g.rotation.z =
        f.miss === i ? shake * Math.sin((t - wrong) * 32) * 0.41 : 0;
      g.rotation.y =
        (win ? u * 2 * Math.PI : 0) +
        (still ? 0 : 0.326 * Math.sin(t * 1.7 + i));
      const mark = seals[i];
      mark.visible = i < step || (i === step && got && u > 0.06);
      if (i === step && got) {
        const land = T.MathUtils.smootherstep(u, 0.06, 0.92);
        const arc = Math.sin(land * Math.PI);
        mark.position.set(
          T.MathUtils.lerp(
            (trail[step].answer - 1) * 1.566,
            (i - 1) * 0.699,
            land,
          ),
          1.32 * (1 - land) + 0.38 * arc,
          0.081 + 0.48 * arc,
        );
        mark.rotation.z = 0.52 * arc;
        mark.scale.setScalar(
          (1 + arc * 0.57) * T.MathUtils.smoothstep(u, 0.06, 0.24),
        );
      }
    });
    pet.actor.position.set(
      card ? -1.756 : 0,
      card ? 0.132 : 2.177 + pop * 0.26,
      card ? 1.5 : -1.025,
    );
    pet.actor.rotation.z = shake * 0.22;
    const focus = card
      ? -1
      : got || f.hint
        ? trail[step].answer
        : held >= 0
          ? held
          : hover;
    pet.look(focus >= 0 ? focus - 1 : 0, focus >= 0 ? -0.26 : 0);
    pet.signal(pop > 0.1 ? 1 : focus >= 0 ? focus - 1 : 0);
    pet.emote(got || card ? "happy" : "curious");
    sparks.forEach((g, i) => {
      const v = (age - 0.31) / 1.161;
      g.visible = !still && v > 0 && v < 1;
      if (!g.visible) return;
      g.position.set(
        (i % 2 ? 1 : -1) * v * (1.16 + i * 0.105),
        1.16 + (6 + (i % 4)) * v - 9 * v * v,
        1.27 + v * 0.27,
      );
      g.rotation.set(v * i, 0, v * 11 + i);
    });
    k.moves.forEach((fn) => fn(still ? 1 : t));
  }
  function locate(ray: T.Raycaster) {
    if (card) return ray.intersectObject(paper, true).length ? 3 : -1;
    // A stable plane keeps the target under the finger when the cover retracts.
    const local = ray.ray
      .clone()
      .applyMatrix4(root.matrixWorld.clone().invert());
    const point = local.intersectPlane(
      new T.Plane(new T.Vector3(0, 0, 1), -0.8),
      new T.Vector3(),
    );
    if (point && point.y >= 1.39 && point.y <= 3.09) {
      const i = Math.round(point.x / 1.566) + 1;
      if (i >= 0 && i < 3) return i;
    }
    return -1;
  }
  function cancel() {
    held = -1;
    drag = 0;
  }
  return {
    root,
    stands,
    toys,
    seals,
    paper,
    update,
    folds,
    tracks,
    secrets,
    fraction,
    begin(ray: T.Raycaster, f: TrailFeed) {
      cancel();
      if (!f.done || card) held = locate(ray);
    },
    move(ray: T.Raycaster, dx: number, dy: number, span: number, f: TrailFeed) {
      hover = locate(ray);
      if (held === 3) {
        drag = Math.min(1, Math.abs(dx) / Math.max(1, span * 2));
        return "grabbing";
      }
      if (held >= 0 && !((f.opened ?? 7) & (1 << held))) {
        drag = T.MathUtils.clamp(
          (step === 0 ? Math.abs(dx) : dy) / Math.max(1, span),
          0,
          1,
        );
        return "grabbing";
      }
      return f.done
        ? ray.intersectObject(paper, true).length
          ? "pointer"
          : ""
        : hover >= 0
          ? "pointer"
          : "";
    },
    cancel,
    release(ray: T.Raycaster, f: TrailFeed, tap: boolean) {
      const i = held,
        progress = drag;
      cancel();
      if (tap) this.hit(ray, f);
      else if (i === 3) {
        if (progress > 0.33) f.pick(-1);
      } else if (
        progress >= 0.56 &&
        i >= 0 &&
        !f.done &&
        !((f.opened ?? 7) & (1 << i))
      )
        f.pick(i);
    },
    hit(ray: T.Raycaster, f: TrailFeed) {
      if (f.done && !card) {
        if (ray.intersectObject(paper, true).length) f.next?.();
        return;
      }
      const i = locate(ray);
      if (i >= 0) f.pick(card ? -1 : i);
    },
    dispose() {
      root.removeFromParent();
      k.dispose();
    },
  };
}
