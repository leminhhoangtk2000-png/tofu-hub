import * as T from "three";
import { cream, coral, gold, teal, wood, type workshop } from "./workshop";

export function questCharms(k: ReturnType<typeof workshop>, board: T.Group) {
  const { group, box, ball, part, ring } = k;
  const root = group(board, 0, 0, 0.31);
  root.visible = false;
  const charms = (["mosaic", "trail"] as const).map((id, i) => {
    const hook = group(root);
    ball(hook, gold, 0, 0, 0, 0.062);
    const pivot = group(hook);
    part(pivot, ring, gold, 0, -0.067, 0, 0.046, 0.095, 0.055);
    const face = group(pivot, 0, -0.36, 0);
    const pieces: T.Group[] = [];
    if (!i) {
      box(face, wood, 0, 0, 0, 0.64, 0.482, 0.082);
      box(face, cream, 0, 0, 0.038, 0.588, 0.435, 0.041);
      const palette = ["#79d9de", gold, "#89ba61", teal, cream];
      ["00410", "02000", "22203", "33223"].forEach((line, row) => {
        [...line].forEach((v, col) => {
          const tile = group(
            face,
            (col - 2) * 0.11,
            (1.5 - row) * 0.099,
            0.077,
          );
          box(tile, palette[Number(v)], 0, 0, 0, 0.104, 0.093, 0.048);
          pieces.push(tile);
        });
      });
    } else {
      for (let p = -1; p <= 1; p++) {
        const fold = group(face, p * 0.201, 0.047 * (p === 0 ? -1 : 1), 0);
        fold.rotation.y = p === 0 ? 0.34 : -0.34;
        box(fold, cream, 0, 0, 0, 0.22, 0.399, 0.046);
        box(fold, "#a5cf81", 0, 0.014, 0.022, 0.197, 0.33, 0.017);
        for (let d = -1; d <= 1; d++) {
          const x = p * 3 + d;
          ball(
            fold,
            "#aa472d",
            d * 0.059,
            0.075 * Math.sin(x * 0.88) - 0.03,
            0.045,
            0.019,
          );
        }
        pieces.push(fold);
      }
      const pin = group(face, 0.165, 0.077, 0.093);
      ball(pin, coral, 0, 0.043, 0, 0.085, 0.097, 0.054);
      ball(pin, cream, 0, 0.06, 0.048, 0.038);
      box(pin, coral, 0, -0.012, 0, 0.094, 0.094, 0.045, 0, 0, 0.785);
      pieces.push(pin);
    }
    const tag = group(pivot, 0, -0.706, 0.046);
    box(tag, wood, 0, 0, 0, 0.82, 0.211, 0.061);
    box(tag, "#234f43", 0, 0, 0.032, 0.792, 0.19, 0.029);
    for (const s of [-1, 1]) ball(tag, gold, s * 0.36, 0, 0.049, 0.019);
    const canvas =
      typeof document !== "undefined" ? document.createElement("canvas") : null;
    if (canvas) {
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = cream;
        ctx.textAlign = "center";
        ctx.font = "800 106px system-ui";
        ctx.fillText(i ? "Trail map" : "Mosaic", 256, 100, 500);
      }
    }
    const map = canvas ? new T.CanvasTexture(canvas) : null;
    if (map) map.colorSpace = T.SRGBColorSpace;
    const label = new T.Mesh(
      new T.PlaneGeometry(0.64, 0.16),
      new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
    );
    label.position.z = 0.05;
    tag.add(label);
    return { id, hook, pivot, pieces, label };
  });
  let hover = "",
    since = 0,
    last = 0;
  function hit(ray: T.Raycaster) {
    if (!root.visible) return;
    return charms.find((c) => ray.intersectObject(c.hook, true).length)?.id;
  }
  return {
    root,
    hit,
    aim(ray?: T.Raycaster) {
      const next = ray ? hit(ray) || "" : "";
      if (next !== hover) since = last;
      hover = next;
      return hover;
    },
    update(enabled: boolean, wide: boolean, t: number, still: boolean) {
      root.visible = enabled;
      last = t;
      if (!enabled) {
        hover = "";
        return;
      }
      charms.forEach(({ id, hook, pivot, pieces }, i) => {
        const s = i ? 1 : -1,
          hot = hover === id;
        hook.position.set(s * (wide ? 1.39 : 1.026), wide ? -0.534 : -0.52, 0);
        hook.scale.setScalar(wide ? 1 : 0.69);
        const age = t - since;
        const blend = still
          ? 1
          : 1 - Math.exp(-Math.max(0, t - (pivot.userData.time ?? t)) * 17);
        pivot.userData.time = t;
        pivot.position.z = T.MathUtils.lerp(
          pivot.position.z,
          hot ? 0.084 : 0,
          blend,
        );
        pivot.rotation.z = still
          ? 0
          : s *
            (0.028 * Math.sin(2 * t + i) +
              (hot ? 0.17 * Math.sin(age * 14) * Math.exp(-age * 3) : 0));
        pieces.forEach((piece, n) => {
          const u =
            hot && !still
              ? T.MathUtils.clamp((age - n * 0.019) / 0.42, 0, 1)
              : 0;
          piece.scale.setScalar(1 + Math.sin(Math.PI * u) * 0.21);
        });
      });
    },
    dispose() {
      for (const { label } of charms) {
        label.material.map?.dispose();
        label.material.dispose();
        label.geometry.dispose();
      }
    },
  };
}
