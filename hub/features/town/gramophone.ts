import * as T from "three";
import { type workshop, cream, wood, gold, coral } from "./workshop";
import type { RecordFeed } from "../events/sleeve";
import { sleeveFont } from "../events/sleeve";
import { notePages } from "../gallery/notePages";

const ease = T.MathUtils.smootherstep;
const pine = "#20534c",
  wine = "#8b3944",
  ink = "#252039";
export function recordLayout(w: number, h: number) {
  const side = w / h >= 1.12;
  const size = Math.min(w * (side ? 0.422 : 0.86), h * (side ? 0.65 : 0.41));
  return {
    size,
    side,
    x: side ? w * 0.246 : 0,
    y: side ? -h * 0.012 : -h * 0.166,
  };
}

function paint(c: CanvasRenderingContext2D, d: RecordFeed) {
  const page = d.pages[d.page - 1];
  c.fillStyle = page ? "#fff1cb" : "#254955";
  c.fillRect(0, 0, 1024, 1024);
  c.fillStyle = page ? wine : "#ffd496";
  c.font = "bold 38px system-ui";
  c.fillText(
    (d.sample ? "SAMPLE  /  " : "") +
      "TOFU PLAZA     •     " +
      (page ? page.heading.toUpperCase() : "ARCHIVE"),
    60,
    85,
    905,
  );
  if (!page) {
    c.save();
    c.beginPath();
    c.rect(0, 134, 1024, 509);
    c.clip();
    c.fillStyle = "#ed8769";
    c.fillRect(0, 134, 1024, 509);
    function oval(x: number, y: number, rx: number, ry: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }
    oval(512, 493, 327, 327, "#ffce74");
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ["#bf5c60", "#98465d", "#583e61", "#347376", "#254955"][i];
      c.beginPath();
      c.moveTo(0, 650);
      for (let x = 0; x <= 1024; x += 4)
        c.lineTo(x, 382 + i * 62 + 67 * Math.cos(0.008 * x + i * 1.4));
      c.lineTo(1024, 650);
      c.fill();
    }
    oval(515, 409, 150, 141, cream);
    oval(515, 421, 124, 93, ink);
    for (const s of [-1, 1]) oval(515 + 47 * s, 422, 21, 36, "#fffafa");
    for (let i = 0; i < 14; i++) {
      const x = (i * 163 + 53) % 1024,
        y = 182 + ((i * 52) % 262);
      if (Math.abs(x - 512) < 155) continue;
      oval(x, y, 5, 21, cream);
      oval(x, y, 17, 5, cream);
    }
    c.restore();
    c.font = "bold 68px system-ui";
    c.fillStyle = "#fff4cf";
    const lines = notePages(d.title, (s) => c.measureText(s).width).flat();
    lines
      .slice(0, 2)
      .forEach((line, i) =>
        c.fillText(
          line + (i === 1 && lines.length > 2 ? "…" : ""),
          60,
          744 + i * 85,
          908,
        ),
      );
    c.fillStyle = "#ffdc9b";
    c.font = "600 40px system-ui";
    c.fillText(d.date, 60, 950, 904);
  } else {
    c.fillStyle = "#422638";
    c.font = "bold 56px system-ui";
    c.fillText(d.title, 60, 193, 900);
    c.fillStyle = "#da8b4b";
    c.fillRect(60, 235, 904, 5);
    c.fillStyle = "#3e3032";
    c.font = sleeveFont;
    page.lines.forEach((line, i) => c.fillText(line, 60, 333 + i * 91, 907));
    c.fillStyle = pine;
    c.font = "bold 42px system-ui";
    c.fillText(d.page + "  /  " + d.pages.length, 60, 948);
    c.fillText("✦", 909, 946);
  }
}

