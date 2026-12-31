import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
import type { Duel } from "./feed";

export type Score = {
  names: string[];
  mode: "LIVE" | "EXHIBITION" | "REPLAY";
  action: string;
  reason?: string;
  replay?: { last: number; toggle: () => void; seek: (index: number) => void };
};

// Keep a separate ink surface per moving part. Only changed copy needs uploading.
export function ink(parent: T.Group) {
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas");
  const ctx = canvas?.getContext("2d");
  const map = ctx ? new T.CanvasTexture(canvas!) : null;
  if (map) map.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  face.visible = !!map;
  parent.add(face);
  let last = "";
  return {
    print(w: number, h: number, rows: [string, number, number, string][]) {
      const key = JSON.stringify([w, h, rows]);
      if (!ctx || !map || !canvas || last === key) return;
      last = key;
      canvas.width = Math.ceil(w * 3);
      canvas.height = Math.ceil(h * 3);
      ctx.scale(3, 3);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const [line, y, size, color] of rows) {
        ctx.fillStyle = color;
        ctx.font = "800 " + size + "px system-ui,sans-serif";
        const suffix = line.endsWith(" wins") ? " wins" : "";
        const chars = Array.from(suffix ? line.slice(0, -suffix.length) : line);
        if (ctx.measureText(line).width > w * 1.2) {
          while (
            chars.length &&
            ctx.measureText(chars.join("") + "…" + suffix).width > w * 1.18
          )
            chars.pop();
          ctx.fillText(chars.join("") + "…" + suffix, w / 2, y, w);
        } else ctx.fillText(line, w / 2, y, w);
      }
      map.needsUpdate = true;
    },
    face,
    dispose() {
      map?.dispose();
      face.material.dispose();
      face.geometry.dispose();
    },
  };
}

