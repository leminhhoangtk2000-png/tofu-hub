import * as T from "three";
import { cream, coral, gold, teal, type workshop } from "./workshop";
import type { Paper } from "./feed";

const ease = T.MathUtils.smootherstep;
// This slip belongs to the local draft. The server receipt has its own red seal.
export function draftMarks(k: ReturnType<typeof workshop>, sheet: T.Group) {
  const { group, box, cylinder, part, cone, ball } = k;
  const root = group(sheet, 0, -0.598, 0.076);
  box(root, "#fff2cf", 0, 0, 0, 1.39, 0.52, 0.024);
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  if (canvas) {
    canvas.width = 768;
    canvas.height = 128;
  }
  const map = canvas ? new T.CanvasTexture(canvas) : null;
  if (map) map.colorSpace = T.SRGBColorSpace;
  const title = new T.Mesh(
    new T.PlaneGeometry(1.29, 0.215),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  title.position.set(0, 0.128, 0.022);
  root.add(title);
  let text = "";
  function caption(value: string) {
    if (text === value) return;
    text = value;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !map) return;
    ctx.clearRect(0, 0, 768, 128);
    ctx.font = "bold 92px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#442b25";
    let label = value;
    if (ctx.measureText(label).width > 748) {
      const chars = Array.from(value);
      while (chars.length && ctx.measureText(chars.join("") + "…").width > 748)
        chars.pop();
      label = chars.join("") + "…";
    }
    ctx.fillText(label, 8, 66);
    map.needsUpdate = true;
  }
  const marks = Array.from({ length: 4 }, (_, i) => {
    const cell = group(root, (i - 1.5) * 0.334, -0.113, 0.02);
    box(cell, "#c89058", 0, 0, 0, 0.197, 0.19, 0.012);
    box(cell, cream, 0, 0, 0.009, 0.169, 0.162, 0.01);
    const strokes = [
      group(cell, -0.071, 0.014, 0.028),
      group(cell, -0.021, -0.047, 0.028),
    ];
    for (const [j, g] of strokes.entries()) {
      const dx = j ? 0.111 : 0.05,
        dy = j ? 0.134 : -0.061;
      const length = Math.hypot(dx, dy);
      g.rotation.z = Math.atan2(dy, dx);
      box(g, "#1b6558", length * 0.5, 0, 0, length, 0.042, 0.015);
      ball(g, "#1b6558", length, 0, 0, 0.021, 0.021, 0.009);
    }
    return { cell, strokes };
  });
  const tray = group(root, 0, 0.827, -0.031);
  box(tray, "#e8bd84", 0, 0, 0, 1.34, 1.045, 0.026);
  box(tray, "#efd9aa", 0, 0, 0.015, 1.262, 0.967, 0.021);
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      box(
        tray,
        "#b9794a",
        s * 0.548,
        side * 0.404,
        0.044,
        0.25,
        0.063,
        0.028,
        0,
        0,
        -side * s * 0.76,
      );
      ball(tray, gold, s * 0.548, side * 0.404, 0.063, 0.026);
    }
  const camera = group(tray, 0, 0, 0.055);
  box(camera, teal, 0, 0, 0, 0.625, 0.398, 0.065);
  box(camera, teal, -0.139, 0.196, 0, 0.196, 0.078, 0.051);
  ball(camera, coral, 0.211, 0.117, 0.044, 0.037);
  for (const [i, color] of [gold, "#263344", "#74bcba"].entries()) {
    const r = [0.177, 0.145, 0.103][i];
    ball(camera, color, 0, 0, 0.042 + i * 0.032, r, r, 0.04);
  }
  ball(camera, cream, -0.037, 0.043, 0.142, 0.037);
  const pen = group(root);
  // Origin at the graphite tip, +Y along the painted barrel.
  part(pen, cone, "#34263d", 0, 0.036, 0, 0.023, 0.072, 0.023, Math.PI);
  part(pen, cone, "#ffd193", 0, 0.114, 0, 0.064, 0.163, 0.064, Math.PI);
  cylinder(pen, teal, 0, 0.542, 0, 0.064, 0.694);
  box(pen, "#99ddd0", 0, 0.538, 0.062, 0.022, 0.653, 0.008);
  cylinder(pen, gold, 0, 0.921, 0, 0.068, 0.104);
  cylinder(pen, coral, 0, 1.021, 0, 0.063, 0.111);
  for (const y of [0.885, 0.951]) cylinder(pen, cream, 0, y, 0, 0.069, 0.012);
  let previous: boolean[] | undefined,
    key = "",
    began = 0,
    drawing = -1;
  function update(p: Paper | null, t: number, still: boolean) {
    root.visible = !!p?.draft && p.status === "prepare" && p.leaf !== undefined;
    if (!p?.draft || !root.visible) {
      previous = undefined;
      drawing = -1;
      if (text) caption("");
      return -1;
    }
    tray.visible = !p.cover;
    camera.rotation.z = still || p.leaf !== 1 ? 0 : Math.sin(t * 2.5) * 0.094;
    caption(p.draft.title || "My draft");
    const checks = p.checked || [];
    if (still || !previous || key !== p.id) drawing = -1;
    else {
      const before = previous;
      const index = checks.findIndex((on, i) => on && !before[i]);
      if (index >= 0) {
        drawing = index;
        began = t;
      }
      if (!checks[drawing] || t - began >= 1.08) drawing = -1;
    }
    previous = checks;
    key = p.id;
    const age = drawing < 0 ? -1 : t - began;
    const a = ease(age, 0.33, 0.47),
      b = ease(age, 0.47, 0.688);
    marks.forEach(({ strokes }, i) => {
      strokes.forEach((stroke, j) => {
        stroke.visible = !!checks[i];
        stroke.scale.x = i === drawing ? Math.max(0.001, j ? b : a) : 1;
      });
    });
    const lift = ease(age, 0, 0.33) - ease(age, 0.706, 1.08);
    const point = marks[drawing]?.cell.position;
    pen.rotation.set(lift * 0.95, 0, -0.16 - 0.52 * lift);
    pen.position.set(
      T.MathUtils.lerp(
        p.post ? -1.06 : 1.036,
        (point?.x ?? 0) - 0.071 + 0.05 * a + 0.111 * b,
        lift,
      ),
      T.MathUtils.lerp(0.16, -0.099 - 0.061 * a + 0.134 * b, lift),
      -0.07 + 0.12 * lift + 0.48 * Math.sin(lift * Math.PI),
    );
    pen.visible = true;
    return age;
  }
  return {
    root,
    pen,
    tray,
    hit(ray: T.Raycaster) {
      if (!root.visible) return;
      if (tray.visible && ray.intersectObject(tray, true).length)
        return "photo";
      if (
        ray
          .intersectObject(root, true)
          .some((hit) => !tray.getObjectById(hit.object.id))
      )
        return "guide";
    },
    marks,
    update,
    get text() {
      return text;
    },
    dispose() {
      map?.dispose();
      title.geometry.dispose();
      title.material.dispose();
    },
  };
}
