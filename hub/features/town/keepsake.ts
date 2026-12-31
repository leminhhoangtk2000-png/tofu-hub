import * as T from "three";
import { workshop, cream, gold, coral, wood } from "./workshop";
import { wrapInk } from "./studio";
export type KeepsakeFeed = {
  kind: "keepsake";
  image: string;
  quote: string;
  step: number;
  advance: () => void;
};
export function keepsake() {
  const k = workshop(),
    { group, root, part, ring, box, cylinder, ball, companion } = k;
  const pine = "#257169",
    wine = "#813a45",
    velvet = "#a8414c",
    night = "#312741";
  root.position.set(0, 0, 2.71);
  cylinder(root, wood, 0, 0.382, 0, 3.01, 0.76, 1.96);
  cylinder(root, gold, 0, 0.761, 0, 3.035, 0.075, 1.98);
  cylinder(root, pine, 0, 0.825, 0, 2.986, 0.075, 1.929);
  for (let j = 0; j < 32; j++) {
    const a = (j * Math.PI) / 16;
    ball(root, cream, 2.83 * Math.sin(a), 0.869, 1.82 * Math.cos(a), 0.037);
  }
  const chest = group(root, 0, 0.873, 0),
    lid = group(chest, 0, 0.625, -1.025);
  box(chest, wine, 0, 0.1, 0, 3.17, 0.2, 2.11);
  box(chest, velvet, 0, 0.263, 0, 2.96, 0.22, 1.921);
  for (const s of [-1, 1]) {
    box(chest, wood, s * 1.5, 0.368, 0, 0.141, 0.518, 2.07);
    box(chest, wood, 0, 0.368, s * 0.98, 3.13, 0.518, 0.14);
    box(chest, gold, 0, 0.51, s * 1.055, 3.14, 0.055, 0.033);
    box(chest, gold, s * 1.57, 0.51, 0, 0.036, 0.055, 2.089);
    for (const r of [-1, 1]) {
      box(chest, gold, 1.447 * s, 0.361, 1.031 * r, 0.222, 0.478, 0.093);
      ball(chest, wine, 1.447 * s, 0.342, 1.088 * r, 0.05);
    }
    box(lid, gold, s * 0.994, 0.12, 1.026, 0.171, 0.3, 2.14);
    for (let j = 0; j < 5; j++)
      ball(lid, wine, s * 0.994, 0.27, 0.17 + j * 0.417, 0.034);
  }
  box(lid, wood, 0, 0.12, 1.025, 3.194, 0.249, 2.124);
  box(lid, wine, 0, -0.012, 1.025, 2.82, 0.035, 1.828);
  box(lid, pine, 0, 0.243, 1.026, 1.801, 0.073, 1.913);
  for (const side of [-1, 1]) {
    const y = side === 1 ? 0.302 : -0.047;
    part(lid, ring, gold, 0, y, 1.025, 0.663, 0.663, 0.193, Math.PI / 2);
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4;
      box(
        lid,
        n % 2 ? cream : gold,
        0.287 * Math.sin(a),
        y,
        1.025 + 0.287 * Math.cos(a),
        0.121,
        0.059,
        n % 2 ? 0.261 : 0.441,
        0,
        a,
      );
    }
    ball(lid, coral, 0, y, 1.025, 0.177, 0.102, 0.177);
  }
  const lock = group(lid, 0, 0, 2.124);
  box(lock, gold, 0, -0.038, 0, 0.455, 0.456, 0.091);
  ball(lock, night, 0, -0.051, 0.06, 0.128, 0.128, 0.053);
  ball(lock, gold, 0, -0.051, 0.131, 0.078);
  const card = group(chest);
  box(card, cream, 0, 0, 0, 2.56, 1.704, 0.058);
  for (const s of [-1, 1]) {
    box(card, coral, 0, s * 0.797, 0.031, 2.441, 0.025, 0.013);
    box(card, gold, s * 1.216, 0, 0.031, 0.019, 1.57, 0.015);
  }
  function plane(z: number) {
    const m = new T.Mesh(
      new T.PlaneGeometry(2.34, 1.46),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    m.position.z = z;
    if (z < 0) m.rotation.y = Math.PI;
    m.visible = false;
    card.add(m);
    return m;
  }
  const photo = plane(0.045),
    note = plane(-0.045);
  let key = "",
    generation = 0;
  function clear() {
    generation++;
    for (const plane of [photo, note]) {
      plane.visible = false;
      plane.material.map?.dispose();
      plane.material.map = null;
      plane.material.needsUpdate = true;
    }
  }
  function print(d: KeepsakeFeed) {
    clear();
    if (!d.image || typeof document === "undefined") return;
    const version = generation;
    const canvas = document.createElement("canvas");
    canvas.width = 1120;
    canvas.height = 700;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fff3db";
      ctx.fillRect(0, 0, 1120, 700);
      ctx.fillStyle = "#a44a39";
      ctx.font = "bold 43px Georgia";
      ctx.fillText("Tofu Town", 68, 82);
      ctx.strokeStyle = "#287b72";
      ctx.lineWidth = 8;
      ctx.strokeRect(932, 27, 133, 119);
      ctx.fillStyle = "#287b72";
      ctx.font = "bold 66px Georgia";
      ctx.fillText("✦", 974, 109);
      let size = 55,
        lines: string[];
      do {
        ctx.font = "italic " + size + "px Georgia";
        lines = wrapInk(d.quote, (s) => ctx.measureText(s).width, 972);
        size -= 2;
      } while (lines.length * (size + 16) > 463 && size > 20);
      ctx.fillStyle = "#50322b";
      lines.forEach((line, i) => ctx.fillText(line, 69, 211 + i * (size + 16)));
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      note.material.map = tex;
      note.visible = true;
    }
    new T.TextureLoader().load(d.image, (tex) => {
      if (version !== generation) {
        tex.dispose();
        return;
      }
      tex.colorSpace = T.SRGBColorSpace;
      const ratio = tex.image.width / tex.image.height / (2.34 / 1.46);
      photo.scale.set(Math.min(1, ratio), Math.min(1, 1 / ratio), 1);
      photo.material.map = tex;
      photo.material.needsUpdate = true;
      photo.visible = true;
    });
  }
  const boba = companion(root, "#68cbef", 0.748, 1, "Bubble");
  const sparks = Array.from({ length: 12 }, (_, i) => {
    const g = group(chest);
    for (const a of [0, Math.PI / 2])
      box(g, i % 2 ? cream : gold, 0, 0, 0, 0.038, 0.169, 0.032, 0, 0, a);
    return g;
  });
  k.finish();
  let last = -1,
    began = 0,
    values = [0, 0, 0],
    from = [0, 0, 0];
  function update(d: KeepsakeFeed, t: number, still: boolean) {
    const id = JSON.stringify([d.image, d.quote]);
    if (id !== key) {
      key = id;
      print(d);
    }
    if (last !== d.step) {
      began = t;
      last = d.step;
      from = values.slice();
    }
    const phase = still ? 1 : T.MathUtils.clamp((t - began) / 0.94, 0, 1);
    for (let i = 0; i < 3; i++) {
      const p = still
        ? 1
        : T.MathUtils.smootherstep(
            phase,
            d.step === 0 ? (2 - i) * 0.19 : 0,
            d.step === 0 ? 0.6 + (2 - i) * 0.19 : 1,
          );
      values[i] = T.MathUtils.lerp(from[i], Number(d.step > i), p);
    }
    const [open, rise, turn] = values;
    const unfold = T.MathUtils.smootherstep(open, 0.38, 1);
    const shut = T.MathUtils.smootherstep(rise, 0.5, 1);
    lid.rotation.x = -1.56 * open * (1 - shut);
    lock.rotation.x = -0.94 * Math.sin(Math.PI * open);
    const lift = T.MathUtils.smootherstep(rise, 0, 0.53);
    card.position.set(
      0,
      0.414 + unfold * 0.59 + lift * 0.82 + 0.39 * Math.sin(Math.PI * rise),
      0.07 + T.MathUtils.smootherstep(rise, 0, 0.55) * 1.157,
    );
    card.rotation.set(
      -Math.PI / 2 + 0.71 * unfold + 0.59 * rise,
      Math.PI * turn,
      0,
      "XYZ",
    );
    card.visible = !!d.image;
    card.scale.setScalar(0.928 + 0.23 * rise);
    boba.actor.position.set(
      2.032,
      0.869 + (still ? 0 : 0.147 * Math.sin(phase * Math.PI)),
      0.27,
    );
    boba.actor.rotation.y = -0.74;
    boba.emote(d.step === 1 ? "happy" : "curious");
    boba.signal(d.step === 0 ? 0 : -1);
    sparks.forEach((g, i) => {
      const a = (i * Math.PI) / 6;
      g.visible = d.step === 1 && phase < 1 && phase > 0;
      g.position.set(
        Math.cos(a) * (1.39 + 0.62 * phase),
        0.62 + phase * (0.84 + 0.33 * (i % 3)),
        Math.sin(a) * 0.986,
      );
      g.scale.setScalar(Math.sin(phase * Math.PI));
      g.rotation.z = a + phase * 3;
    });
    k.moves.forEach((move) => move(t));
  }
  return {
    root,
    card,
    lid,
    photo,
    note,
    update,
    hit(ray: T.Raycaster, d: KeepsakeFeed) {
      if (d.image && ray.intersectObject(chest, true).length) d.advance();
    },
    dispose() {
      clear();
      for (const m of [photo, note]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      root.removeFromParent();
      k.dispose();
    },
  };
}
