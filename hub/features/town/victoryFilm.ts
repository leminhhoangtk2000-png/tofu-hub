import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
import type { Podium } from "./feed";

type Row = Podium["lineup"][number];
const wine = "#472337",
  ink = "#281e36",
  jade = "#176d63";
const ease = T.MathUtils.smootherstep;

export function filmLines(row: Row, weekly: boolean) {
  const score = weekly
    ? [row.wins + "W", row.draws + "D", row.losses + "L"].join(" ")
    : row.shell;
  return row.credit
    ? [
        row.name + " · " + score,
        "vs " + row.credit.opponent + " · " + row.credit.date,
      ]
    : [];
}

// The spool, sprockets and play key travel together from the selected medal.
// Only the printed stock unwinds. The artwork never contains a member ID.
export function victoryFilm(
  k: ReturnType<typeof workshop>,
  seat: T.Group,
  row: Row | undefined,
  weekly: boolean,
) {
  const { group, box, ball, part, ring } = k;
  const reel = group(seat);
  reel.visible = false;
  const spool = group(reel);
  const tape = group(reel);
  const play = group(reel);
  const lines = row ? filmLines(row, weekly) : [];
  let label: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  if (row?.replay) {
    for (const [i, color] of [ink, gold, wine].entries()) {
      const r = [0.53, 0.494, 0.439][i];
      ball(spool, color, 0, 0, i * 0.052, r, r, 0.084);
    }
    part(spool, ring, gold, 0, 0, 0.167, 0.375, 0.375, 0.18);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        x = 0.257 * Math.sin(a),
        y = 0.257 * Math.cos(a);
      ball(spool, gold, x, y, 0.166, 0.106, 0.106, 0.035);
      ball(spool, ink, x, y, 0.19, 0.083, 0.083, 0.031);
    }
    ball(spool, gold, 0, 0, 0.194, 0.119, 0.119, 0.042);
    box(spool, wood, 0, 0, 0.232, 0.114, 0.024, 0.02, 0, 0, 0.38);

    box(tape, ink, 1.57, 0, 0, 3.21, 0.944, 0.094);
    box(tape, cream, 1.57, 0, 0.058, 3.13, 0.686, 0.044);
    for (const s of [-1, 1]) {
      box(tape, gold, 1.57, s * 0.349, 0.074, 3.12, 0.021, 0.019);
      for (let i = 0; i < 19; i++)
        box(
          tape,
          "#f6cf8d",
          0.1 + i * 0.163,
          s * 0.409,
          0.062,
          0.091,
          0.055,
          0.019,
        );
    }
    ball(play, gold, 0, 0, 0, 0.361, 0.361, 0.083);
    ball(play, jade, 0, 0, 0.05, 0.319, 0.319, 0.1);
    const arrow = new T.Shape();
    arrow.moveTo(-0.087, -0.146);
    arrow.lineTo(0.17, 0);
    arrow.lineTo(-0.087, 0.146);
    arrow.closePath();
    part(
      play,
      new T.ExtrudeGeometry(arrow, {
        depth: 0.018,
        bevelSize: 0.015,
        bevelThickness: 0.012,
        bevelSegments: 2,
      }),
      cream,
      0,
      0,
      0.157,
      1,
    );
    if (lines.length && typeof document !== "undefined") {
      const canvas = document.createElement("canvas");
      canvas.width = 1152;
      canvas.height = 252;
      const c = canvas.getContext("2d");
      if (c) {
        c.textBaseline = "middle";
        c.textAlign = "center";
        lines.forEach((line, i) => {
          c.font = (i ? "700 68" : "900 83") + "px system-ui,sans-serif";
          c.fillStyle = i ? "#6d3b28" : ink;
          const chars = Array.from(line);
          while (chars.length > 2 && c.measureText(chars.join("")).width > 1170)
            chars.splice(Math.floor(chars.length * 0.48), 2, "…");
          c.fillText(chars.join(""), 576, i ? 180 : 73, 1110);
        });
        const map = new T.CanvasTexture(canvas);
        map.colorSpace = T.SRGBColorSpace;
        label = new T.Mesh(
          new T.PlaneGeometry(2.68, 0.588),
          new T.MeshBasicMaterial({
            map,
            transparent: true,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        label.position.set(1.61, 0, 0.092);
        tape.add(label);
      }
    }
  }
  let progress = 0;
  function update(active: boolean, age: number, still: boolean) {
    reel.visible = !!row?.replay && active;
    if (!reel.visible) return;
    progress = still ? 1 : ease(age, 0, 0.64);
    const unwind = ease(progress, 0.17, 0.94);
    spool.rotation.z = (1 - unwind) * Math.PI * 1.73;
    spool.position.set(-1.72 * unwind, 0, 0.12);
    tape.visible = unwind > 0.02;
    tape.scale.x = Math.max(0.001, unwind);
    tape.position.x = -1.54 * unwind;
    play.visible = unwind > 0.59;
    play.position.set(1.73 * unwind, 0, 0.11);
    play.scale.setScalar(
      0.01 +
        0.99 * ease(unwind, 0.59, 0.92) +
        0.12 * Math.sin(Math.PI * ease(unwind, 0.84, 1)),
    );
    if (label) label.material.opacity = ease(unwind, 0.63, 0.97);
    reel.scale.setScalar(0.001 + ease(progress, 0, 0.33));
  }
  const point = new T.Vector3(),
    rest = new T.Vector3(),
    q = new T.Quaternion();
  function present(camera: T.OrthographicCamera, w: number, h: number) {
    if (!reel.visible) return;
    const horizontal = w / h > 1.25 && h <= 580;
    const pixels = Math.min(
      w * (horizontal ? 0.49 : 0.88),
      h * (horizontal ? 0.94 : 0.54),
      418,
    );
    const span = (pixels * camera.right * 2) / w;
    const fly = ease(progress, 0, 0.71);
    const y = horizontal
      ? 0.85
      : T.MathUtils.lerp(0.807, 0.707, ease(h / w, 1.25, 1.92));
    point
      .set(0, (1 - 2 * y) * camera.top, -18)
      .applyMatrix4(camera.matrixWorld);
    seat.worldToLocal(point);
    reel.position.lerpVectors(rest.set(0, 0.5, 1.3), point, fly);
    reel.position.y += 0.26 * Math.sin(fly * Math.PI);
    seat.getWorldQuaternion(q);
    reel.quaternion.copy(q.invert()).multiply(camera.quaternion);
    reel.rotateZ((1 - fly) * -0.23);
    reel.scale.setScalar(
      Math.max(0.001, (span / 4.4) * ease(progress, 0, 0.33)),
    );
  }
  return {
    reel,
    spool,
    play,
    tape,
    lines,
    update,
    present,
    dispose() {
      label?.material.map?.dispose();
      label?.material.dispose();
      label?.geometry.dispose();
    },
  };
}
