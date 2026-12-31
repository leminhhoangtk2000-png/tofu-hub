import { signet, stampModel } from "./waxSeal";
import * as T from "three";
import { gold, coral, wood, teal, cream, type workshop } from "./workshop";

// Relative to the orthographic camera. Native controls keep their keyboard
// shortcuts, accessible names and actual submission / voting permissions.
export function letterTools(k: ReturnType<typeof workshop>) {
  const { group, box, ball, part, cylinder } = k;
  const rig = group(k.root);
  rig.visible = false;
  const stamp = signet(k, rig);
  const tray = group(rig);
  const frame = group(tray);
  box(frame, "#632e23", 0, -2, -36, 1, 76, 6);
  box(frame, "#c47a3e", 0, 0, -32, 0.994, 75, 4);
  box(frame, gold, 0, 1, -29, 0.984, 70, 3);
  box(frame, "#194e48", 0, 1, -27, 0.979, 67, 2);
  const tools = ["turn", "write", "tie", "send", "basket", "board"].map(
    (name) => {
      const base = group(rig),
        toy = group(base),
        piece = group(toy);
      const dark = "#5a2d24",
        jade = "#166252",
        red = "#a73738";
      const ink = name === "write" ? red : name === "tie" ? "#82344a" : jade;
      if (name !== "board") ball(base, "#13382f", 0, -7, -20, 23, 6, 1);
      const tab = group(base, 0, -22, 0);
      box(tab, dark, 0, -1, 0, 1, 20, 4);
      box(tab, gold, 0, 0, 2, 1, 20, 3);
      box(tab, ink, 0, 0, 4, 0.967, 18, 2);
      if (name === "turn" || name === "board") {
        const board = name === "board";
        box(toy, wood, 0, 0, 0, board ? 45 : 38, 31, 6);
        box(toy, board ? "#b77647" : cream, 0, 1, 3, board ? 40 : 35, 27, 2);
        if (board) {
          for (const s of [-1, 1]) {
            const note = group(piece, s * 9, 1, 6);
            note.rotation.z = s * 0.15;
            box(note, cream, 0, 0, 0, 15, 19, 2);
            ball(note, s > 0 ? teal : coral, 0, 8, 2, 2.6);
            box(note, wood, 0, -2, 1.2, 9, 1, 1);
            box(note, wood, -1, -5, 1.2, 7, 1, 1);
          }
        } else {
          box(toy, gold, 0, 1, 5, 2, 28, 1.5);
          for (const s of [-1, 1])
            for (let j = 0; j < 3; j++)
              box(
                toy,
                s === 1 ? red : jade,
                s * 9,
                6 - j * 5,
                5,
                11 - j,
                1.6,
                1,
              );
          box(piece, "#ffdc92", 8, 0, 6, 15, 26, 1);
          box(piece, red, 10, 1, 7, 3, 25, 1);
        }
      } else if (name === "write") {
        for (let i = -1; i <= 1; i++) {
          const pencil = group(piece, i * 8, 8 - i * 2, 0);
          pencil.rotation.z = -i * 0.22;
          cylinder(pencil, [coral, gold, teal][i + 1], 0, 0, 0, 3, 20);
          part(pencil, k.cone, cream, 0, 13, 0, 3, 6, 3);
          part(pencil, k.cone, dark, 0, 15, 0, 1.6, 3, 1.6);
        }
        box(toy, red, 0, -4, 5, 34, 21, 10);
        box(toy, gold, 0, 4, 6, 36, 4, 12);
        ball(toy, cream, 0, -6, 11, 6, 6, 1.6);
        for (const s of [-1, 1]) ball(toy, red, s * 2, -6, 13, 1, 2, 1);
      } else if (name === "tie") {
        stampModel(k, toy);
      } else if (name === "send") {
        for (const s of [-1, 1]) {
          const wing = new T.Shape();
          wing.moveTo(-22, s * 14);
          wing.lineTo(24, 0);
          wing.lineTo(-11, 0);
          part(
            piece,
            new T.ShapeGeometry(wing),
            s > 0 ? cream : "#ffc97a",
            0,
            0,
            2,
            1,
            1,
            1,
            0,
            0,
            0,
          );
        }
        box(piece, wood, 1, 0, 3, 36, 1, 1);
        toy.rotation.z = 0.47;
      } else {
        box(toy, wood, 0, -1, 0, 39, 25, 10);
        for (const s of [-1, 0, 1]) {
          const print = group(piece, s * 10, 6, 4 + s * 2);
          print.rotation.z = -s * 0.25;
          box(print, cream, 0, 0, 0, 15, 22, 2);
          box(print, [coral, teal, gold][s + 1], 0, 1, 1.3, 12, 14, 1);
          ball(print, cream, -2, 3, 2, 2.4, 2.4, 0.5);
        }
        for (let i = 0; i < 3; i++)
          box(toy, i === 2 ? gold : wood, 0, -12 + i * 5, 11, 43, 4.7, 4);
        box(toy, jade, 0, -8, 14, 15, 7, 3);
        box(toy, cream, 0, -8, 16, 8, 2, 1);
      }
      return {
        name,
        base,
        tab,
        toy,
        piece,
        button: undefined as HTMLElement | undefined,
        lift: 0,
        x: 0,
        y: 0,
      };
    },
  );
  let host: HTMLElement | null = null,
    dirty = true,
    last = 0;
  const refresh = () => {
    dirty = true;
  };
  const observer =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(refresh);
  const changes =
    typeof MutationObserver === "undefined"
      ? null
      : new MutationObserver(refresh);
  function release() {
    stamp.detach();
    host?.removeAttribute("data-stationery");
    host = null;
    observer?.disconnect();
    changes?.disconnect();
    for (const a of tools) {
      a.button = undefined;
      a.lift = 0;
    }
    rig.visible = false;
  }
  function present(
    page: HTMLElement | null,
    canvas: HTMLCanvasElement,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    still: boolean,
    seal?: T.Group,
  ) {
    if (host !== page) {
      release();
      host = page;
      if (host) {
        host.setAttribute("data-stationery", "");
        changes?.observe(host, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ["aria-pressed", "open"],
        });
        observer?.observe(host);
        observer?.observe(canvas);
        dirty = true;
      }
    }
    rig.visible = !!host;
    if (!host) return;
    if (dirty) {
      dirty = false;
      const bounds = canvas.getBoundingClientRect();
      for (const a of tools) {
        const el = host.querySelector<HTMLElement>(
          '[data-prop="' + a.name + '"]',
        );
        if (a.button && el !== a.button) observer?.unobserve(a.button);
        a.button = el ?? undefined;
        const rect = el?.getBoundingClientRect();
        a.base.visible = !!rect?.width;
        if (!rect || !el) continue;
        observer?.observe(el);
        a.x = rect.left + rect.width / 2 - bounds.left - w / 2;
        a.y = h / 2 - (rect.bottom - bounds.top) + 32;
        a.tab.scale.x = rect.width - 2;
      }
      if (!tools.find((a) => a.name === "tie")?.base.visible) stamp.detach();
      const row = tools.filter((a) => a.base.visible && a.name !== "board");
      const first = row[0];
      tray.visible = !!first && row.every((a) => Math.abs(a.y - first.y) < 3);
      if (tray.visible) {
        const l = Math.min(...row.map((a) => a.x - a.tab.scale.x / 2));
        const r = Math.max(...row.map((a) => a.x + a.tab.scale.x / 2));
        frame.scale.x = Math.min(w - 4, r - l + 21);
        tray.position.set((l + r) / 2, first.y + 1, 0);
      }
    }
    rig.position.set(0, 0, -3).applyMatrix4(camera.matrixWorld);
    rig.quaternion.copy(camera.quaternion);
    rig.scale.setScalar((2 * camera.right) / w);
    const dt = Math.max(0, Math.min(0.1, t - last));
    last = t;
    for (const a of tools) {
      if (!a.button || !a.base.visible) continue;
      const target = a.button.matches(":active")
        ? -0.44
        : a.button.matches(":hover,:focus-visible")
          ? 1
          : 0;

      a.lift = still
        ? 0
        : T.MathUtils.lerp(a.lift, target, 1 - Math.exp(-dt * 17));
      a.base.position.set(a.x, a.y, 0);
      a.toy.position.y = 7 + a.lift * 4;
      a.toy.rotation.x = 0.17;
      a.toy.scale.setScalar(w < 370 ? 0.86 : 1.06);
      if (a.name === "turn")
        a.piece.rotation.y = -Math.PI * (0.14 + 0.7 * a.lift);
      if (a.name === "basket" || a.name === "write")
        a.piece.position.y = 4 * a.lift;
      if (a.name === "board") a.piece.rotation.z = 0.12 * a.lift;
      if (a.name === "tie" && seal)
        stamp.update(a.button, a.toy, seal, camera, canvas, w, h, t, still);
      if (a.name === "send") a.piece.position.x = a.lift * 7;
    }
  }
  return { rig, present, dispose: release };
}
