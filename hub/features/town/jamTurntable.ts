import * as T from "three";
import { workshop, cream, gold, coral, teal, wood } from "./workshop";
import { costume } from "./cast";
import { jamModels } from "../events/sketch";

export function jamTurntable(parent: T.Group, map: T.CanvasTexture) {
  const k = workshop(),
    { root, group, box, cylinder, ball, part, ring } = k;
  root.position.y = 1.26;
  parent.add(root);
  const base = group(root),
    disc = group(root);
  const pine = "#205259",
    berry = "#8f383a";
  cylinder(base, wood, 0, 0.08, 0, 1.78, 0.16);
  cylinder(base, gold, 0, 0.18, 0, 1.73, 0.06);
  cylinder(disc, pine, 0, 0.29, 0, 1.68, 0.19);
  cylinder(disc, gold, 0, 0.4, 0, 1.71, 0.05);
  cylinder(disc, teal, 0, 0.45, 0, 1.65, 0.065);
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    ball(
      disc,
      i % 4 ? cream : coral,
      1.68 * Math.sin(a),
      0.295,
      1.68 * Math.cos(a),
      i % 4 ? 0.026 : 0.067,
    );
    ball(disc, cream, 1.53 * Math.sin(a), 0.486, 1.53 * Math.cos(a), 0.021);
  }
  // A fabric backdrop, brass arch and hanging lights frame the rotating model.
  box(base, pine, 0, 1.95, -2.08, 8.5, 4.8, 0.22);
  for (let i = -12; i <= 12; i++)
    cylinder(
      base,
      i % 2 ? "#286369" : "#316f71",
      i * 0.36,
      2,
      -1.94,
      0.25,
      4.75,
      0.13,
    );
  part(base, ring, gold, 0, 1.77, -1.68, 2.23, 2.23, 0.54);
  const glints = Array.from({ length: 14 }, (_, i) => {
    const x = (i % 2 ? 1 : -1) * (1.56 + 0.4 * (i % 3)),
      y = 0.65 + Math.floor(i / 2) * 0.52;
    const g = group(base, x, y, -1.28);
    ball(g, gold, 0, 0, 0, 0.048, 0.14, 0.035);
    ball(g, cream, 0, 0, 0, 0.115, 0.043, 0.04);
    return g;
  });
  const geo = new T.PlaneGeometry(2, 2, 64, 64);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    // Bend the whole design over the hood, preserving the centre and all four corners.
    const u = pos.getX(i),
      v = pos.getY(i);
    const x = u * Math.sqrt(1 - v * v * 0.5),
      y = v * Math.sqrt(1 - u * u * 0.5);
    const r = x * x + y * y;
    pos.setXYZ(i, 0.478 * x, 0.456 * y, 0.566 - 0.076 * r - 0.058 * r * r);
  }
  geo.computeVertexNormals();
  const fabric = new T.MeshStandardMaterial({ map, roughness: 0.92 });
  const pets = jamModels.map((shell, i) => {
    const c = costume(shell),
      pet = k.companion(disc, c.color, 1.83, i + 1, c.shell, true, false, true);
    const patch = group(pet.face);
    patch.rotation.y = Math.PI;
    part(
      patch,
      ring,
      [pine, berry, "#49376c"][i],
      0,
      0,
      0.407,
      0.488,
      0.466,
      0.53,
    );
    for (let j = 0; j < 44; j++) {
      const a = (j * Math.PI) / 22;
      part(
        patch,
        k.sphere,
        j % 11 ? cream : gold,
        0.489 * Math.cos(a),
        0.466 * Math.sin(a),
        0.46,
        0.012,
        j % 11 ? 0.023 : 0.032,
        0.011,
        0,
        0,
        a,
      );
    }
    const print = new T.Mesh(geo, fabric);
    patch.add(print);
    return pet;
  });
  k.finish();
  let yaw = Math.PI,
    target = yaw,
    index = -1,
    since = 0,
    last = 0,
    turns = 0;
  let hold: { id: number; x: number; y: number; angle: number } | undefined;
  function flip() {
    const nearest = Math.round(target / Math.PI) * Math.PI;
    target = nearest + (target < nearest ? -Math.PI : Math.PI);
  }
  return {
    root,
    disc,
    pets,
    begin(id: number, x: number, y: number) {
      hold = { id, x, y, angle: yaw };
      target = yaw;
    },
    move(id: number, x: number, width: number) {
      if (hold?.id === id)
        yaw = target =
          hold.angle + (2 * Math.PI * (x - hold.x)) / Math.max(1, width);
    },
    release(id: number, x: number, y: number) {
      if (hold?.id !== id) return;
      if (Math.hypot(x - hold.x, y - hold.y) < 8) flip();
      hold = undefined;
    },
    cancel(id: number) {
      if (hold?.id === id) hold = undefined;
    },
    update(model: number, turn: number, t: number, still: boolean) {
      if (index !== model) {
        since = t;
        index = model;
      }
      if (turn !== turns) {
        turns = turn;
        flip();
      }
      yaw = still
        ? target
        : T.MathUtils.damp(yaw, target, 8, Math.max(0, t - last));
      last = t;
      disc.rotation.y = yaw;
      const bounce = still
        ? 0
        : Math.sin(Math.PI * T.MathUtils.smootherstep(t - since, 0, 0.57));
      const front = (1 + Math.cos(yaw)) / 2;
      pets.forEach((p, i) => {
        p.actor.visible = i === model;
        p.actor.position.y = 0.48 + 0.23 * bounce;
        p.emote(front > 0.75 ? "happy" : "idle");
      });
      k.moves.forEach((fn) => fn(still ? 0 : t));
      pets[model].face.rotation.x = 0.155 - 0.42 * front;
      glints.forEach((g, i) =>
        g.scale.setScalar(
          still ? 0.84 : 0.78 + 0.24 * Math.sin(3 * t + i * 7) + bounce * 0.42,
        ),
      );
    },
    dispose() {
      parent.remove(root);
      geo.dispose();
      fabric.dispose();
      k.dispose();
    },
  };
}
