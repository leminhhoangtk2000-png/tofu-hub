import * as T from "three";
import { workshop, cream, coral, wood, gold, teal } from "./workshop";
import type { WheelFeed } from "../events/wheel";

const ink = "#342345",
  sea = "#116361",
  blush = "#ef6091",
  sky = "#3587bd";
export function wheelEmblem(
  k: ReturnType<typeof workshop>,
  parent: T.Group,
  i: number,
) {
  const { group, box, ball, part, ring } = k;
  const g = group(parent, 0, 0, 0.126);
  function star(x: number, y: number, sz: number, c = gold) {
    for (const r of [0, Math.PI / 2])
      box(g, c, x, y, 0.065, 0.036 * sz, 0.154 * sz, 0.038, 0, 0, r);
  }
  if (i === 0) {
    box(g, ink, 0, -0.021, 0, 0.032, 0.407, 0.03);
    ball(g, coral, 0, 0.106, 0.021, 0.253, 0.12, 0.066);
    for (const s of [-1, 0, 1])
      ball(g, s ? coral : blush, s * 0.153, 0.051, 0.048, 0.091, 0.075, 0.052);
    for (const s of [-1, 1])
      ball(g, sky, s * 0.18, -0.114, 0.05, 0.027, 0.061, 0.023);
    box(g, ink, 0.044, -0.218, 0, 0.103, 0.035, 0.035);
    ball(g, ink, 0.095, -0.186, 0, 0.024, 0.048, 0.024);
  } else if (i === 1) {
    box(g, sky, 0, 0.033, 0, 0.482, 0.327, 0.092);
    box(g, sky, -0.119, -0.116, 0, 0.13, 0.13, 0.054, 0, 0, Math.PI / 4);
    box(g, ink, 0, 0.047, 0.059, 0.346, 0.19, 0.056);
    for (const s of [-1, 1])
      ball(g, cream, 0.068 * s, 0.046, 0.093, 0.023, 0.052, 0.022);
    star(0.179, 0.185, 0.76);
  } else if (i === 2) {
    for (const s of [-1, 1]) {
      box(g, sea, s * 0.124, 0, 0, 0.259, 0.343, 0.046, 0, 0, s * 0.12);
      box(
        g,
        "#ffde9d",
        s * 0.112,
        0.022,
        0.04,
        0.207,
        0.277,
        0.045,
        0,
        0,
        s * 0.12,
      );
      for (let j = 0; j < 3; j++)
        box(
          g,
          wood,
          s * 0.109,
          0.09 - 0.064 * j,
          0.068,
          0.132,
          0.017,
          0.019,
          0,
          0,
          s * 0.12,
        );
    }
    box(g, coral, 0.06, -0.146, 0.074, 0.041, 0.14, 0.024);
  } else if (i === 3) {
    box(g, wood, 0, -0.105, 0, 0.083, 0.31, 0.067);
    for (let n = -1; n <= 1; n++)
      ball(
        g,
        n ? sea : teal,
        n * 0.137,
        0.084 - 0.051 * Math.abs(n),
        0,
        0.139,
        0.142,
        0.057,
      );
    box(g, "#ffca66", 0, -0.005, 0.072, 0.243, 0.183, 0.074);
    box(g, wood, 0, -0.047, 0.12, 0.074, 0.1, 0.024);
    for (const s of [-1, 1])
      box(
        g,
        coral,
        s * 0.074,
        0.12,
        0.104,
        0.209,
        0.075,
        0.067,
        0,
        0,
        -s * 0.585,
      );
  } else if (i === 4) {
    for (const s of [-1, 1]) {
      const y = s * 0.044;
      ball(
        g,
        s > 0 ? blush : sea,
        s * 0.109 - 0.051,
        y - 0.115,
        0.04,
        0.099,
        0.07,
        0.043,
      );
      box(g, ink, s * 0.109 + 0.016, y + 0.02, 0.03, 0.047, 0.261, 0.05);
    }
    box(g, ink, 0.015, 0.141, 0.036, 0.271, 0.08, 0.055, 0, 0, 0.331);
    star(-0.179, 0.154, 0.64);
  } else {
    ball(g, "#70549d", 0, 0, 0, 0.264, 0.264, 0.047);
    ball(g, "#ffbf29", -0.038, 0.003, 0.06, 0.169, 0.176, 0.026);
    ball(g, "#70549d", 0.031, 0.053, 0.079, 0.15, 0.151, 0.024);
    star(0.117, 0.096, 0.91, cream);
    star(0.161, -0.079, 0.49, cream);
  }
  return g;
}

