import * as T from "three";
import { workshop, wood, cream, coral, gold, teal } from "./workshop";
import { jamTurntable } from "./jamTurntable";
import { costume } from "./cast";
import { inks, type JamFeed } from "../events/sketch";
export function sketchDesk(parent: T.Group) {
  const k = workshop(),
    { root, group, box, ball, cylinder, part, ring, companion } = k;
  parent.add(root);
  root.position.z = 1.24;
  const dark = "#462d48",
    mint = "#275d61";
  const table = group(root);
  box(table, wood, 0, 0.55, 0, 8.3, 1.1, 5.98);
  box(table, "#dc8d4c", 0, 1.09, 0, 8.38, 0.24, 6.04);
  box(table, mint, 0, 1.225, 0, 7.98, 0.05, 5.63);
  const book = group(root, 0, 1.26, 0);
  box(book, coral, 0, 0.04, 0, 4.3, 0.08, 4.27);
  box(book, cream, 0, 0.124, 0, 4.18, 0.14, 4.16);
  for (let i = 0; i < 12; i++)
    part(
      book,
      ring,
      gold,
      -1.84 + i * 0.33,
      0.171,
      -2.03,
      0.046,
      0.15,
      0.15,
      0,
      Math.PI / 2,
    );
  const geo = new T.PlaneGeometry(4, 4);
  const mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const page = new T.Mesh(geo, mat);
  page.rotation.x = -Math.PI / 2;
  page.position.y = 0.204;
  book.add(page);
  const tin = group(root),
    lid = group(tin, 0, 0.22, -1.49);
  box(tin, dark, 0, 0, 0, 1.52, 0.26, 3.14);
  box(tin, gold, 0, 0.11, 0, 1.47, 0.08, 3.06);
  box(tin, mint, 0, 0.15, 0, 1.4, 0.061, 2.99);
  box(lid, teal, 0, 0.08, 1.49, 1.54, 0.23, 3.18);
  box(lid, gold, 0, 0.203, 1.49, 1.43, 0.03, 3.04);
  box(lid, mint, 0, 0.224, 1.49, 1.35, 0.023, 2.96);
  box(lid, cream, 0, 0.256, 1.49, 1.06, 0.066, 0.82);
  box(lid, dark, 0, 0.3, 1.49, 0.85, 0.047, 0.58);
  for (const s of [-1, 1]) {
    ball(lid, cream, s * 0.177, 0.329, 1.49, 0.066, 0.026, 0.138);
    for (let i = -1; i <= 1; i++)
      ball(lid, gold, i * 0.36, 0.244, 1.49 + s * 1.06, 0.052, 0.021, 0.052);
  }
  box(lid, gold, 0, 0.05, 3.1, 0.46, 0.27, 0.097);
  const pens = inks.map((c, i) => {
    const pen = group(tin, (i - 2) * 0.266, 0.264, 0);
    cylinder(pen, c, 0, 0, 0, 0.114, 2.08);
    cylinder(pen, gold, 0, -1.05, 0, 0.119, 0.179);
    cylinder(pen, "#ffa799", 0, -1.215, 0, 0.112, 0.18);
    part(pen, k.cone, cream, 0, 1.182, 0, 0.114, 0.326);
    part(pen, k.cone, c, 0, 1.356, 0, 0.049, 0.135);
    pen.rotation.x = -Math.PI / 2;
    return pen;
  });
  const pet = costume("Sprout"),
    artist = companion(root, pet.color, 0.92, 1, pet.shell);
  artist.actor.position.set(2.99, 1.26, -1.3);
  artist.actor.rotation.x = -0.65;
  const jar = group(root, 3.05, 1.26, 1.17);
  cylinder(jar, cream, 0, 0.319, 0, 0.46, 0.63);
  cylinder(jar, coral, 0, 0.65, 0, 0.485, 0.115);
  cylinder(jar, dark, 0, 0.709, 0, 0.414, 0.018);
  part(jar, ring, cream, 0.485, 0.38, 0, 0.26, 0.232, 0.48);
  for (let i = 0; i < 3; i++)
    ball(jar, cream, 0.13 * i - 0.16, 0.73, 0, 0.071, 0.03, 0.063);
  const eraser = group(root);
  eraser.rotation.y = -0.2;
  box(eraser, coral, 0, 0.05, 0, 0.94, 0.105, 0.4);
  box(eraser, cream, 0.04, 0.12, 0, 0.57, 0.045, 0.416);
  for (const s of [-1, 1])
    box(eraser, gold, s * 0.15, 0.153, 0, 0.037, 0.018, 0.38);
  const stamp = group(root);
  cylinder(stamp, wood, 0, 0.108, 0, 0.42, 0.21);
  cylinder(stamp, gold, 0, 0.237, 0, 0.42, 0.052);
  cylinder(stamp, coral, 0, 0.31, 0, 0.38, 0.12);
  box(stamp, dark, 0, 0.38, 0, 0.58, 0.06, 0.37);
  for (const s of [-1, 1])
    ball(stamp, cream, 0.11 * s, 0.422, 0, 0.04, 0.025, 0.096);
  const vapour = Array.from({ length: 3 }, () => {
    const dot = group(jar);
    ball(dot, cream, 0, 0, 0, 0.036, 0.068, 0.036);
    return dot;
  });
  k.finish();
  const tips = pens.map((pen) => {
    const tip = group(root),
      copy = pen.clone();
    copy.position.set(0, -1.424, 0);
    copy.rotation.set(0, 0, 0);
    tip.add(copy);
    tip.rotation.set(0.52, 0, -2.26);
    tip.scale.setScalar(0.64);
    return tip;
  });
  let fitting: ReturnType<typeof jamTurntable> | undefined;
  function clearFit() {
    fitting?.dispose();
    fitting = undefined;
  }
  let action = 0,
    pressed = -10;
  let since = -1,
    lastOpen = false,
    revision = -1,
    map: T.CanvasTexture,
    pad: JamFeed["pad"];
  function point(ray: T.Raycaster) {
    const hit = ray.intersectObject(page)[0]?.uv;
    return hit ? { x: 1024 * hit.x, y: 1024 * (1 - hit.y) } : null;
  }
  return {
    root,
    page,
    lid,
    tin,
    pens,
    stamp,
    eraser,
    point,
    artist,
    tips,
    get fitting() {
      return fitting;
    },
    update(d: JamFeed, t: number, reduced: boolean, portrait = false) {
      if (d.pad && pad !== d.pad) {
        clearFit();
        map?.dispose();
        pad = d.pad;
        map = new T.CanvasTexture(pad.canvas);
        map.colorSpace = T.SRGBColorSpace;
        map.anisotropy = 4;
        mat.map = map;
        mat.needsUpdate = true;
        revision = -1;
        action = pad.action;
      }
      if (pad && revision !== pad.version) {
        map.needsUpdate = true;
        revision = pad.version;
      }
      const active = !!(d.fitting && d.open && pad);
      for (const prop of [book, tin, jar, stamp, eraser, artist.actor])
        prop.visible = !active;
      const tip = d.open && !active ? pad?.tip : undefined;
      tips.forEach((g, i) => {
        g.visible = !!tip && d.ink === i;
        pens[i].visible = !g.visible;
        if (g.visible) g.position.set(tip.x / 256 - 2, 1.48, tip.y / 256 - 2);
      });
      if (active) {
        fitting ??= jamTurntable(root, map);
        fitting.update(d.fitting.model, d.fitting.turns, t, reduced);
        return;
      }
      clearFit();
      if (pad && action !== pad.action) {
        action = pad.action;
        pressed = t;
      }
      if (lastOpen !== d.open) {
        since = t;
        lastOpen = d.open;
      }
      const age = t - since,
        slide = d.open
          ? reduced
            ? 1
            : T.MathUtils.smootherstep(age, 0, 0.55)
          : 0;
      table.scale.z = portrait ? 1.46 : 1;
      tin.position.set(
        portrait ? 0 : -2.995 * slide,
        1.64 - 0.2 * slide,
        portrait ? -2.99 * slide : 0,
      );
      jar.position.set(portrait ? 1.51 : 3.05, 1.26, portrait ? 3.14 : 1.22);
      eraser.position.set(portrait ? 0.44 : 2.98, 1.26, portrait ? 3.05 : 2.19);
      stamp.position.set(portrait ? -0.54 : 3, 1.26, portrait ? 3.07 : 0.03);
      artist.actor.position.x = portrait ? -1.61 : 2.99;
      artist.actor.position.z = portrait ? 3.1 : -1.3;
      vapour.forEach((v, i) => {
        const a = reduced ? i / 3 : (t * 0.59 + i / 3) % 1;
        v.position.set(0.15 * Math.sin(a * 6), 0.81 + a * 0.68, -a * 0.33);
        v.scale.setScalar(Math.sin(Math.PI * a));
      });

      tin.rotation.y =
        (1 - slide) * -0.23 + (portrait ? (slide * Math.PI) / 2 : 0);
      lid.rotation.x = d.open
        ? (reduced ? 1 : T.MathUtils.smootherstep(age, 0.27, 0.83)) * -1.62
        : 0;
      const selected = d.open ? d.ink : -1;
      pens.forEach((pen, i) => {
        pen.position.z = i === selected ? (portrait ? 0.23 : -0.34) : 0;
        pen.position.y = i === selected ? 0.39 : 0.264;
      });
      const lift = reduced
        ? 0
        : Math.sin(Math.PI * T.MathUtils.smoothstep(t - pressed, 0, 0.52));
      if (pad?.tool === "stamp") {
        stamp.position.x *= 1 - lift;
        stamp.position.z = T.MathUtils.lerp(stamp.position.z, 0.32, lift);
        stamp.position.y += 0.26 * lift + 0.55 * Math.sin(lift * Math.PI);
      }
      eraser.rotation.y = -0.2 + (pad?.tool === "undo" ? lift * 0.75 : 0);
      artist.actor.rotation.y = portrait ? 0.23 : -0.46 - 0.22 * slide;
      artist.look(
        tip
          ? (tip.x / 256 - 2 - artist.actor.position.x) / 4
          : portrait
            ? 0.62
            : -0.67,
        0.32,
      );
      artist.emote(lift > 0 || (slide > 0 && age < 1.3) ? "happy" : "curious");
      artist.actor.position.y = 1.26 + Math.sin(slide * Math.PI) * 0.28;
      k.moves.forEach((fn) => fn(reduced ? 0 : t));
    },
    dispose() {
      clearFit();
      parent.remove(root);
      map?.dispose();
      geo.dispose();
      mat.dispose();
      k.dispose();
    },
  };
}
