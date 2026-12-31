import * as T from "three";
import { workshop, cream, gold, wood, coral } from "./workshop";
import type { CartFeed } from "../gallery/artistCart";
const jade = "#14615a",
  ink = "#452038",
  ease = T.MathUtils.smootherstep;
export function trolleyKey(d: CartFeed | null) {
  return d ? JSON.stringify(d.works.map((p) => [p.id, p.image])) : "";
}
export function artistTrolley(parent: T.Group, d: CartFeed) {
  const k = workshop(),
    { root, group, box, cylinder, part, ball, ring, shade } = k;
  parent.add(root);
  root.position.z = 3.6;
  const base = group(root, -0.53, 0, 0);
  const span = 1.33 * d.works.length + 0.22;
  box(base, wood, 0, 0.81, 0, span, 0.27, 1.17);
  box(base, gold, 0, 0.96, 0, span + 0.07, 0.072, 1.19);
  box(base, jade, 0, 1.044, 0, span + 0.09, 0.115, 1.22);
  box(base, jade, 0, 0.79, 0.598, span - 0.1, 0.186, 0.042);
  shade(base, 0, 0.036, 0, span + 1.36, 1.91);
  const wheels: T.Group[] = [];
  for (const s of [-1, 1]) {
    const x = s * (span / 2 - 0.403);
    for (const side of [-1, 1]) {
      const wheel = group(base, x, 0.398, side * 0.455);
      wheels.push(wheel);
      part(wheel, ring, ink, 0, 0, 0, 0.347, 0.347, 0.754);
      part(wheel, ring, gold, 0, 0, 0.053, 0.308, 0.308, 0.31);
      for (let a = 0; a < 4; a++)
        box(wheel, wood, 0, 0, 0, 0.61, 0.061, 0.084, 0, 0, (a * Math.PI) / 4);
      ball(wheel, gold, 0, 0, 0.064, 0.106, 0.106, 0.071);
    }
    cylinder(base, wood, s * (span * 0.5 - 0.056), 2.116, -0.399, 0.069, 2.21);
    for (const y of [1.173, 2.814, 3.143])
      cylinder(base, gold, s * (span * 0.5 - 0.056), y, -0.399, 0.095, 0.077);
    ball(base, gold, s * (span * 0.5 - 0.056), 3.307, -0.399, 0.108);
  }
  const roof = group(base, 0, 3.009, -0.03);
  const panels = 4 * d.works.length + 1;
  const step = (span + 0.316) / panels;
  for (let i = 0; i < panels; i++) {
    const x = (i - (panels - 1) / 2) * step,
      c = i % 2 ? cream : jade;
    box(roof, c, x, 0.105, 0, step + 0.009, 0.117, 1.335, 0.212);
    ball(roof, c, x, -0.034, 0.635, step * 0.513, 0.176, 0.078);
    ball(roof, gold, x, -0.068, 0.709, 0.025);
  }
  const crest = group(roof, 0, 0.181, 0.58);
  ball(crest, coral, 0, 0, 0, 0.303, 0.251, 0.084);
  for (let i = 0; i < 6; i++)
    ball(
      crest,
      cream,
      0.105 * Math.sin((i * Math.PI) / 3),
      0.105 * Math.cos((i * Math.PI) / 3),
      0.079,
      0.071,
      0.071,
      0.038,
    );
  ball(crest, gold, 0, 0, 0.119, 0.069);
  const hitch = span * 0.5;
  box(base, wood, hitch + 0.326, 0.903, 0.139, 0.84, 0.085, 0.092, 0, 0, -0.19);
  ball(base, gold, hitch + 0.719, 0.831, 0.139, 0.097);
  const mochi = k.companion(base, "#88c850", 0.948, 0, "Sprout");
  mochi.actor.position.set(hitch + 1.018, 0.052, 0.048);
  const panels3D = d.works.map((work, i) => {
    const x = (i - (d.works.length - 1) / 2) * 1.33;
    const seat = group(base, x, 1.79, 0);
    box(seat, wood, 0, 0, 0, 1.235, 1.364, 0.162);
    box(seat, gold, 0, 0, 0.086, 1.156, 1.281, 0.033);
    box(seat, cream, 0, 0, 0.111, 1.109, 1.226, 0.033);
    const back = group(seat, 0, 0, 0.135);
    for (const s of [-1, 1])
      box(back, "#957653", s * 0.097, 0, 0, 0.115, 0.259, 0.04, 0, 0, s * 0.41);
    const print = new T.Mesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    print.position.z = 0.171;
    seat.add(print);
    print.visible = false;
    let disposed = false;
    if (typeof document !== "undefined") {
      const tex = new T.TextureLoader().load(
        work.image,
        (texture) => {
          if (disposed || texture !== print.material.map) return;
          const ratio = texture.image.width / texture.image.height;
          print.scale.set(
            Math.min(1.028, 1.129 * ratio),
            Math.min(1.129, 1.028 / ratio),
            1,
          );
          print.visible = true;
          back.visible = false;
        },
        undefined,
        () => {
          if (!disposed) back.rotation.z = Math.PI / 2;
        },
      );
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      print.material.map = tex;
    }
    const clasp = group(seat, 0, 0.649, 0.189);
    box(clasp, jade, 0, 0, 0, 0.222, 0.108, 0.081);
    part(clasp, ring, gold, 0, 0.066, 0, 0.065, 0.089, 0.079);
    const marker = group(base, x, 0.804, 0.644);
    for (let n = 0; n <= i; n++)
      ball(marker, gold, (n - i / 2) * 0.12, 0, 0, 0.043);
    const tag = group(seat, 0, -0.679, 0.212);
    box(tag, coral, 0, 0, 0, 0.395, 0.166, 0.065);
    ball(tag, cream, 0, 0, 0.046, 0.075, 0.056, 0.032);
    for (const side of [-1, 1])
      ball(tag, ink, side * 0.029, 0, 0.078, 0.011, 0.022, 0.008);
    return {
      seat,
      tag,
      print,
      dispose() {
        disposed = true;
        print.visible = false;
        print.material.map?.dispose();
        print.material.map = null;
        print.material.dispose();
        print.geometry.dispose();
      },
    };
  });
  k.finish();
  let start = -1,
    changed = -1,
    pick = -1;
  const before = panels3D.map(() => 0),
    weights = before.slice();
  let drag = 0,
    offset = 0,
    previous = -1;
  function update(data: CartFeed, t: number, still: boolean) {
    if (start < 0) start = t;
    if (pick !== data.index) {
      changed = t;
      pick = data.index;
      weights.forEach((v, i) => (before[i] = v));
    }
    const arrive = still ? 1 : ease(t - start, 0, 1.21);
    const u = still ? 1 : ease(t - changed, 0, 0.411);
    const dt = previous < 0 ? 0 : Math.max(0, t - previous);
    previous = t;
    offset = still
      ? 0
      : T.MathUtils.lerp(offset, drag, 1 - Math.exp(-dt * (drag ? 24 : 12)));
    const slide = offset;
    root.position.x = -6.15 * (1 - arrive) + slide;
    wheels.forEach((w) => (w.rotation.z = -root.position.x / 0.391));
    const moving = arrive < 0.999;
    const nod = still
      ? 0
      : Math.sin(Math.PI * ease(t - Math.max(start + 1, changed), 0.14, 0.73));
    mochi.walk(moving, arrive * 6.15);
    mochi.look(moving ? 0.58 : -0.8 + 0.17 * pick, moving ? 0.11 : 0.21);
    mochi.emote(moving ? "idle" : nod > 0.3 ? "happy" : "curious");
    mochi.signal(moving ? -0.39 : -0.84 * nod);
    mochi.actor.rotation.y = 1.39 - 1.83 * ease(arrive, 0.68, 1);
    mochi.actor.position.y = 0.052 + 0.125 * nod;
    k.moves.forEach((move) => move(still ? 1 : t));
    roof.rotation.z = 0.024 * Math.sin(arrive * Math.PI * 6) * (1 - arrive);
    panels3D.forEach(({ seat, tag }, i) => {
      const raised = (weights[i] = T.MathUtils.lerp(
        before[i],
        i === pick ? 1 : 0,
        u,
      ));
      seat.position.set(
        (i - (panels3D.length - 1) / 2) * 1.33,
        1.79 + raised * 0.118,
        0.031 + raised * 0.674,
      );
      seat.scale.setScalar(1 + 0.086 * raised);
      seat.rotation.x = -0.136 + 0.092 * raised;
      seat.rotation.z = 0.024 * (i - pick) * (1 - raised);
      tag.visible = raised > 0.5;
    });
  }
  function hit(ray: T.Raycaster) {
    const closest = ray
      .intersectObjects([...panels3D.map((p) => p.seat), mochi.actor], true)
      .find(({ object }) => {
        for (let a: T.Object3D | null = object; a && a !== root; a = a.parent)
          if (!a.visible) return false;
        return true;
      });
    if (!closest) return -1;
    if (mochi.actor.getObjectById(closest.object.id)) return -2;
    return panels3D.findIndex((p) => !!p.seat.getObjectById(closest.object.id));
  }
  function release(data: CartFeed, ray: T.Raycaster, dx: number, dy: number) {
    drag = 0;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy)))
      data.select(data.index + (dx < 0 ? 1 : -1));
    else if (Math.hypot(dx, dy) < 9) {
      const n = hit(ray);
      if (n === -2) data.back();
      else if (n === data.index) data.open();
      else if (n >= 0) data.select(n);
    }
  }
  return {
    root,
    panels3D,
    wheels,
    mochi,
    update,
    hit,
    release,
    drag(dx: number) {
      drag = T.MathUtils.clamp(dx, -0.45, 0.45);
    },
    dispose() {
      root.removeFromParent();
      panels3D.forEach((p) => p.dispose());
      k.dispose();
    },
  };
}