// Project each control onto its native input. Screen readers and keyboard
// navigation keep the same labels, tab order and range semantics.
function projector(k: ReturnType<typeof workshop>, parent: T.Group) {
  const { box, group, ball } = k;
  const body = group(parent);
  body.visible = false;
  const frame = group(body);
  box(frame, wood, 0, 0, 0, 1, 46, 7);
  box(frame, gold, 0, 1, 3, 0.99, 43, 5);
  box(frame, "#49293b", 0, 1, 6, 0.981, 39, 4);
  const rail = group(body, 0, 0, 9);
  box(rail, "#251d31", 0, 0, 0, 1, 26, 2);
  for (let i = 0; i < 18; i++)
    for (const s of [-1, 1])
      box(rail, "#efc68a", (i - 8.5) / 18, 9 * s, 1, 0.023, 3, 1);
  const strip = group(body, 0, 0, 11);
  box(strip, "#4dc8a6", 0, 0, 0, 1, 6, 1);
  const cursor = group(body, 0, 0, 14);
  box(cursor, gold, 0, 0, 0, 9, 29, 4);
  box(cursor, cream, 0, 0, 2, 3, 21, 2);
  const reels = [0, 1, 3, 4].map((index) => {
    const base = group(body, 0, 0, 9);
    const wheel = group(base);
    const result = index === 4;
    if (result) {
      box(base, gold, 0, 0, 0, 60, 33, 4);
      box(base, "#913444", 0, 0, 3, 56, 29, 4);
    } else {
      for (let i = 0; i < 6; i++)
        box(wheel, gold, 0, 0, 0, 4, 37, 3, 0, 0, (i * Math.PI) / 6);
      ball(base, gold, 0, 0, 1, 16, 16, 3);
      ball(base, index === 1 ? "#1d7966" : "#613a56", 0, 0, 3, 14, 14, 3);
    }
    const text = ink(base);
    text.face.position.z = 7;
    text.face.scale.set(result ? 51 : 24, 24, 1);
    return { index, base, wheel, text };
  });
  function present(
    host: HTMLElement,
    canvas: HTMLCanvasElement,
    d: Duel,
    top: number,
    still: boolean,
  ) {
    const replay = d.score?.replay;
    const el = host.querySelector<HTMLElement>(".duel-hud .transport");
    body.visible = false;
    if (!el || !replay || el.children.length !== 5 || d.score?.mode === "LIVE")
      return false;
    const bounds = el.getBoundingClientRect();
    if (bounds.width < 264 || !bounds.height) return false;
    const surface = canvas.getBoundingClientRect();
    const x = surface.left + surface.width / 2;
    const y = bounds.top + bounds.height / 2;
    body.position.set(
      bounds.left + bounds.width / 2 - x,
      surface.top + top - y,
      0,
    );
    frame.scale.x = bounds.width;
    const active = document.activeElement;
    const fraction = d.index / Math.max(1, replay.last);
    for (const { index, base, wheel, text } of reels) {
      const elem = el.children[index];
      const rect = elem.getBoundingClientRect();
      base.position.x =
        rect.left + rect.width / 2 - bounds.left - bounds.width / 2;
      const pressed = elem.matches(":active");
      base.position.y = pressed ? -2 : 0;
      base.scale.setScalar(pressed ? 0.91 : elem.matches(":hover") ? 1.06 : 1);
      wheel.rotation.z = still
        ? 0
        : fraction * Math.PI * 4 * (index === 0 ? -1 : 1);
      const symbol =
        index === 0
          ? "↺"
          : index === 1
            ? d.paused || d.index === replay.last
              ? "▶"
              : "Ⅱ"
            : index === 3
              ? elem.textContent || "1×"
              : "Result";
      text.print(index === 4 ? 51 : 24, 24, [
        [symbol, 12, index === 0 ? 20 : index === 1 ? 16 : 13, cream],
      ]);
    }
    const slider = el.children[2],
      r = slider.getBoundingClientRect();
    const center = r.left + r.width / 2 - bounds.left - bounds.width / 2;
    rail.position.x = center;
    rail.scale.x = r.width;
    const span = r.width - 16;
    cursor.position.x = center + (fraction - 0.5) * span;
    cursor.scale.setScalar(slider.matches(":active") ? 1.18 : 1);
    strip.visible = fraction > 0;
    strip.position.x = center - span / 2 + (span * fraction) / 2;
    strip.scale.x = Math.max(0.001, span * fraction);
    body.visible = !(
      active &&
      el.contains(active) &&
      active.matches(":focus-visible")
    );
    return body.visible;
  }
  return {
    body,
    present,
    dispose() {
      reels.forEach((r) => r.text.dispose());
    },
  };
}