export function wheelPrinter(k: ReturnType<typeof workshop>, parent: T.Group) {
  const { group, box, ball, cylinder } = k;
  const root = group(parent, 0, 0.51, 0.864);
  const paper = group(root, 0, 0, 0.134);
  box(root, wood, 0, 0.015, 0, 3.14, 0.345, 0.321);
  box(root, gold, 0, 0.058, 0.07, 3.028, 0.268, 0.198);
  box(root, ink, 0, 0.083, 0.129, 2.876, 0.191, 0.102);
  for (const s of [-1, 1]) ball(root, cream, s * 1.474, 0.03, 0.162, 0.056);
  const axle = group(root, 0, 0.157, 0.21);
  axle.rotation.z = Math.PI / 2;
  cylinder(axle, sea, 0, 0, 0, 0.083, 2.736);
  for (let i = -4; i <= 4; i++)
    cylinder(axle, gold, 0, i * 0.311, 0, 0.086, 0.045);
  const texture =
    typeof document === "undefined"
      ? null
      : new T.CanvasTexture(document.createElement("canvas"));
  if (texture) {
    texture.image.width = 1200;
    texture.image.height = 600;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
  }
  const geo = new T.PlaneGeometry(2.68, 1.34, 1, 32);
  const sheet = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      map: texture,
      toneMapped: false,
      side: T.DoubleSide,
    }),
  );
  paper.add(sheet);
  let prev = "";
  function print(d: WheelFeed) {
    if (!texture || d.decision?.pick == null) return;
    const n = d.decision.pick,
      label = d.prompt || "";
    const key = [d.id, n, label].join("/");
    if (key === prev) return;
    prev = key;
    const c = (texture.image as HTMLCanvasElement).getContext("2d")!;
    c.fillStyle = "#fff4cb";
    c.fillRect(0, 0, 1200, 600);
    c.fillStyle = sea;
    c.fillRect(0, 0, 1200, 112);
    c.font = "bold 52px sans-serif";
    c.fillStyle = "#fff6d8";
    c.fillText("TOFU TOWN    ✦    CHALLENGE  0" + (n + 1), 50, 75);
    c.fillStyle = ink;
    let size = 92,
      lines: string[] = [];
    for (; size >= 32; size -= 2) {
      c.font = "bold " + size + "px sans-serif";
      lines = [""];
      for (const word of label.split(" ")) {
        const current = lines.at(-1);
        if (current && c.measureText(current + " " + word).width > 1060)
          lines.push("");
        if (lines.at(-1)) lines[lines.length - 1] += " ";
        for (const ch of word) {
          if (c.measureText(lines.at(-1) + ch).width > 1060) lines.push("");
          lines[lines.length - 1] += ch;
        }
      }
      if (lines.length * size * 1.19 <= 334) break;
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    lines.forEach((l, i) =>
      c.fillText(l, 600, 298 + (i - (lines.length - 1) / 2) * size * 1.19),
    );
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    c.fillStyle = "#a74a32";
    for (let i = 0; i < 36; i++) c.fillRect(46 + i * 31, 480, 17, 5);
    c.font = "bold 44px sans-serif";
    c.fillText(d.id === "preview" ? "REHEARSAL" : "HOST PICK", 53, 556);
    for (let j = 0; j < 48; j++)
      c.fillRect(745 + j * 8, 511, 2 + ((j * 7 + n) % 5), 50);
    texture.needsUpdate = true;
  }
  let lastTime = 0,
    zoom = 0;
  function update(d: WheelFeed, t: number, still: boolean, elapsed: number) {
    const ready = d.decision?.pick != null;
    const inspected = !!d.enlarged;
    if (!ready) zoom = 0;
    const feed = still ? 1 : T.MathUtils.smootherstep(elapsed, 0, 0.704);
    paper.visible = ready && feed > 0;
    const dt = Math.max(0, t - lastTime);
    lastTime = t;
    if (!paper.visible) return;
    print(d);
    zoom =
      still || dt > 1
        ? Number(inspected)
        : T.MathUtils.damp(zoom, Number(inspected), 9, dt);
    paper.position.set(
      0,
      0.154 + 0.678 * feed + 1.25 * zoom,
      0.134 + 0.56 * zoom,
    );
    paper.scale.set(1 + 0.66 * zoom, feed * (1 + 0.66 * zoom), 1);
    paper.rotation.z = 0.032 * Math.sin(feed * Math.PI * 2) + zoom * 0.048;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) + 0.67;
      pos.setZ(i, y * y * (0.37 * (1 - feed) + 0.056) * (1 - zoom));
    }
    pos.needsUpdate = true;
  }
  return {
    root,
    paper,
    sheet,
    update,
    hit(ray: T.Raycaster) {
      return paper.visible && ray.intersectObject(sheet).length > 0;
    },

    dispose() {
      sheet.material.dispose();
      geo.dispose();
      texture?.dispose();
    },
  };
}