export function gramophone(k: ReturnType<typeof workshop>, parent: T.Group) {
  const { group, box, cylinder, part, ring, ball } = k;
  const cabinet = group(parent, 0, 1.19, 0);
  box(cabinet, wood, 0, 0, 0, 2.25, 0.2, 1.61);
  box(cabinet, gold, 0, 0.102, 0, 2.18, 0.052, 1.56);
  box(cabinet, pine, 0, 0.146, 0, 2.13, 0.07, 1.52);
  box(cabinet, gold, 0, -0.47, 0.614, 1.08, 0.392, 0.062);
  box(cabinet, wine, 0, -0.47, 0.653, 1.024, 0.35, 0.038);
  for (let i = -5; i <= 5; i++)
    box(
      cabinet,
      gold,
      i * 0.081,
      -0.46,
      0.684,
      0.03,
      0.155 + 0.121 * Math.cos(i * 0.265),
      0.044,
    );
  for (const s of [-1, 1]) {
    ball(cabinet, gold, s * 0.66, -0.46, 0.625, 0.117);
    ball(cabinet, pine, s * 0.66, -0.46, 0.695, 0.081);
    box(
      cabinet,
      cream,
      s * 0.66,
      -0.433,
      0.77,
      0.014,
      0.061,
      0.015,
      0,
      0,
      0.32 * s,
    );
    box(cabinet, wood, s * 0.862, -1.02, 0, 0.236, 0.204, 1.07);
    box(cabinet, gold, s * 0.862, -1.08, 0, 0.248, 0.035, 1.083);
    for (const y of [-0.32, -0.778])
      ball(cabinet, gold, s * 0.91, y, 0.603, 0.044);
  }
  const platter = group(cabinet, -0.141, 0.215, 0.024);
  cylinder(platter, gold, 0, 0, 0, 0.737, 0.08);
  cylinder(platter, ink, 0, 0.047, 0, 0.701, 0.033);
  const disc = group(platter);
  cylinder(disc, "#282139", 0, 0, 0, 0.69, 0.066);
  for (let j = 0; j < 9; j++) {
    const r = 0.295 + j * 0.045;
    const groove = new T.TorusGeometry(r, 0.006, 5, 64);
    part(
      disc,
      groove,
      j % 2 ? "#55455f" : "#74617d",
      0,
      0.035,
      0,
      1,
      1,
      1,
      Math.PI / 2,
    );
  }
  cylinder(disc, coral, 0, 0.04, 0, 0.267, 0.018);
  cylinder(disc, gold, 0, 0.055, 0, 0.175, 0.015);
  for (let j = 0; j < 8; j++)
    ball(
      disc,
      cream,
      0.212 * Math.cos((j * Math.PI) / 4),
      0.057,
      0.212 * Math.sin((j * Math.PI) / 4),
      0.029,
      0.012,
      0.029,
    );
  ball(disc, ink, 0, 0.07, 0, 0.05);
  for (const side of [-1, 1]) {
    ball(disc, cream, 0.085 * side, 0.074, 0, 0.023, 0.01, 0.047);
    for (let j = 0; j < 3; j++)
      box(
        disc,
        "#847494",
        side * (0.436 + j * 0.037),
        0.043,
        side * (0.114 - j * 0.066),
        0.23,
        0.009,
        0.017,
        0,
        -0.384,
      );
  }
  const arm = group(cabinet, 0.825, 0.289, -0.482);
  cylinder(arm, gold, 0, 0, 0, 0.123, 0.22);
  box(arm, gold, 0, 0.111, 0.434, 0.059, 0.059, 0.882);
  box(arm, cream, 0, 0.113, 0.855, 0.146, 0.112, 0.226);
  box(arm, ink, 0, 0.047, 0.91, 0.061, 0.065, 0.068);
  // Flared brass bell, with a rolled rim and eight raised ribs.
  cylinder(cabinet, gold, 0.786, 0.54, -0.529, 0.073, 0.83);
  const horn = group(cabinet, 0.786, 0.925, -0.529);
  horn.rotation.set(0.89, 0, -0.085);
  horn.scale.setScalar(0.91);
  const coneRib = new T.CylinderGeometry(1, 1, 1, 8);
  const profile = [
    0.076, 0.084, 0.097, 0.118, 0.161, 0.228, 0.338, 0.51, 0.596,
  ];
  const bell = new T.LatheGeometry(
    profile.map((r, i) => new T.Vector2(r, 0.118 * i)),
    48,
  );
  part(horn, bell, "#e89435", 0, 0, 0, 1, 1, 1);
  const interior = bell.clone();
  const faces = interior.index!;
  for (let i = 0; i < faces.count; i += 3) {
    const a = faces.getX(i);
    faces.setX(i, faces.getX(i + 1));
    faces.setX(i + 1, a);
  }
  interior.computeVertexNormals();
  part(horn, interior, "#fbc258", 0, 0, 0, 0.994, 1, 0.994);
  part(horn, ring, gold, 0, 0.946, 0, 0.595, 0.595, 0.435, Math.PI / 2);
  cylinder(horn, wine, 0, 0.394, 0, 0.119, 0.07);
  for (let j = 0; j < 8; j++) {
    const spoke = group(horn);
    spoke.rotation.y = (j * Math.PI) / 4;
    for (let i = 1; i < profile.length; i++) {
      const dr = profile[i] - profile[i - 1];
      part(
        spoke,
        coneRib,
        gold,
        (profile[i] + profile[i - 1]) * 0.5,
        (i - 0.5) * 0.118,
        0,
        0.011,
        Math.hypot(0.118, dr),
        0.011,
        0,
        0,
        -Math.atan2(dr, 0.118),
      );
    }
  }
  const sleeve = group(parent);
  part(sleeve, new T.BoxGeometry(1.026, 1.026, 0.047), wine, 0, 0, 0, 1, 1, 1);
  part(
    sleeve,
    new T.BoxGeometry(1.014, 1.014, 0.013),
    gold,
    0,
    0,
    0.023,
    1,
    1,
    1,
  );
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  if (canvas) canvas.width = canvas.height = 1024;
  const map = canvas ? new T.CanvasTexture(canvas) : null;
  if (map) map.colorSpace = T.SRGBColorSpace;
  const print = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map }),
  );
  print.position.z = 0.032;
  sleeve.add(print);
  let key = "",
    at = 0,
    last = 0,
    travel = 0,
    rotation = 0,
    drag = 0,
    open = false;
  const anchor = new T.Vector3(),
    q = new T.Quaternion();
  let previous: RecordFeed | undefined;
  function update(d: RecordFeed | null, t: number, still: boolean) {
    sleeve.visible = !!d;
    const next = !!d && d.page > 0;
    const dt = Math.max(0, Math.min(0.1, t - last));
    last = t;
    if (!d) {
      travel = 0;
      drag = 0;
      key = "";
      previous = undefined;
    }
    if (d && d.id !== previous?.id) {
      travel = 0;
      drag = 0;
    }
    if (d && d !== previous) {
      previous = d;
      const id = JSON.stringify([
        d.id,
        d.title,
        d.date,
        d.sample,
        d.page,
        d.pages.length,
        d.pages[d.page - 1],
      ]);
      if (id !== key) {
        key = id;
        at = t;
        const c = canvas?.getContext("2d");
        if (c && map) {
          paint(c, d);
          map.needsUpdate = true;
        }
      }
    }
    open = next;
    travel = still
      ? +open
      : T.MathUtils.clamp(travel + (open ? 1 : -1) * dt * 1.42, 0, 1);
    const progress = travel + (still ? 0 : drag);
    const u = ease(progress, 0, 0.8);
    const needle = ease(progress, 0.74, 1);
    disc.position.set(
      -0.323 * (1 - u),
      0.105 + 0.72 * (1 - u) + 0.29 * Math.sin(Math.PI * u),
      0.235 * (1 - u),
    );
    disc.rotation.x = 1.06 * (1 - u);
    if (!still) rotation += dt * (d ? needle * 2.65 : 0.52);
    disc.rotation.y = rotation;
    arm.rotation.y = 0.083 - 0.79 * needle;
    arm.rotation.x = -0.24 * Math.sin(needle * Math.PI);
  }
  function present(
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    still: boolean,
  ) {
    if (!sleeve.visible) return;
    const { size, x, y } = recordLayout(w, h);
    const scale = (2 * camera.right) / w;
    anchor.set(scale * x, scale * y, -8).applyMatrix4(camera.matrixWorld);
    parent.worldToLocal(anchor);
    const fold = still ? 0 : 1 - ease(t - at, 0, 0.39);
    sleeve.position.copy(anchor);
    sleeve.scale.setScalar(scale * size * (1 - 0.065 * fold));
    sleeve.quaternion.copy(
      parent.getWorldQuaternion(q).invert().multiply(camera.quaternion),
    );
    sleeve.rotateY(0.605 * fold);
    sleeve.rotateZ(-0.029 + 0.061 * fold);
  }
  return {
    disc,
    arm,
    sleeve,
    update,
    present,
    drag(amount: number) {
      drag = T.MathUtils.clamp(amount, -0.74, 0.74);
    },
    hit(ray: T.Raycaster) {
      if (!sleeve.visible) return;
      if (ray.intersectObject(sleeve, true).length) return "sleeve";
      if (ray.intersectObject(cabinet, true).length) return "disc";
    },
    dispose() {
      map?.dispose();
      print.geometry.dispose();
      print.material.dispose();
    },
  };
}