export function arenaScore(k: ReturnType<typeof workshop>) {
  const { group, box, ball } = k;
  const root = group(k.root);
  root.visible = false;
  const transport = projector(k, root);
  const beam = group(root);
  box(beam, wood, 0, 0, 0, 1, 39, 5);
  box(beam, gold, 0, 0, 2, 1, 30, 3);
  const sides = [-1, 1].map((s) => {
    const g = group(root);
    const board = group(g);
    box(board, "#582e29", 0, 0, 0, 1, 61, 8);
    box(board, gold, 0, 1, 3, 0.982, 59, 6);
    box(board, s < 0 ? "#ffe2a3" : "#412e59", 0, 1, 6, 0.954, 54, 5);
    for (const dir of [-1, 1]) {
      ball(board, gold, 0.432 * dir, 1, 9, 0.018, 2.1, 1.3);
      box(board, wood, 0.335 * dir, 88, -2, 0.015, 124, 2);
      box(board, gold, 0.335 * dir, 30, 0, 0.051, 10, 4);
    }
    const label = ink(g);
    label.face.position.set(0, 0, 10);
    const stats = group(g, 0, -8, 10);
    const damage = group(stats);
    box(damage, "#ff894a", 0, 0, 1.25, 1, 4, 0.45);
    const hp = group(stats);
    box(stats, "#342131", 0, 0, 0, 0.8, 6, 2);
    box(hp, "#38d395", 0, 0, 1.7, 1, 4, 1.6);
    const jewels = Array.from({ length: 5 }, (_, i) => {
      const x = 0.21 + i * 0.054;
      ball(stats, "#39273f", x, 32, 0, 0.025, 4.3, 2.8);
      const light = group(stats, x, 32, 2);
      ball(light, "#ffae12", 0, 0, 0, 0.023, 3.8, 2);
      ball(light, cream, -0.006, 1.1, 1.8, 0.008, 1.25, 1);
      return light;
    });
    const turn = group(g, 0, -32, 5);
    box(turn, gold, 0, 0, 0, 0.46, 5, 4);
    ball(turn, cream, 0, 0, 2, 0.037, 3.5, 1);
    return { g, board, turn, hp, damage, stats, jewels, label, s };
  });
  const drum = group(root, 0, -1, 14);
  const drumBody = group(drum);
  box(drumBody, "#512839", 0, 0, 0, 1, 71, 7);
  box(drumBody, gold, 0, 1, 3, 0.982, 67, 6);
  box(drumBody, "#252437", 0, 1, 6, 0.942, 63, 5);
  for (const s of [-1, 1]) ball(drumBody, gold, s * 0.478, 0, 7, 0.029, 5, 3);
  const call = ink(drum);
  call.face.position.z = 10;
  const track = group(drum, 0, -24, 11);
  const knob = group(track);
  const bar = group(track);
  box(bar, "#866059", 0, 0, 0, 1, 3, 1);
  ball(knob, gold, 0, 0, 1, 4.2, 4.2, 2);
  const point = new T.Vector3(),
    q = new T.Quaternion();
  let lastMove = -1,
    game = "",
    adjacent = false;
  let stamp = "",
    at = 0,
    span = 0,
    middle = 0;
  let drag:
    { start: number; index: number; key: string; moved: boolean } | undefined;
  function hit(ray: T.Raycaster) {
    if (!root.visible) return false;
    ray.ray.at(9, point);
    root.worldToLocal(point);
    return Math.abs(point.x) <= middle / 2 && Math.abs(point.y) < 37;
  }
  function present(
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    d: Duel | null,
    t: number,
    still: boolean,
    host?: HTMLElement,
    canvas?: HTMLCanvasElement,
  ) {
    const score = d?.score;
    root.visible =
      !!score && !!d && !d.lesson && !d.reel && h > 540 && w >= 310;
    if (!root.visible || !d || !score) {
      drag = undefined;
      stamp = "";
      return false;
    }
    const replay = score.mode === "LIVE" ? undefined : score.replay;
    if (!replay || d.key !== drag?.key) drag = undefined;
    span = Math.min(744, w - 14);
    middle = Math.round(span * 0.346);
    const side = (span - middle) / 2;
    const top = Math.max(96, Math.min(130, h * 0.128));
    if (host && canvas) transport.present(host, canvas, d, top, still);
    else transport.body.visible = false;
    const unit = (camera.right * 2) / w;
    point.set(0, camera.top - top * unit, -9).applyMatrix4(camera.matrixWorld);
    k.root.worldToLocal(point);
    root.position.copy(point);
    k.root.getWorldQuaternion(q);
    root.quaternion.copy(q.invert()).multiply(camera.quaternion);
    root.scale.setScalar(unit);
    beam.scale.x = span - 16;
    const id = d.key + "/" + d.index;
    if (stamp !== id) {
      adjacent = !!stamp && game === d.key && d.index === lastMove + 1;
      game = d.key;
      lastMove = d.index;
      at = adjacent ? t : -10;
      stamp = id;
    }
    const phase =
      still || d.paused || drag ? 1 : T.MathUtils.clamp((t - at) / 0.32, 0, 1);
    const knock = Math.sin(Math.PI * phase) * (1 - phase);
    drum.rotation.x = -0.52 * knock;
    drum.position.y = -1 - 4 * knock - (drag ? 3 : 0);
    drumBody.scale.x = middle;
    call.face.scale.set(middle - 15, 60, 1);
    const size = span < 460 ? 14 : 18;
    const index = d.index + 1;
    const status =
      (score.mode === "LIVE" ? "● LIVE" : score.mode) +
      " · " +
      index +
      (replay ? " / " + (replay.last + 1) : "");
    const words = score.action.split(" · ");
    const condensed =
      score.action.length > 14 && words.length > 1 && !score.reason;
    const lines: [string, number, number, string][] = [
      [status, 10, span < 460 ? 10 : 12, "#ffda80"],
      [
        condensed ? words[0] : score.action,
        condensed || score.reason ? 27 : 34,
        size,
        cream,
      ],
    ];
    if (condensed || score.reason)
      lines.push([
        score.reason || words.slice(1).join(" · "),
        43,
        span < 460 ? 10 : 12,
        cream,
      ]);
    call.print(middle - 15, 60, lines);
    track.visible = !!replay && replay.last > 0;
    bar.scale.x = middle - 26;
    knob.position.x =
      (d.index / Math.max(1, replay?.last ?? 1) - 0.5) * bar.scale.x;
    const battle = d.game === "Shell Battle";
    sides.forEach(
      ({ g, board, label, s, hp, damage, stats, jewels, turn }, i) => {
        const active = d.frame?.actor === i;
        g.position.set(
          (s * (middle + side - 3)) / 2,
          active ? -3 - 3 * knock : 1,
          0,
        );
        board.scale.x = stats.scale.x = turn.scale.x = side;
        turn.visible = active;
        stats.visible = battle;
        const value = d.frame?.hp?.[i] ?? 100;
        const energy = d.frame?.energy?.[i] ?? 0;
        hp.scale.x = 0.78 * T.MathUtils.clamp(value / 100, 0, 1);
        hp.position.x = (hp.scale.x - 0.78) / 2;
        hp.visible = value > 0;
        // A trailing orange segment only follows a consecutive public hit.
        const old = d.previous?.hp?.[i] ?? value;
        damage.visible =
          battle &&
          adjacent &&
          old > value &&
          !still &&
          !d.paused &&
          !drag &&
          t - at < 0.48;
        if (damage.visible) {
          damage.scale.x =
            ((0.78 * (old - value)) / 100) *
            (1 - T.MathUtils.smootherstep(t - at, 0.07, 0.48));
          damage.position.x = -0.39 + hp.scale.x + damage.scale.x / 2;
        }
        jewels.forEach((j, n) => {
          j.visible = n < energy;
          j.scale.y = 1 + knock * 0.34;
        });
        const tint = i ? cream : "#50273a";
        label.face.scale.set(side - 17, 54, 1);
        label.print(side - 17, 54, [
          [score.names[i], battle ? 17 : 16, size, tint],
          [
            battle
              ? value + " HP · " + energy + " energy"
              : (i ? "Black" : "White") + " · " + d.shells[i],
            battle ? 46 : 38,
            span < 460 ? 11 : 13,
            tint,
          ],
        ]);
      },
    );
    return true;
  }
  return {
    root,
    sides,
    transport,
    drum,
    knob,
    track,
    hit,
    present,
    begin(ray: T.Raycaster, x: number, d: Duel) {
      drag = undefined;
      if (!hit(ray) || !d.score?.replay || d.score.mode === "LIVE")
        return false;
      drag = { start: x, index: d.index, key: d.key, moved: false };
      return true;
    },
    get held() {
      return !!drag;
    },
    move(x: number, d: Duel) {
      const r = d.score?.replay;
      if (!drag || drag.key !== d.key || !r || d.score?.mode === "LIVE") return;
      const delta = x - drag.start;
      if (!drag.moved && Math.abs(delta) < 7) return;
      drag.moved = true;
      r.seek(
        T.MathUtils.clamp(
          drag.index +
            Math.round(delta / Math.max(8, (span * 0.7) / Math.max(1, r.last))),
          0,
          r.last,
        ),
      );
    },
    release(d: Duel, tap: boolean) {
      if (
        drag &&
        !drag.moved &&
        drag.key === d.key &&
        tap &&
        d.score?.mode !== "LIVE"
      )
        d.score?.replay?.toggle();
      drag = undefined;
    },
    cancel() {
      drag = undefined;
    },
    dispose() {
      transport.dispose();
      call.dispose();
      sides.forEach((s) => s.label.dispose());
    },
  };
}
