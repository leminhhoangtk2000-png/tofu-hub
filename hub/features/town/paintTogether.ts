import * as T from "three";
import { cardPaper, palettes, stroke } from "./postcard";
import { cream, wood, gold, teal, coral, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Actor = ReturnType<Kit["companion"]>;
const ease = T.MathUtils.smootherstep;
export function paintTogether(
  k: Kit,
  pets: Actor[],
  spot: T.Vector3,
  compact: boolean,
) {
  const { group, box, cylinder, ball, part } = k;
  const root = group(k.root, spot.x, 0, spot.z);
  root.visible = false;
  root.rotation.y = compact ? 0 : 0.325;
  // Stitched oval mat, with brass clasps to hold the paper in the breeze.
  const mat = group(root, 0, 0.063, 0.28);
  cylinder(mat, "#813d35", 0, 0, 0, 2.12, 0.041, 1.48);
  cylinder(mat, "#f6a25c", 0, 0.019, 0, 2.085, 0.026, 1.445);
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    box(
      mat,
      cream,
      1.98 * Math.sin(a),
      0.035,
      1.36 * Math.cos(a),
      0.119,
      0.011,
      0.029,
      0,
      a,
    );
  }
  const frame = group(root, 0, 1.36, -0.28);
  frame.rotation.x = compact ? -0.74 : -1;
  box(frame, wood, 0, 0, 0, 2.14, 1.51, 0.12);
  box(frame, gold, 0, 0, 0.061, 2.06, 1.43, 0.033);
  box(frame, cream, 0, 0, 0.085, 2.01, 1.38, 0.032);
  const paper = cardPaper();
  const map = paper.canvas ? new T.CanvasTexture(paper.canvas) : null;
  if (map) {
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
  }
  const sheet = new T.Mesh(
    new T.PlaneGeometry(1.89, 1.26),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  );
  sheet.position.z = 0.11;
  const card = group(frame);
  card.add(sheet);
  box(card, cream, 0, 0, 0.093, 1.976, 1.356, 0.026);
  let close = false,
    lift = 0,
    startLift = 0,
    liftedAt = -99;
  function inspect(t: number) {
    if (!active || path.length !== 3 || busy) return false;
    close = !close;
    liftedAt = t;
    startLift = lift;
    return true;
  }
  const tray = group(root, 0, 0.24, 1.12);
  box(tray, wood, 0, 0, 0, 2.16, 0.21, 0.79);
  box(tray, teal, 0, 0.11, 0, 2.06, 0.058, 0.71);
  for (const s of [-1, 1]) {
    box(root, wood, s * 0.62, 0.61, -0.37, 0.104, 1.1, 0.13);
    box(root, wood, s * 0.62, 0.36, 0.08, 0.107, 0.67, 0.124, 0.48);
    box(
      frame,
      teal,
      s * 0.735,
      0.649,
      0.121,
      0.193,
      0.165,
      0.048,
      0,
      0,
      s * 0.13,
    );
    ball(frame, gold, s * 0.735, 0.658, 0.151, 0.042);
  }
  const pots = [-1, 0, 1].map((s, i) => {
    const well = group(tray, 0.675 * s, 0.213, 0);
    cylinder(well, cream, 0, 0, 0, 0.31, 0.16);
    cylinder(well, gold, 0, 0.078, 0, 0.316, 0.035);
    const shades = palettes.map((row) => {
      const item = group(well);
      ball(item, row[i][1], 0, 0.084, 0, 0.27, 0.083, 0.27);
      ball(item, cream, -0.108, 0.156, -0.056, 0.051, 0.014, 0.028);
      return item;
    });
    return { well, shades };
  });
  const pen = group(root);
  cylinder(pen, coral, 0, 0.37, 0, 0.047, 0.444);
  cylinder(pen, gold, 0, 0.168, 0, 0.064, 0.125);
  part(pen, k.cone, "#5a3027", 0, 0.069, 0, 0.067, 0.142, 0.067, Math.PI);
  ball(pen, cream, 0, 0.609, 0, 0.055);
  const drops = palettes.flatMap((row) =>
    row.map(([, c]) => {
      const g = group(pen);
      ball(g, c, 0, 0.012, 0, 0.042, 0.057, 0.042);
      return g;
    }),
  );
  const stars = Array.from({ length: 8 }, (_, i) => {
    const g = group(frame);
    box(g, cream, 0, 0, 0, 0.045, 0.19, 0.04);
    box(g, gold, 0, 0, 0, 0.14, 0.042, 0.04);
    return g;
  });
  const origins = [new T.Vector3(), new T.Vector3()];
  const target = new T.Vector3(),
    tip = new T.Vector3();
  let path = "",
    at = -99,
    since = 0,
    still = false,
    active = false,
    busy = false;
  function begin(t: number, reduced: boolean, saved = "", enlarged = false) {
    close = enlarged;
    lift = startLift = Number(close);
    liftedAt = -99;
    active = true;
    path = saved;
    since = saved ? t - 2 : t;
    still = reduced;
    busy = false;
    at = -99;
    origins.forEach((p, i) => p.copy(pets[i].actor.position));
  }
  function pick(i: number, t: number) {
    if (
      !active ||
      busy ||
      path.length >= 3 ||
      !Number.isInteger(i) ||
      i < 0 ||
      i > 2
    )
      return false;
    path += i;
    at = t;
    busy = !still;
    return true;
  }
  function animate(
    t: number,
    ambient: boolean,
    hearts: T.Group[],
    bloom: T.Group,
  ) {
    root.visible = active || ambient;
    if (!root.visible) return;
    bloom.visible = false;
    const opening = still ? 1 : ease(t, liftedAt, liftedAt + 0.53);
    lift = active ? T.MathUtils.lerp(startLift, Number(close), opening) : 0;
    card.scale.setScalar(1 + (compact ? 1.06 : 0.72) * lift);
    card.position.set(
      compact ? 0 : 0.093 * lift,
      (compact ? -0.44 : -0.335) * lift,
      1.95 * lift,
    );
    card.rotation.z = still ? 0 : Math.sin(Math.PI * opening) * 0.09;
    const preview = (t % 16) - 2.7;
    const time = active ? t - since : preview;
    const skip = active && still;
    const appear = skip
      ? 1
      : ease(time, 0, 0.79) * (active ? 1 : 1 - ease(time, 8, 9.1));
    root.scale.setScalar(0.001 + appear * 0.999);
    const sample = Math.floor(t / 96);
    const draft = active
      ? path
      : [0, 1, 2]
          .map((j) => (sample + j) % 3)
          .join("")
          .slice(
            0,
            Math.max(0, Math.min(3, Math.floor((time - 0.79) / 2.17) + 1)),
          );
    const age = skip
      ? 10
      : active
        ? t - at
        : time - 0.79 - (draft.length - 1) * 2.17;
    const layer = draft.length - 1,
      index = Number(draft.at(-1) ?? 0);
    if (active && age >= 2.12) busy = false;
    const painting = layer >= 0 && age < 2.12;
    const finish = draft.length === 3 && !painting;
    const next = Math.min(2, painting ? layer : draft.length);
    const u = painting ? T.MathUtils.clamp((age - 0.93) / 0.97, 0, 1) : 1;
    if (paper.update(draft, u)) map.needsUpdate = true;
    pots.forEach(({ well, shades }, i) => {
      well.position.y =
        0.213 +
        (painting && index === i
          ? 0.09 * Math.sin(Math.PI * ease(age, 0, 0.51))
          : 0);
      shades.forEach((g, j) => (g.visible = j === next));
    });
    drops.forEach((g, i) => (g.visible = i === layer * 3 + index));
    pen.visible = !finish;
    const pass = painting ? ease(age, 0.42, 0.94) : 0;
    const dip = painting ? Math.sin(Math.PI * ease(age, 0, 0.53)) : 0;
    tip.set(0.95, 0.75, 0.74);
    tip.lerp(target.set((index - 1) * 0.675, 0.65, 1.12), dip);
    const cursor = stroke(Math.max(0, layer), u);
    frame.updateMatrix();
    target
      .set((cursor.x / 720 - 0.5) * 1.78, (0.5 - cursor.y / 480) * 1.16, 0.146)
      .applyMatrix4(frame.matrix);
    tip.lerp(target, pass * (1 - ease(age, 1.89, 2.12)));
    tip.y += 0.23 * Math.sin(pass * Math.PI);
    tip.z += 0.64 * Math.sin(pass * Math.PI);
    pen.position.copy(tip);
    const hand = pass * (1 - ease(age, 1.89, 2.12));
    pen.rotation.set(-0.16 + hand * 0.67, 0, 0.27 + hand * 0.72);
    stars.forEach((g, i) => {
      const wave = skip ? 0 : ease(age, 1.91, 2.72);
      g.visible = finish && wave > 0 && wave < 1;
      if (g.visible) {
        const a = (i * Math.PI) / 4;
        g.position.set(
          (1 + wave * 0.35) * Math.cos(a),
          (0.74 + wave * 0.24) * Math.sin(a),
          0.22,
        );
        g.scale.setScalar(Math.sin(Math.PI * wave));
      }
    });
    for (let i = 0; i < 2; i++) {
      const pet = pets[i],
        a = pet.actor,
        s = i ? 1 : -1;
      const greeting =
        skip || !finish
          ? 0
          : Math.sin(Math.PI * ease(age, 2.12, 2.87) * (i ? 2 : 1));
      const reach = painting ? (i ? 1 - pass : pass) : 0;
      target
        .set(
          s * (1.49 - 0.09 * reach),
          0.108 + 0.19 * Math.abs(greeting),
          0.48 + 0.18 * reach,
        )
        .applyAxisAngle(up, root.rotation.y)
        .add(spot);
      if (active) a.position.copy(origins[i]);
      a.position.lerp(target, appear);
      a.rotation.y = T.MathUtils.lerp(
        a.rotation.y,
        root.rotation.y - s * (finish ? 0.71 : 0.39 + 0.19 * reach),
        appear,
      );
      pet.look(-s * 0.54, compact ? 0.22 : 0.46);
      pet.signal(-s * reach);
      pet.walk(appear < 0.93);
      pet.emote(finish ? "happy" : reach > 0.5 ? "curious" : "idle");
      a.userData.action = finish
        ? "admire postcard"
        : painting
          ? i
            ? "pass brush"
            : "paint"
          : "choose paint";
      const heart = hearts[i];
      heart.visible = finish && appear > 0.91;
      heart.position.copy(a.position);
      heart.position.y += i ? 1.91 : 1.52;
    }
  }
  const up = new T.Vector3(0, 1, 0);
  return {
    root,
    frame,
    pen,
    pots,
    begin,
    pick,
    animate,
    card,
    inspect,
    get close() {
      return close;
    },
    get path() {
      return path;
    },
    get busy() {
      return busy;
    },
    get active() {
      return active;
    },
    reset() {
      active = false;
      close = false;
      lift = 0;
      busy = false;
      root.visible = false;
    },
    hit(ray: T.Raycaster) {
      if (
        active &&
        !busy &&
        path.length === 3 &&
        ray.intersectObject(card, true).length
      )
        return 3;
      return root.visible && path.length < 3 && !busy
        ? pots.findIndex(
            ({ well }) => ray.intersectObject(well, true).length > 0,
          )
        : -1;
    },
    dispose() {
      map?.dispose();
      sheet.material.dispose();
      sheet.geometry.dispose();
    },
  };
}
